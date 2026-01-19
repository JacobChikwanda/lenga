import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { generatePlaceholders, StyleAsset, SubjectAsset } from "@/lib/ai/placeholder-service";
import { normalizeToPixels, calculateShadowMetadata } from "@/lib/utils/coordinate-mapper";
import { getOptimalResolution, calculateAspectRatio } from "@/lib/utils/aspect-ratio-mapper";
import { getProjectMetadata, setProjectMetadata } from "@/lib/metadata-helpers";
import { readAssetFile } from "@/features/studio/actions/assetActions";
import { saveBlueprintImage } from "@/features/studio/actions/assetActions";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    // Try to get dimensions from request body (fallback from frontend store)
    let requestBody: { width?: number; height?: number } = {};
    try {
      // Check if request has a body by checking content-length header
      const contentType = request.headers.get("content-type");
      if (contentType?.includes("application/json")) {
        requestBody = await request.json();
        console.log(`Generate API: Received dimensions from request body: ${requestBody.width}x${requestBody.height}`);
      }
    } catch (error) {
      // Request body is optional - continue without it
      console.log("Generate API: No request body or failed to parse, using database metadata only");
    }

    // Fetch project and assets
    const project = await prisma.project.findUnique({
      where: { id },
      include: { assets: true },
    });

    if (!project) {
      return NextResponse.json(
        { success: false, error: "Project not found" },
        { status: 404 }
      );
    }

    // Get project metadata
    const projectMetadata = getProjectMetadata(project);
    
    // Use dimensions from request body as fallback if not in database
    const width = projectMetadata.width || requestBody.width;
    const height = projectMetadata.height || requestBody.height;
    
    // Validate dimensions
    if (!width || !height) {
      return NextResponse.json(
        { success: false, error: "Project dimensions are required. Please complete Project Setup." },
        { status: 400 }
      );
    }
    
    // Update projectMetadata with fallback dimensions if needed
    if (!projectMetadata.width || !projectMetadata.height) {
      projectMetadata.width = width;
      projectMetadata.height = height;
      console.log(`Generate API: Using dimensions from request body fallback: ${width}x${height}`);
    }

    // Filter assets by role - separate style and layout
    // Style assets: ONLY for color palette extraction
    const styleAssets = project.assets.filter((a) => {
      const assetMetadata = a.metadata as any;
      const role = assetMetadata?.role || assetMetadata?.intent;
      return role === "style" && a.assetType === "ORIGINAL";
    });

    // Layout assets: ONLY for arrangement/layout patterns
    const layoutAssets = project.assets.filter((a) => {
      const assetMetadata = a.metadata as any;
      const role = assetMetadata?.role || assetMetadata?.intent;
      return role === "layout" && a.assetType === "ORIGINAL";
    });

    // Subject assets for placeholder generation (prefer processed, fallback to original)
    const processedSubjectAssets = project.assets.filter(
      (a) => {
        const assetMetadata = a.metadata as any;
        const role = assetMetadata?.role || assetMetadata?.intent;
        return (role === "subject" || role === "extract_pixel_direct") && a.assetType === "PROCESSED_NO_BG";
      }
    );
    const originalSubjectAssets = project.assets.filter(
      (a) => {
        const assetMetadata = a.metadata as any;
        const role = assetMetadata?.role || assetMetadata?.intent;
        return (role === "subject" || role === "extract_pixel_direct") && a.assetType === "ORIGINAL";
      }
    );
    
    const subjectAssetsToUse = processedSubjectAssets.length > 0 ? processedSubjectAssets : originalSubjectAssets;

    if (subjectAssetsToUse.length === 0) {
      return NextResponse.json(
        { success: false, error: "No subject assets found. Please upload and categorize assets in Step 2." },
        { status: 400 }
      );
    }

    // Log asset usage for debugging and validation
    console.log(`Asset Role Validation:
- Style assets (color palette only): ${styleAssets.length} (IDs: ${styleAssets.map(a => a.id).join(', ')})
- Layout assets (arrangement only): ${layoutAssets.length} (IDs: ${layoutAssets.map(a => a.id).join(', ')})
- Subject assets: ${subjectAssetsToUse.length} (IDs: ${subjectAssetsToUse.map(a => a.id).join(', ')})`);

    // Validate no overlap between reference assets and subject assets
    const referenceAssetIds = new Set([...styleAssets.map(a => a.id), ...layoutAssets.map(a => a.id)]);
    const subjectAssetIds = new Set(subjectAssetsToUse.map(a => a.id));
    const overlap = [...referenceAssetIds].filter(id => subjectAssetIds.has(id));
    if (overlap.length > 0) {
      console.warn(`WARNING: Assets with overlapping roles detected: ${overlap.join(', ')}`);
    }

    // Prepare style assets for multimodal input (ONLY for color palette)
    const styleAssetsForAI: StyleAsset[] = [];
    for (const asset of styleAssets) {
      if (asset.filePath) {
        const fileResult = await readAssetFile(asset.filePath);
        if (fileResult.success && fileResult.buffer) {
          const assetMetadata = asset.metadata as any;
          styleAssetsForAI.push({
            filePath: asset.filePath,
            imageData: fileResult.buffer.toString("base64"),
            mimeType: asset.mimeType || "image/png",
            label: assetMetadata?.label || `Style ${asset.id}`,
          });
        }
      }
    }

    // Prepare layout assets for multimodal input (ONLY for arrangement)
    const layoutAssetsForAI: StyleAsset[] = [];
    for (const asset of layoutAssets) {
      if (asset.filePath) {
        const fileResult = await readAssetFile(asset.filePath);
        if (fileResult.success && fileResult.buffer) {
          const assetMetadata = asset.metadata as any;
          layoutAssetsForAI.push({
            filePath: asset.filePath,
            imageData: fileResult.buffer.toString("base64"),
            mimeType: asset.mimeType || "image/png",
            label: assetMetadata?.label || `Layout ${asset.id}`,
          });
        }
      }
    }

    // Prepare subject assets with aspect ratios and images (for AI to see actual subjects)
    const subjectAssetsForAI: SubjectAsset[] = [];
    for (const asset of subjectAssetsToUse) {
      const assetMetadata = asset.metadata as any;
      const aspectRatio = asset.width && asset.height ? asset.width / asset.height : undefined;
      
      // Load subject image so AI can see what it looks like for intelligent positioning
      let imageData: string | undefined;
      let mimeType: string | undefined;
      if (asset.filePath) {
        const fileResult = await readAssetFile(asset.filePath);
        if (fileResult.success && fileResult.buffer) {
          imageData = fileResult.buffer.toString("base64");
          mimeType = asset.mimeType || "image/png";
        }
      }
      
      subjectAssetsForAI.push({
        id: asset.id,
        label: assetMetadata?.label || `Subject ${asset.id}`,
        aspectRatio,
        imageData,
        mimeType,
      });
    }

    // Prepare all assets for placeholder matching
    const assetsForGeneration = subjectAssetsToUse.map((asset) => {
      const assetMetadata = asset.metadata as any;
      return {
        id: asset.id,
        label: assetMetadata?.label || `Asset ${asset.id}`,
        intent: assetMetadata?.role || assetMetadata?.intent || "subject",
      };
    });

    // Delete existing blueprint assets and ALL placeholders BEFORE generating new ones
    // This ensures a fresh regeneration of both blueprint and placeholders
    const existingBlueprints = project.assets.filter(
      (a) => a.assetType === "DESIGN_BLUEPRINT"
    );
    if (existingBlueprints.length > 0) {
      const blueprintAssetIds = existingBlueprints.map((a) => a.id);
      // Delete old blueprint assets
      await prisma.asset.deleteMany({
        where: { id: { in: blueprintAssetIds } },
      });
      console.log(`Generate API: Deleted ${blueprintAssetIds.length} old blueprint assets`);
    }
    
    // Delete ALL existing placeholders for this project's assets to ensure fresh generation
    const allAssetIds = project.assets.map((a) => a.id);
    if (allAssetIds.length > 0) {
      const deletedCount = await prisma.placeholder.deleteMany({
        where: { assetId: { in: allAssetIds } },
      });
      console.log(`Generate API: Deleted ${deletedCount.count} existing placeholders for fresh generation`);
    }

    // Generate placeholders using multimodal AI (AFTER deleting old ones)
    const result = await generatePlaceholders({
      projectMetadata: {
        platform: projectMetadata.platform,
        theme: projectMetadata.fontPersonality || projectMetadata.theme || "modern",
        width: projectMetadata.width,
        height: projectMetadata.height,
        unit: projectMetadata.ratio || "px",
        description: project.description || projectMetadata.description,
        lightingDirection: projectMetadata.lightingDirection || "front",
        primaryFont: projectMetadata.primaryFont,
        secondaryFont: projectMetadata.secondaryFont,
      },
      styleAssets: styleAssetsForAI.length > 0 ? styleAssetsForAI : undefined,
      layoutAssets: layoutAssetsForAI.length > 0 ? layoutAssetsForAI : undefined,
      subjectAssets: subjectAssetsForAI,
      assets: assetsForGeneration,
    });

    if (!result.success || !result.aiResolution) {
      return NextResponse.json(
        { success: false, error: result.error || "Failed to generate placeholders" },
        { status: 500 }
      );
    }

    // Save blueprint image if generated
    let blueprintAssetId: string | null = null;
    let blueprintPath: string | null = null;
    
    console.log(`Generate API: Checking for blueprint image. Result keys: ${Object.keys(result).join(', ')}, blueprintImage: ${result.blueprintImage ? `${result.blueprintImage.length} bytes` : 'undefined'}`);
    
    if (result.blueprintImage) {
      console.log(`Generate API: Blueprint image received (${result.blueprintImage.length} bytes)`);
      const blueprintSaveResult = await saveBlueprintImage(result.blueprintImage);
      if (blueprintSaveResult.success && blueprintSaveResult.filePath) {
        console.log(`Generate API: Blueprint saved to: ${blueprintSaveResult.filePath}`);
        // Create Asset record for blueprint
        const blueprintAsset = await prisma.asset.create({
          data: {
            projectId: id,
            filePath: blueprintSaveResult.filePath,
            assetType: "DESIGN_BLUEPRINT",
            width: result.aiResolution.width,
            height: result.aiResolution.height,
            mimeType: "image/png",
            metadata: {
              label: "Design Blueprint",
              role: "blueprint",
            },
          },
        });
        blueprintAssetId = blueprintAsset.id;
        blueprintPath = blueprintSaveResult.filePath;
        console.log(`Generate API: Blueprint asset created with ID: ${blueprintAssetId}`);

        // Update project metadata with blueprint path
        const currentMetadata = project.metadata as any || {};
        const updatedMetadata = setProjectMetadata(currentMetadata, {
          blueprintPath: blueprintSaveResult.filePath,
        });
        await prisma.project.update({
          where: { id },
          data: { metadata: updatedMetadata },
        });
        console.log(`Generate API: Updated project metadata with blueprintPath: ${blueprintSaveResult.filePath}`);
      } else {
        console.error(`Generate API: Failed to save blueprint image: ${blueprintSaveResult.error}`);
      }
    } else {
      console.error(`Generate API: ERROR - No blueprint image in result! This means the AI did not generate an image.`);
      console.error(`Generate API: Result object:`, JSON.stringify({
        success: result.success,
        hasPlaceholders: !!result.placeholders,
        placeholdersCount: result.placeholders?.length || 0,
        hasAiResolution: !!result.aiResolution,
        error: result.error,
      }, null, 2));
    }

    // If no placeholders were generated but we have a blueprint, return success with empty placeholders
    if (!result.placeholders || result.placeholders.length === 0) {
      return NextResponse.json({
        success: true,
        placeholders: [],
        blueprintPath: blueprintPath || undefined,
        thinking: [
          "Imagining the perfect world for your design... 🌎",
          "Painting the background and setting the stage... 🎨",
          result.blueprintImage ? "Blueprint created! Placeholders will be calculated next." : "Generating design layout...",
        ],
      });
    }

    // Calculate aspect ratio and get AI resolution
    const aspectRatio = calculateAspectRatio(
      projectMetadata.width!,
      projectMetadata.height!
    );
    const aiResolution = result.aiResolution;

    // Delete existing placeholders for this project's assets
    const assetIds = subjectAssetsToUse.map((a) => a.id);
    await prisma.placeholder.deleteMany({
      where: { assetId: { in: assetIds } },
    });

    // Convert normalized coordinates to pixels and save to database
    const savedPlaceholders = [];
    
    console.log(`Generating placeholders: Found ${result.placeholders.length} placeholders from AI, ${assetsForGeneration.length} assets for matching`);
    console.log(`Assets for generation:`, assetsForGeneration.map(a => ({ id: a.id, label: a.label, intent: a.intent })));
    console.log(`Subject assets to use:`, subjectAssetsToUse.map(a => ({ id: a.id, filePath: a.filePath, assetType: a.assetType })));
    
    for (const placeholder of result.placeholders) {
      console.log(`Processing placeholder:`, { label: placeholder.label, purpose: placeholder.purpose });
      
      // Find matching asset - try multiple strategies
      let matchingAsset: typeof assetsForGeneration[0] | undefined = undefined;
      
      // Strategy 1: Exact label match (case-insensitive)
      matchingAsset = assetsForGeneration.find(
        (a) => a.label.toLowerCase() === placeholder.label.toLowerCase()
      );
      if (matchingAsset) {
        console.log(`Strategy 1 (exact label): Matched "${placeholder.label}" to "${matchingAsset.label}"`);
      }
      
      // Strategy 2: Label with "_placeholder" suffix removed
      if (!matchingAsset) {
        const labelWithoutSuffix = placeholder.label.replace("_placeholder", "").trim();
        matchingAsset = assetsForGeneration.find(
          (a) => a.label.toLowerCase() === labelWithoutSuffix.toLowerCase()
        );
        if (matchingAsset) {
          console.log(`Strategy 2 (label without suffix): Matched "${placeholder.label}" to "${matchingAsset.label}"`);
        }
      }
      
      // Strategy 3: Match by intent/role in label
      if (!matchingAsset) {
        matchingAsset = assetsForGeneration.find(
          (a) => placeholder.label.toLowerCase().includes(a.intent?.toLowerCase() || "") ||
                 a.intent?.toLowerCase() === placeholder.label.toLowerCase().replace("_placeholder", "").trim()
        );
        if (matchingAsset) {
          console.log(`Strategy 3 (intent match): Matched "${placeholder.label}" to "${matchingAsset.label}" (intent: ${matchingAsset.intent})`);
        }
      }
      
      // Strategy 4: Match by index/number in label (e.g., "Ref 1" -> index 0)
      if (!matchingAsset) {
        const numberMatch = placeholder.label.match(/\d+/);
        if (numberMatch) {
          const assetIndex = parseInt(numberMatch[0]) - 1;
          if (assetIndex >= 0 && assetIndex < assetsForGeneration.length) {
            matchingAsset = assetsForGeneration[assetIndex];
            console.log(`Strategy 4 (index match): Matched "${placeholder.label}" (number: ${numberMatch[0]}) to asset at index ${assetIndex}: "${matchingAsset.label}"`);
          }
        }
      }
      
      // Strategy 5: Match by order (first placeholder -> first asset, etc.)
      if (!matchingAsset && savedPlaceholders.length < assetsForGeneration.length) {
        matchingAsset = assetsForGeneration[savedPlaceholders.length];
        console.log(`Strategy 5 (order match): Matched placeholder #${savedPlaceholders.length + 1} to asset "${matchingAsset.label}" by order`);
      }
      
      if (!matchingAsset) {
        console.warn(`WARNING: Could not match placeholder "${placeholder.label}" using any strategy`);
      }

      if (matchingAsset) {
        // Find the actual asset record in database
        const asset = subjectAssetsToUse.find((a) => a.id === matchingAsset!.id);
        
        if (!asset) {
          console.error(`ERROR: Matching asset ${matchingAsset.id} not found in subjectAssetsToUse!`);
          console.error(`Available asset IDs:`, subjectAssetsToUse.map(a => a.id));
          continue; // Skip this placeholder
        }
        
        console.log(`Found database asset for placeholder:`, { assetId: asset.id, filePath: asset.filePath });
        
        const pixelCoords = normalizeToPixels(
          placeholder.box_2d,
          aiResolution,
          {
            width: projectMetadata.width!,
            height: projectMetadata.height!,
          }
        );

        // Calculate shadow metadata
        const shadowMetadata = calculateShadowMetadata(
          placeholder,
          aiResolution,
          placeholder.shadow_angle,
          placeholder.light_intensity
        );

        const assetMetadata = asset.metadata as any || {};

        try {
          const saved = await prisma.placeholder.create({
            data: {
              assetId: asset.id, // Use the actual database asset ID
              x: pixelCoords.x,
              y: pixelCoords.y,
              targetWidth: pixelCoords.width,
              targetHeight: pixelCoords.height,
              zIndex: savedPlaceholders.length,
            },
          });
          
          console.log(`✓ Saved placeholder ${saved.id} for asset ${asset.id} at (${pixelCoords.x}, ${pixelCoords.y})`);

          // Store additional metadata in asset (including shadow and blueprint link)
          await prisma.asset.update({
            where: { id: asset.id },
            data: {
              metadata: {
                ...assetMetadata,
                placeholderLabel: placeholder.label,
                placeholderPurpose: placeholder.purpose,
                normalizedBox: placeholder.box_2d,
                shadowAngle: shadowMetadata.shadow_angle,
                lightIntensity: shadowMetadata.light_intensity,
                blueprintAssetId: blueprintAssetId,
              },
            },
          });

          savedPlaceholders.push({
            id: saved.id,
            assetId: saved.assetId,
            x: saved.x,
            y: saved.y,
            targetWidth: saved.targetWidth,
            targetHeight: saved.targetHeight,
            zIndex: saved.zIndex,
            label: placeholder.label,
            purpose: placeholder.purpose,
          });
        } catch (error: any) {
          console.error(`ERROR: Failed to save placeholder for asset ${asset.id}:`, error);
          console.error(`Error details:`, error.message, error.code);
        }
      } else {
        console.warn(`WARNING: Could not match placeholder "${placeholder.label}" to any asset`);
        console.warn(`Available assets:`, assetsForGeneration.map(a => ({ label: a.label, intent: a.intent })));
      }
    }

    // Handle case where we have more placeholders than assets (assign to first asset)
    if (result.placeholders.length > assetsForGeneration.length) {
      const remainingPlaceholders = result.placeholders.slice(assetsForGeneration.length);
      const defaultAsset = assetsForGeneration[0];
      
      if (defaultAsset) {
        for (const placeholder of remainingPlaceholders) {
          const pixelCoords = normalizeToPixels(
            placeholder.box_2d,
            aiResolution,
            {
              width: projectMetadata.width!,
              height: projectMetadata.height!,
            }
          );

          // Calculate shadow metadata
          const shadowMetadata = calculateShadowMetadata(
            placeholder,
            aiResolution,
            placeholder.shadow_angle,
            placeholder.light_intensity
          );

          const asset = subjectAssetsToUse.find((a) => a.id === defaultAsset.id);
          const assetMetadata = asset?.metadata as any || {};

          const saved = await prisma.placeholder.create({
            data: {
              assetId: defaultAsset.id,
              x: pixelCoords.x,
              y: pixelCoords.y,
              targetWidth: pixelCoords.width,
              targetHeight: pixelCoords.height,
              zIndex: savedPlaceholders.length,
            },
          });

          if (asset) {
            await prisma.asset.update({
              where: { id: asset.id },
              data: {
                metadata: {
                  ...assetMetadata,
                  placeholderLabel: placeholder.label,
                  placeholderPurpose: placeholder.purpose,
                  normalizedBox: placeholder.box_2d,
                  shadowAngle: shadowMetadata.shadow_angle,
                  lightIntensity: shadowMetadata.light_intensity,
                  blueprintAssetId: blueprintAssetId,
                },
              },
            });
          }

          savedPlaceholders.push({
            id: saved.id,
            assetId: saved.assetId,
            x: saved.x,
            y: saved.y,
            targetWidth: saved.targetWidth,
            targetHeight: saved.targetHeight,
            zIndex: saved.zIndex,
            label: placeholder.label,
            purpose: placeholder.purpose,
          });
        }
      }
    }

    // Use blueprintPath we already set, or fetch from asset if needed
    const finalBlueprintPath = blueprintPath || (blueprintAssetId 
      ? (await prisma.asset.findUnique({ where: { id: blueprintAssetId } }))?.filePath 
      : undefined);

    console.log(`Generated ${savedPlaceholders.length} placeholders for project ${id}`);
    
    // Verify placeholders were saved by querying database (reuse assetIds from earlier)
    const verifiedPlaceholders = await prisma.placeholder.findMany({
      where: { assetId: { in: assetIds } },
    });
    console.log(`Verified: ${verifiedPlaceholders.length} placeholders in database`);

    return NextResponse.json({
      success: true,
      placeholders: savedPlaceholders,
      blueprintPath: finalBlueprintPath,
      thinking: [
        "Imagining the perfect world for your design... 🌎",
        "Painting the background and setting the stage... 🎨",
        "Measuring the exact spot where your subject will land... 🎯",
        "Setting up the lights and shadows for a perfect fit! 💡",
      ],
    });
  } catch (error: any) {
    console.error("Failed to generate placeholders:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Internal server error" },
      { status: 500 }
    );
  }
}
