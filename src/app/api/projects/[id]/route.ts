import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getProjectMetadata, setProjectMetadata } from "@/lib/metadata-helpers";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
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

    return NextResponse.json({ success: true, project });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: String(error) },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();

    // Extract assets separately to avoid including it in the project update
    const { assets, ...projectData } = body;

    // Get current project to merge metadata
    const currentProject = await prisma.project.findUnique({
      where: { id },
    });

    if (!currentProject) {
      return NextResponse.json(
        { success: false, error: "Project not found" },
        { status: 404 }
      );
    }

    // Handle assets separately
    if (assets !== undefined) {
      // First, get all asset IDs for this project to delete related placeholders
      // Find only ORIGINAL assets that will be deleted
      const originalAssetsToDelete = await prisma.asset.findMany({
        where: { 
          projectId: id,
          assetType: "ORIGINAL"
        },
        select: { id: true },
      });
      
      const originalAssetIds = originalAssetsToDelete.map((a) => a.id);
      
      // Delete placeholders that reference ORIGINAL assets being deleted (foreign key constraint)
      if (originalAssetIds.length > 0) {
        await prisma.placeholder.deleteMany({
          where: { assetId: { in: originalAssetIds } },
        });
      }
      
      // Only delete ORIGINAL assets - preserve processed assets (PROCESSED_NO_BG) and blueprint assets (DESIGN_BLUEPRINT)
      await prisma.asset.deleteMany({ 
        where: { 
          projectId: id,
          assetType: "ORIGINAL"
        } 
      });
      
      // Create new assets if any
      if (assets && assets.length > 0) {
        await prisma.asset.createMany({
          data: assets.map((asset: any) => {
            // Support both old format (url, role, label, insight) and new format
            const filePath = asset.filePath || asset.url || "";
            const assetType = asset.assetType || "ORIGINAL";
            const width = asset.width || 0;
            const height = asset.height || 0;
            const mimeType = asset.mimeType || "image/png";
            
            // Build metadata from role, label, insight (old format) or use provided metadata
            const metadata: any = asset.metadata || {};
            if (asset.role) metadata.role = asset.role;
            if (asset.label) metadata.label = asset.label;
            if (asset.insight) metadata.insight = asset.insight;
            if (asset.url && !metadata.url) metadata.url = asset.url; // Keep url for reference

            return {
              projectId: id,
              filePath,
              assetType,
              width,
              height,
              mimeType,
              metadata: Object.keys(metadata).length > 0 ? metadata : undefined,
            };
          }),
        });
      }
    }

    // Separate metadata fields from direct project fields
    const { 
      category, platform, subType, width, height, prompt, 
      wizardComplete, primaryFont, secondaryFont, fontPersonality,
      lastStep, lastStepIndex, completedSteps,
      ...directFields 
    } = projectData;

    // Build metadata object
    const metadataUpdates: any = {};
    if (category !== undefined) metadataUpdates.category = category;
    if (platform !== undefined) metadataUpdates.platform = platform;
    if (subType !== undefined) metadataUpdates.subType = subType;
    if (width !== undefined) metadataUpdates.width = width;
    if (height !== undefined) metadataUpdates.height = height;
    if (prompt !== undefined) metadataUpdates.prompt = prompt;
    if (wizardComplete !== undefined) metadataUpdates.wizardComplete = wizardComplete;
    if (primaryFont !== undefined) metadataUpdates.primaryFont = primaryFont;
    if (secondaryFont !== undefined) metadataUpdates.secondaryFont = secondaryFont;
    if (fontPersonality !== undefined) metadataUpdates.fontPersonality = fontPersonality;
    if (lastStep !== undefined) metadataUpdates.lastStep = lastStep;
    if (lastStepIndex !== undefined) metadataUpdates.lastStepIndex = lastStepIndex;
    if (completedSteps !== undefined) metadataUpdates.completedSteps = completedSteps;

    // Merge with existing metadata
    const updatedMetadata = setProjectMetadata(currentProject.metadata, metadataUpdates);

    // Update project with merged metadata
    // Ensure metadata fields are not passed as direct fields
    const updateData: any = {};
    
    // Only include valid direct project fields (name, description)
    if (directFields.name !== undefined) updateData.name = directFields.name;
    if (directFields.description !== undefined) updateData.description = directFields.description;
    
    if (Object.keys(metadataUpdates).length > 0) {
      updateData.metadata = updatedMetadata;
    }

    const project = await prisma.project.update({
      where: { id },
      data: updateData,
      include: { assets: true },
    });
    return NextResponse.json({ success: true, project });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: String(error) },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    await prisma.project.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: String(error) },
      { status: 500 }
    );
  }
}
