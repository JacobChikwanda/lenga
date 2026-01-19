"use server";

import { prisma } from "@/lib/prisma";
import { setProjectMetadata } from "@/lib/metadata-helpers";

interface SaveFontSelectionParams {
  projectId: string;
  primaryFont: string;
  secondaryFont: string;
  fontPersonality: string;
  fontPairId?: string;
  personalityTag?: string;
}

export async function saveFontSelection({
  projectId,
  primaryFont,
  secondaryFont,
  fontPersonality,
  fontPairId,
  personalityTag,
}: SaveFontSelectionParams) {
  try {
    // Get current project to merge metadata
    const currentProject = await prisma.project.findUnique({
      where: { id: projectId },
    });

    if (!currentProject) {
      return { success: false, error: "Project not found" };
    }

    // Build metadata updates
    const metadataUpdates: any = {
      primaryFont,
      secondaryFont,
      fontPersonality,
    };
    
    if (fontPairId !== undefined) {
      metadataUpdates.fontPairId = fontPairId;
    }
    
    if (personalityTag !== undefined) {
      metadataUpdates.personalityTag = personalityTag;
    }

    // Merge with existing metadata
    const updatedMetadata = setProjectMetadata(currentProject.metadata, metadataUpdates);

    // Update project with merged metadata
    await prisma.project.update({
      where: { id: projectId },
      data: {
        metadata: updatedMetadata,
      },
    });
    
    return { success: true };
  } catch (error) {
    console.error("Failed to save font selection:", error);
    return { success: false, error: String(error) };
  }
}
