// Helper functions for working with Project and Asset metadata JSON fields

export interface ProjectMetadata {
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
  lastStepIndex?: number; // Last step index reached - used to infer load state
  blueprintPath?: string; // Path to design blueprint image
  [key: string]: any; // Allow additional fields
}

export interface AssetMetadata {
  role?: string;
  label?: string;
  insight?: string;
  url?: string; // Legacy support
  [key: string]: any; // Allow additional fields
}

/**
 * Extract and type project metadata from Prisma project
 */
export function getProjectMetadata(project: { metadata: any } | null | undefined): ProjectMetadata {
  if (!project?.metadata) {
    return {};
  }
  
  if (typeof project.metadata === 'string') {
    try {
      return JSON.parse(project.metadata);
    } catch {
      return {};
    }
  }
  
  return project.metadata as ProjectMetadata;
}

/**
 * Update project metadata with new values
 */
export function setProjectMetadata(
  currentMetadata: any,
  updates: Partial<ProjectMetadata>
): ProjectMetadata {
  const existing = getProjectMetadata({ metadata: currentMetadata });
  return { ...existing, ...updates };
}

/**
 * Extract and type asset metadata from Prisma asset
 */
export function getAssetMetadata(asset: { metadata: any } | null | undefined): AssetMetadata {
  if (!asset?.metadata) {
    return {};
  }
  
  if (typeof asset.metadata === 'string') {
    try {
      return JSON.parse(asset.metadata);
    } catch {
      return {};
    }
  }
  
  return asset.metadata as AssetMetadata;
}

/**
 * Update asset metadata with new values
 */
export function setAssetMetadata(
  currentMetadata: any,
  updates: Partial<AssetMetadata>
): AssetMetadata {
  const existing = getAssetMetadata({ metadata: currentMetadata });
  return { ...existing, ...updates };
}
