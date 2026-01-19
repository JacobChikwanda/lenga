"use server";

import { prisma } from "@/lib/prisma";
import { getProjectMetadata, setProjectMetadata, getAssetMetadata } from "@/lib/metadata-helpers";

export async function createProject(name: string) {
  try {
    const project = await prisma.project.create({
      data: {
        name,
        metadata: {
          category: "",
          wizardComplete: false,
        },
      },
      include: { assets: true },
    });
    return { success: true, project };
  } catch (error) {
    return { success: false, error: String(error) };
  }
}

export async function updateProject(id: string, data: {
  category?: string;
  platform?: string;
  subType?: string;
  width?: number;
  height?: number;
  prompt?: string;
  wizardComplete?: boolean;
  primaryFont?: string;
  secondaryFont?: string;
  fontPersonality?: string;
  description?: string;
  assets?: Array<{ 
    filePath?: string; 
    url?: string; // Legacy support
    assetType?: string;
    width?: number;
    height?: number;
    mimeType?: string;
    role?: string; 
    label?: string; 
    insight?: string;
    metadata?: any;
  }>;
}) {
  try {
    // Get current project to merge metadata
    const currentProject = await prisma.project.findUnique({
      where: { id },
    });

    if (!currentProject) {
      return { success: false, error: "Project not found" };
    }

    // Handle assets separately
    if (data.assets !== undefined) {
      // Only delete ORIGINAL assets - preserve processed assets (PROCESSED_NO_BG) and blueprint assets (DESIGN_BLUEPRINT)
      await prisma.asset.deleteMany({ 
        where: { 
          projectId: id,
          assetType: "ORIGINAL"
        } 
      });
      
      if (data.assets.length > 0) {
        await prisma.asset.createMany({
          data: data.assets.map((asset) => {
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
      lastStepIndex,
      assets, // Exclude assets from project update
      ...directFields 
    } = data;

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
    if (lastStepIndex !== undefined) metadataUpdates.lastStepIndex = lastStepIndex;

    // Merge with existing metadata
    const updatedMetadata = setProjectMetadata(currentProject.metadata, metadataUpdates);

    // Update project with merged metadata
    const updateData: any = {
      ...directFields,
    };
    
    if (Object.keys(metadataUpdates).length > 0) {
      updateData.metadata = updatedMetadata;
    }

    const project = await prisma.project.update({
      where: { id },
      data: updateData,
      include: { assets: true },
    });
    return { success: true, project };
  } catch (error) {
    return { success: false, error: String(error) };
  }
}

export async function getProject(id: string) {
  try {
    const project = await prisma.project.findUnique({
      where: { id },
      include: { assets: true },
    });
    return { success: true, project };
  } catch (error) {
    return { success: false, error: String(error) };
  }
}

export async function getProjects() {
  try {
    const projects = await prisma.project.findMany({
      orderBy: { createdAt: "desc" },
      include: { assets: true },
    });
    return { success: true, projects };
  } catch (error) {
    return { success: false, error: String(error) };
  }
}

export async function deleteProject(id: string) {
  try {
    await prisma.project.delete({ where: { id } });
    return { success: true };
  } catch (error) {
    return { success: false, error: String(error) };
  }
}

export async function duplicateProject(id: string) {
  try {
    const original = await prisma.project.findUnique({
      where: { id },
      include: { assets: true },
    });
    if (!original) return { success: false, error: "Project not found" };

    // Copy metadata from original project
    const originalMetadata = getProjectMetadata(original);

    const project = await prisma.project.create({
      data: {
        name: `${original.name} (Copy)`,
        description: original.description,
        metadata: originalMetadata,
        assets: {
          create: original.assets.map((a) => {
            const assetMetadata = getAssetMetadata(a);
            return {
              filePath: a.filePath,
              assetType: a.assetType,
              width: a.width,
              height: a.height,
              mimeType: a.mimeType,
              metadata: assetMetadata,
            };
          }),
        },
      },
      include: { assets: true },
    });
    return { success: true, project };
  } catch (error) {
    return { success: false, error: String(error) };
  }
}

