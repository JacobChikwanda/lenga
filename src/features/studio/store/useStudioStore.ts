import { create } from "zustand";
import { AssetIntent } from "../lib/assetRoles";
import { getProjectMetadata, getAssetMetadata } from "@/lib/metadata-helpers";

export interface Asset {
  id: string;
  file?: File; // Optional for loaded assets (we have filePath)
  filePath?: string; // Path to file in uploads folder
  assetType?: string; // ORIGINAL, DERIVED, etc.
  width?: number;
  height?: number;
  mimeType?: string;
  label: string;
  intent?: AssetIntent;
  insight?: string;
}

export interface Dimensions {
  w: number;
  h: number;
  unit: "px" | "cm";
}

export interface StudioMetadata {
  category: string;
  platform?: string;
  type?: string;
  dimensions?: Dimensions;
  ratio?: string;
  safeZone?: string;
  primaryFont?: string;
  secondaryFont?: string;
  fontPersonality?: string;
  description?: string;
  assets: Asset[];
}

interface StudioStore {
  metadata: StudioMetadata;
  stepIndex: number;
  showWizard: boolean;
  editMode: boolean;
  currentProjectId: string | null;
  saveProgressCallback: ((data: any) => void) | null;
  setCurrentProjectId: (id: string | null) => void;
  setSaveProgressCallback: (callback: ((data: any) => void) | null) => void;
  setCategory: (category: string) => void;
  setPlatform: (platform: string) => void;
  setType: (type: string, dimensions: Dimensions, ratio: string, safeZone?: string) => void;
  setDimensions: (dimensions: Dimensions) => void;
  setRatio: (ratio: string) => void;
  setFonts: (primary: string, secondary: string, personality: string) => void;
  addAsset: (file: File, label?: string, intent?: AssetIntent, insight?: string) => Promise<void>;
  updateAssetLabel: (id: string, label: string) => void;
  updateAssetIntent: (id: string, intent: AssetIntent | undefined) => void;
  updateAssetInsight: (id: string, insight: string) => void;
  removeAsset: (id: string) => Promise<void>;
  setStepIndex: (index: number) => void;
  goBack: () => void;
  setShowWizard: (show: boolean) => void;
  setEditMode: (mode: boolean) => void;
  loadProjectMetadata: (project: any) => void;
  getMetadata: () => StudioMetadata;
  setMetadata: (metadata: StudioMetadata) => void;
  setDescription: (description: string) => void;
}

