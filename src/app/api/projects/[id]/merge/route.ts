import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { mergeSubjectIntoPlaceholder } from "@/lib/ai/merge-service";
import { readAssetFile } from "@/features/studio/actions/assetActions";
import { getProjectMetadata } from "@/lib/metadata-helpers";
import { mkdir, writeFile } from "fs/promises";
import { existsSync } from "fs";
import { join } from "path";
import { v4 as uuidv4 } from "uuid";
import sharp from "sharp";

const FINAL_DIR = join(process.cwd(), "uploads", "final");

async function ensureFinalDir() {
  if (!existsSync(FINAL_DIR)) {
    await mkdir(FINAL_DIR, { recursive: true });
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const project = await prisma.project.findUnique({
      where: { id },
      include: {
        assets: {
          include: {
            placeholders: true,
          },
        },
      },
    });

    if (!project) {
      return NextResponse.json(
        { success: false, error: "Project not found" },
        { status: 404 }
      );
    }

    // Try to find blueprint asset first
    let blueprintAsset = project.assets.find(
      (a) => a.assetType === "DESIGN_BLUEPRINT"
    );

    // If blueprint asset not found, try to get blueprint path from project metadata
    let blueprintFilePath: string | null = null;
    if (blueprintAsset) {
      blueprintFilePath = blueprintAsset.filePath;
      console.log(`Merge API: Found blueprint asset: ${blueprintAsset.id}, path: ${blueprintFilePath}`);
    } else {
      // Fallback: try to get from project metadata
      const projectMetadata = getProjectMetadata(project);
      blueprintFilePath = projectMetadata.blueprintPath || null;
      if (blueprintFilePath) {
        console.log(`Merge API: Blueprint asset not found, using blueprintPath from metadata: ${blueprintFilePath}`);
      } else {
        console.error(`Merge API: No blueprint found. Assets: ${project.assets.length}, Asset types: ${project.assets.map(a => a.assetType).join(', ')}`);
        return NextResponse.json(
          { success: false, error: "Blueprint not found. Please generate placeholders first." },
          { status: 400 }
        );
      }
    }

    if (!blueprintFilePath) {
      return NextResponse.json(
        { success: false, error: "Blueprint not found. Please generate placeholders first." },
        { status: 400 }
      );
    }

    const blueprintBufferResult = await readAssetFile(blueprintFilePath);
    if (!blueprintBufferResult.success || !blueprintBufferResult.buffer) {
      console.error(`Merge API: Failed to read blueprint from path: ${blueprintFilePath}`, blueprintBufferResult.error);
      return NextResponse.json(
        { success: false, error: `Failed to read blueprint image: ${blueprintBufferResult.error || 'File not found'}` },
        { status: 500 }
      );
    }

    const blueprintBuffer = blueprintBufferResult.buffer;
    console.log(`Merge API: Successfully loaded blueprint buffer (${blueprintBuffer.length} bytes)`);

    // Get blueprint dimensions - from asset if available, otherwise from image buffer
    let blueprintWidth: number;
    let blueprintHeight: number;
    
    if (blueprintAsset && blueprintAsset.width && blueprintAsset.height) {
      blueprintWidth = blueprintAsset.width;
      blueprintHeight = blueprintAsset.height;
      console.log(`Merge API: Using blueprint dimensions from asset: ${blueprintWidth}x${blueprintHeight}`);
    } else {
      // Get dimensions from image buffer using sharp
      try {
        const metadata = await sharp(blueprintBuffer).metadata();
        if (metadata.width && metadata.height) {
          blueprintWidth = metadata.width;
          blueprintHeight = metadata.height;
          console.log(`Merge API: Extracted blueprint dimensions from image: ${blueprintWidth}x${blueprintHeight}`);
        } else {
          // Fallback: try to get from project metadata
          const projectMetadata = getProjectMetadata(project);
          if (projectMetadata.width && projectMetadata.height) {
            blueprintWidth = projectMetadata.width;
            blueprintHeight = projectMetadata.height;
            console.log(`Merge API: Using blueprint dimensions from project metadata: ${blueprintWidth}x${blueprintHeight}`);
          } else {
            throw new Error("Could not determine blueprint dimensions");
          }
        }
      } catch (error) {
        console.error(`Merge API: Failed to get blueprint dimensions:`, error);
        // Fallback to project metadata
        const projectMetadata = getProjectMetadata(project);
        if (projectMetadata.width && projectMetadata.height) {
          blueprintWidth = projectMetadata.width;
          blueprintHeight = projectMetadata.height;
          console.log(`Merge API: Using blueprint dimensions from project metadata (fallback): ${blueprintWidth}x${blueprintHeight}`);
        } else {
          return NextResponse.json(
            { success: false, error: "Could not determine blueprint dimensions" },
            { status: 500 }
          );
        }
      }
    }

    // Query placeholders directly from database (more reliable than using relation)
    const assetIds = project.assets.map((a) => a.id);
    const allPlaceholdersFromDB = await prisma.placeholder.findMany({
      where: {
        assetId: { in: assetIds },
      },
      orderBy: {
        zIndex: 'asc',
      },
    });

    console.log(`Merge API: Found ${allPlaceholdersFromDB.length} placeholders from database for ${assetIds.length} assets`);

    // Collect all placeholders and find their associated assets
    const allPlaceholders = allPlaceholdersFromDB.map((p) => {
      // Find the asset that this placeholder references (the original subject asset)
      const referencedAsset = project.assets.find((a) => a.id === p.assetId);
      if (!referencedAsset) {
        console.warn(`Merge API: Placeholder ${p.id} references asset ${p.assetId} which was not found in project assets`);
      }
      return {
        ...p,
        originalAsset: referencedAsset,
      };
    }).filter((p) => p.originalAsset !== undefined); // Filter out placeholders with missing assets

    console.log(`Merge API: Mapped ${allPlaceholders.length} placeholders to assets`);

    if (allPlaceholders.length === 0) {
      return NextResponse.json(
        { success: false, error: "No placeholders found. Please generate placeholders first." },
        { status: 400 }
      );
    }

    const sortedPlaceholders = [...allPlaceholders].sort(
      (a, b) => a.zIndex - b.zIndex
    );

    await ensureFinalDir();

    const mergedResults = [];

    console.log(`Merge API: Processing ${sortedPlaceholders.length} placeholders`);
    console.log(`Merge API: Available assets:`, project.assets.map(a => ({ 
      id: a.id, 
      assetType: a.assetType, 
      parentId: a.parentId,
      filePath: a.filePath 
    })));

    for (const placeholder of sortedPlaceholders) {
      const originalAsset = placeholder.originalAsset;
      const assetMetadata = originalAsset.metadata as any;

      console.log(`Merge API: Processing placeholder ${placeholder.id} for asset ${originalAsset.id} (${originalAsset.filePath})`);

      // Strategy 1: Find processed asset by parentId
      let processedAsset = project.assets.find(
        (a) => a.parentId === originalAsset.id && a.assetType === "PROCESSED_NO_BG"
      );

      // Strategy 2: If parentId is null, match by label and role (fallback)
      if (!processedAsset) {
        const originalMetadata = originalAsset.metadata as any;
        processedAsset = project.assets.find((a) => {
          if (a.assetType !== "PROCESSED_NO_BG") return false;
          const aMetadata = typeof a.metadata === 'string' ? JSON.parse(a.metadata) : a.metadata || {};
          return aMetadata.label === originalMetadata?.label && 
                 aMetadata.role === originalMetadata?.role;
        });
        if (processedAsset) {
          console.log(`Merge API: Found processed asset by label+role match for placeholder ${placeholder.id}`);
        }
      }

      // Strategy 3: Match by role only if there's only one processed asset with that role
      if (!processedAsset) {
        const originalMetadata = originalAsset.metadata as any;
        const processedAssetsWithRole = project.assets.filter((a) => {
          if (a.assetType !== "PROCESSED_NO_BG") return false;
          const aMetadata = typeof a.metadata === 'string' ? JSON.parse(a.metadata) : a.metadata || {};
          return aMetadata.role === originalMetadata?.role;
        });
        if (processedAssetsWithRole.length === 1) {
          processedAsset = processedAssetsWithRole[0];
          console.log(`Merge API: Found processed asset by single role match for placeholder ${placeholder.id}`);
        }
      }

      if (!processedAsset) {
        console.warn(
          `Merge API: No processed asset found for placeholder ${placeholder.id} (asset ${originalAsset.id})`
        );
        console.warn(`Merge API: Original asset metadata:`, originalAsset.metadata);
        console.warn(`Merge API: Available processed assets:`, project.assets
          .filter(a => a.assetType === "PROCESSED_NO_BG")
          .map(a => ({ id: a.id, parentId: a.parentId, metadata: a.metadata })));
        continue;
      }

      console.log(`Merge API: Found processed asset ${processedAsset.id} for placeholder ${placeholder.id}`);

      const subjectBufferResult = await readAssetFile(processedAsset.filePath);
      if (!subjectBufferResult.success || !subjectBufferResult.buffer) {
        console.warn(
          `Failed to read subject asset for placeholder ${placeholder.id}, skipping`
        );
        continue;
      }

      const shadowAngle = assetMetadata?.shadowAngle;
      const lightIntensity = assetMetadata?.lightIntensity;
      const subjectDescription =
        assetMetadata?.label || project.description || "subject";
      
      // Get lighting direction from project metadata
      const projectMetadata = getProjectMetadata(project);
      const lightingDirection = projectMetadata.lightingDirection || "front";

      const mergeResult = await mergeSubjectIntoPlaceholder({
        blueprintBuffer,
        subjectBuffer: subjectBufferResult.buffer,
        placeholderCoords: {
          x: placeholder.x,
          y: placeholder.y,
          width: placeholder.targetWidth,
          height: placeholder.targetHeight,
        },
        subjectDescription,
        shadowAngle,
        lightIntensity,
        lightingDirection,
      });

      if (!mergeResult.success || !mergeResult.mergedImage) {
        console.warn(
          `Merge failed for placeholder ${placeholder.id}: ${mergeResult.error}`
        );
        continue;
      }

      const fileName = `final_${placeholder.id}_${uuidv4()}.png`;
      const filePath = join(FINAL_DIR, fileName);
      await writeFile(filePath, mergeResult.mergedImage);

      const finalFilePath = `/uploads/final/${fileName}`;

      await prisma.asset.create({
        data: {
          projectId: id,
          parentId: originalAsset.id,
          filePath: finalFilePath,
          assetType: "MERGED_COMPOSITE",
          width: blueprintWidth,
          height: blueprintHeight,
          mimeType: "image/png",
          metadata: {
            placeholderId: placeholder.id,
            mergedAt: new Date().toISOString(),
            shadowAngle,
            lightIntensity,
          },
        },
      });

      mergedResults.push({
        placeholderId: placeholder.id,
        filePath: finalFilePath,
      });
    }

    return NextResponse.json({
      success: true,
      mergedCount: mergedResults.length,
      results: mergedResults,
    });
  } catch (error: any) {
    console.error("Merge API Failed:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Merge failed" },
      { status: 500 }
    );
  }
}
