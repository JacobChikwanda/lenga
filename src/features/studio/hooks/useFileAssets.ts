"use client";

import { useEffect, useCallback } from "react";
import { useStudioStore, Asset } from "../store/useStudioStore";

export function useFileAssets(projectId: string | null) {
  const { metadata, setMetadata, addAsset, removeAsset } = useStudioStore();

  // Save assets to file system when they change
  const saveAssetToFile = useCallback(async (asset: Asset) => {
    if (!asset.file || asset.filePath) return asset; // Already saved or no file to save
    
    try {
      const formData = new FormData();
      formData.append("file", asset.file);
      
      const response = await fetch("/api/assets/upload", {
        method: "POST",
        body: formData,
      });
      
      const result = await response.json();
      
      if (result.success && result.filePath) {
        return {
          ...asset,
          filePath: result.filePath,
          file: undefined, // Clear file object after saving
        };
      }
    } catch (error) {
      console.error("Failed to save asset to file:", error);
    }
    
    return asset;
  }, []);

  // Save all assets when they change
  useEffect(() => {
    if (!projectId || metadata.assets.length === 0) return;

    const saveAssets = async () => {
      const updatedAssets = await Promise.all(
        metadata.assets.map(async (asset) => {
          if (asset.file && !asset.filePath) {
            return await saveAssetToFile(asset);
          }
          return asset;
        })
      );

      // Only update if something changed
      const hasChanges = updatedAssets.some((asset, index) => 
        asset.filePath !== metadata.assets[index]?.filePath
      );

      if (hasChanges) {
        setMetadata({ ...metadata, assets: updatedAssets });
      }
    };

    saveAssets();
  }, [projectId, metadata.assets, saveAssetToFile, setMetadata, metadata]);

  // Load assets from localStorage metadata (file paths only)
  useEffect(() => {
    if (!projectId || typeof window === "undefined" || metadata.assets.length > 0) return;

    const storageKey = `lenga_assets_${projectId}`;
    const stored = localStorage.getItem(storageKey);
    
    if (stored) {
      try {
        const storedAssets: Array<{
          id: string;
          label: string;
          intent?: "style" | "subject" | "layout" | "extract_pixel_direct";
          insight?: string;
          filePath: string;
          fileName: string;
        }> = JSON.parse(stored);

        if (storedAssets.length > 0) {
          const hydratedAssets: Asset[] = storedAssets.map((sa) => ({
            id: sa.id,
            filePath: sa.filePath,
            label: sa.label,
            intent: sa.intent,
            insight: sa.insight,
          }));

          setMetadata({ ...metadata, assets: hydratedAssets });
        }
      } catch (error) {
        console.error("Failed to load assets from localStorage:", error);
        localStorage.removeItem(storageKey);
      }
    }
  }, [projectId, metadata.assets.length, metadata, setMetadata]);

  // Save asset metadata to localStorage (file paths only)
  useEffect(() => {
    if (!projectId || typeof window === "undefined") return;

    const storageKey = `lenga_assets_${projectId}`;
    
    if (metadata.assets.length === 0) {
      localStorage.removeItem(storageKey);
      return;
    }

    const metadataOnly = metadata.assets.map((asset) => ({
      id: asset.id,
      label: asset.label,
      intent: asset.intent,
      insight: asset.insight,
      filePath: asset.filePath || "",
      fileName: asset.file?.name || asset.filePath?.split('/').pop() || "image.jpg",
    }));

    try {
      localStorage.setItem(storageKey, JSON.stringify(metadataOnly));
    } catch (error) {
      console.warn("Failed to save asset metadata to localStorage:", error);
    }
  }, [projectId, metadata.assets]);
}