export const useStudioStore = create<StudioStore>((set, get) => ({
  metadata: {
    category: "",
    assets: [],
  },
  stepIndex: 0,
  showWizard: true,
  editMode: false,
  currentProjectId: null,
  saveProgressCallback: null,
  setCurrentProjectId: (id) => set({ currentProjectId: id }),
  setSaveProgressCallback: (callback) => set({ saveProgressCallback: callback }),
  setCategory: (category) =>
    set((state) => {
      let nextStep = 0;
      if (category === "social" || category === "print") {
        nextStep = 1;
      } else if (category === "custom") {
        nextStep = 1;
      } else if (category === "product") {
        nextStep = 3; // Product goes to fonts
      }
      const newState = {
        metadata: { ...state.metadata, category },
        stepIndex: nextStep,
      };
      // Save progress immediately
      if (state.saveProgressCallback) {
        state.saveProgressCallback({ category });
      }
      return newState;
    }),
  setPlatform: (platform) =>
    set((state) => {
      const newState = {
        metadata: { ...state.metadata, platform },
        stepIndex: state.metadata.category === "social" ? 2 : 3,
      };
      // Save progress immediately
      if (state.saveProgressCallback) {
        state.saveProgressCallback({ platform });
      }
      return newState;
    }),
  setType: (type, dimensions, ratio, safeZone = "center") =>
    set((state) => {
      const newState = {
        metadata: { ...state.metadata, type, dimensions, ratio, safeZone },
        stepIndex: 3, // Next step is font selection
      };
      // Save progress immediately
      if (state.saveProgressCallback) {
        state.saveProgressCallback({
          subType: type,
          width: dimensions?.w,
          height: dimensions?.h,
        });
      }
      return newState;
    }),
  setDimensions: (dimensions) =>
    set((state) => {
      const newState = {
        metadata: { ...state.metadata, dimensions },
        stepIndex: 3,
      };
      // Save progress immediately
      if (state.saveProgressCallback) {
        state.saveProgressCallback({
          width: dimensions?.w,
          height: dimensions?.h,
        });
      }
      return newState;
    }),
  setRatio: (ratio) =>
    set((state) => ({
      metadata: { ...state.metadata, ratio },
    })),
  setFonts: (primary, secondary, personality) =>
    set((state) => {
      const newState = {
        metadata: {
          ...state.metadata,
          primaryFont: primary,
          secondaryFont: secondary,
          fontPersonality: personality,
        },
        stepIndex: 4, // Move to confirmation
      };
      // Save progress immediately
      if (state.saveProgressCallback) {
        state.saveProgressCallback({
          primaryFont: primary,
          secondaryFont: secondary,
          fontPersonality: personality,
        });
      }
      return newState;
    }),
  addAsset: async (file, label, intent, insight) => {
    const state = get();
    // Enforce maximum of 14 assets
    if (state.metadata.assets.length >= 14) {
      console.warn("Maximum of 14 assets allowed");
      return;
    }
    const id = `${Date.now()}-${Math.random()}`;
    
    // Upload file immediately to get filePath
    try {
      const formData = new FormData();
      formData.append("file", file);
      
      const response = await fetch("/api/assets/upload", {
        method: "POST",
        body: formData,
      });
      
      const result = await response.json();
      
      if (result.success && result.filePath) {
        // Get image dimensions
        const { getImageInfo } = await import("@/lib/image-utils");
        let width = 0;
        let height = 0;
        let mimeType = file.type || "image/png";
        
        try {
          const info = await getImageInfo(file);
          width = info.width;
          height = info.height;
          mimeType = info.mimeType;
        } catch (error) {
          console.warn("Could not get image dimensions:", error);
        }
        
        set({
          metadata: {
            ...state.metadata,
            assets: [
              ...state.metadata.assets,
              { 
                id, 
                filePath: result.filePath,
                assetType: "ORIGINAL",
                width,
                height,
                mimeType,
                label: label || `Ref ${state.metadata.assets.length + 1}`, 
                intent, 
                insight 
              },
            ],
          },
        });
      } else {
        console.error("Failed to upload asset:", result.error);
      }
    } catch (error) {
      console.error("Failed to upload asset:", error);
    }
  },
  updateAssetLabel: (id, label) =>
    set((state) => ({
      metadata: {
        ...state.metadata,
        assets: state.metadata.assets.map((a) =>
          a.id === id ? { ...a, label } : a
        ),
      },
    })),
  updateAssetIntent: (id, intent) =>
    set((state) => ({
      metadata: {
        ...state.metadata,
        assets: state.metadata.assets.map((a) =>
          a.id === id ? { ...a, intent } : a
        ),
      },
    })),
  updateAssetInsight: (id, insight) =>
    set((state) => ({
      metadata: {
        ...state.metadata,
        assets: state.metadata.assets.map((a) =>
          a.id === id ? { ...a, insight } : a
        ),
      },
    })),
  removeAsset: async (id) => {
    const state = get();
    const asset = state.metadata.assets.find((a) => a.id === id);
    
    // Delete file from server if it exists
    if (asset?.filePath) {
      try {
        await fetch(`/api/assets/delete`, {
          method: "DELETE",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ filePath: asset.filePath }),
        });
      } catch (error) {
        console.error("Failed to delete asset file:", error);
      }
    }
    
    set({
      metadata: {
        ...state.metadata,
        assets: state.metadata.assets.filter((a) => a.id !== id),
      },
    });
  },
  setStepIndex: (index) =>
    set((state) => {
      const newState = { stepIndex: index };
      // Save step index to database
      if (state.saveProgressCallback) {
        state.saveProgressCallback({ lastStepIndex: index });
      }
      return newState;
    }),
  goBack: () =>
    set((state) => {
      if (state.stepIndex === 4) {
        return { stepIndex: 3 }; // Back from confirmation to fonts
      }
      if (state.stepIndex === 3) {
        if (state.metadata.category === "social" && state.metadata.platform) {
          return { stepIndex: 2 };
        }
        if (state.metadata.category === "print" || state.metadata.category === "custom") {
          return { stepIndex: 1 };
        }
        return { stepIndex: 0 };
      }
      if (state.stepIndex === 2) {
        return { stepIndex: 1 };
      }
      if (state.stepIndex === 1) {
        return { stepIndex: 0 };
      }
      return state;
    }),
  setShowWizard: (show) => set({ showWizard: show }),
  setEditMode: (mode) => set({ editMode: mode }),
  loadProjectMetadata: (project) => {
    // #region agent log
    fetch('http://127.0.0.1:7247/ingest/d0540eac-451d-4b35-bb10-1541ea819354',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'useStudioStore.ts:307',message:'loadProjectMetadata entry',data:{projectId:project.id,assetsCount:project.assets?.length||0},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'B'})}).catch(()=>{});
    // #endregion
    // Extract metadata from project
    const projectMetadata = getProjectMetadata(project);
    
    // Determine the correct step index based on saved data
    // Prefer lastStepIndex from database, otherwise infer from metadata
    let stepIndex = projectMetadata.lastStepIndex ?? 0;
    
    // If no lastStepIndex in database, infer from metadata (backward compatibility)
    if (stepIndex === 0) {
      if (projectMetadata.wizardComplete) {
        stepIndex = 4;
      } else if (projectMetadata.category) {
        if (projectMetadata.primaryFont && projectMetadata.secondaryFont) {
          stepIndex = 4; // Fonts selected, ready to confirm
        } else if (projectMetadata.subType || (projectMetadata.width && projectMetadata.height)) {
          // If subType exists OR dimensions exist, user has selected type/size and should be at font selection (step 3)
          // This covers: social (has subType), print (has subType from PrintPlatformGrid), custom (has dimensions)
          stepIndex = 3;
        } else if (projectMetadata.category === "social" && projectMetadata.platform) {
          stepIndex = 2; // Need to select type
        } else if (projectMetadata.category === "social" || projectMetadata.category === "print" || projectMetadata.category === "custom") {
          stepIndex = 1; // Need to select platform/size
        } else if (projectMetadata.category === "product") {
          stepIndex = 3; // Product goes to fonts
        }
      }
    }

    // Temporarily clear callback to prevent saves during load
    const callback = get().saveProgressCallback;
    set({ saveProgressCallback: null });

    // Load assets from database first, then fallback to localStorage
    let loadedAssets: Asset[] = [];
    
    // Load from database if project has assets
    // Filter out processed assets (PROCESSED_NO_BG) and blueprint assets (DESIGN_BLUEPRINT) - they should only appear as outputs
    if (project.assets && project.assets.length > 0) {
      loadedAssets = project.assets
        .filter((asset: any) => asset.assetType !== "PROCESSED_NO_BG" && asset.assetType !== "DESIGN_BLUEPRINT" && !asset.parentId)
        .map((asset: any, index: number) => {
          const assetMetadata = getAssetMetadata(asset);
          const filePath = asset.filePath || assetMetadata.url || "";
          // Use stable ID based on filePath to prevent unnecessary re-renders
          const stableId = filePath ? `${project.id}-${filePath}` : `${project.id}-asset-${index}`;
          return {
            id: stableId,
            filePath: filePath,
            label: assetMetadata.label || `Ref ${index + 1}`,
            intent: (assetMetadata.role?.toLowerCase() as AssetIntent) || "style",
            insight: assetMetadata.insight,
            assetType: asset.assetType || "ORIGINAL",
          };
        });
    }
    
    // Fallback to localStorage if no database assets
    if (loadedAssets.length === 0 && typeof window !== "undefined") {
      // Fallback to localStorage if no database assets
      const storageKey = `lenga_assets_${project.id}`;
      const stored = localStorage.getItem(storageKey);
      if (stored) {
        try {
          const storedAssets: Array<{
            id: string;
            label: string;
            intent?: AssetIntent;
            insight?: string;
            filePath: string;
            fileName: string;
          }> = JSON.parse(stored);

          loadedAssets = storedAssets.map((sa) => ({
            id: sa.id,
            filePath: sa.filePath,
            label: sa.label,
            intent: sa.intent,
            insight: sa.insight,
          }));
        } catch (error) {
          console.error("Failed to load assets from localStorage:", error);
        }
      }
    }

    // #region agent log
    fetch('http://127.0.0.1:7247/ingest/d0540eac-451d-4b35-bb10-1541ea819354',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'useStudioStore.ts:388',message:'loadProjectMetadata before set',data:{loadedAssetsCount:loadedAssets.length,assetsRef:loadedAssets},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'B'})}).catch(()=>{});
    // #endregion
    set({
      metadata: {
        category: projectMetadata.category || "",
        platform: projectMetadata.platform,
        type: projectMetadata.subType,
        dimensions: projectMetadata.width && projectMetadata.height
          ? { w: projectMetadata.width, h: projectMetadata.height, unit: "px" as const }
          : undefined,
        primaryFont: projectMetadata.primaryFont,
        secondaryFont: projectMetadata.secondaryFont,
        fontPersonality: projectMetadata.fontPersonality,
        description: project.description || projectMetadata.prompt || "", // Load description from direct field or metadata
        assets: loadedAssets,
      },
      stepIndex,
      showWizard: !projectMetadata.wizardComplete,
      editMode: projectMetadata.wizardComplete || false,
    });
    // #region agent log
    fetch('http://127.0.0.1:7247/ingest/d0540eac-451d-4b35-bb10-1541ea819354',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'useStudioStore.ts:405',message:'loadProjectMetadata after set',data:{loadedAssetsCount:loadedAssets.length},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'B'})}).catch(()=>{});
    // #endregion

    // Restore callback AFTER a small delay to ensure store updates are complete
    // This prevents the callback from triggering a save immediately after load
    setTimeout(() => {
      set({ saveProgressCallback: callback });
    }, 0);
  },
  getMetadata: () => get().metadata,
  setMetadata: (metadata) => set({ metadata }),
  setDescription: (description) =>
    set((state) => ({
      metadata: { ...state.metadata, description },
    })),
}));
