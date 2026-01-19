import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getProjectMetadata, setProjectMetadata } from "@/lib/metadata-helpers";

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();

    // Get current project
    const currentProject = await prisma.project.findUnique({
      where: { id },
    });

    if (!currentProject) {
      return NextResponse.json(
        { success: false, error: "Project not found" },
        { status: 404 }
      );
    }

    // If body has a 'metadata' key, use it directly
    // Otherwise, treat all fields as metadata updates
    let metadataUpdates: any = {};
    
    if (body.metadata) {
      metadataUpdates = body.metadata;
    } else {
      // Extract metadata fields from body
      const {
        category,
        platform,
        subType,
        width,
        height,
        prompt,
        wizardComplete,
        primaryFont,
        secondaryFont,
        fontPersonality,
        completedSteps,
        lastStep,
        lastStepIndex,
        ...rest
      } = body;

      // Build metadata object from direct fields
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
      if (completedSteps !== undefined) metadataUpdates.completedSteps = completedSteps;
      if (lastStep !== undefined) metadataUpdates.lastStep = lastStep;
      if (lastStepIndex !== undefined) metadataUpdates.lastStepIndex = lastStepIndex;
      
      // Merge any additional fields
      Object.assign(metadataUpdates, rest);
    }

    // Merge with existing metadata
    const updatedMetadata = setProjectMetadata(
      currentProject.metadata,
      metadataUpdates
    );

    // Update project
    const project = await prisma.project.update({
      where: { id },
      data: {
        metadata: updatedMetadata,
        // Also update description if provided directly
        ...(body.description !== undefined && { description: body.description }),
      },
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
