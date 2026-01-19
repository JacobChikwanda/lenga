"use client";

import { useEffect, useRef, useMemo } from "react";
import { useStudioStore } from "../store/useStudioStore";
import { useUpdateProject } from "@/features/dashboard/hooks/useProjects";
import { getImageInfo, getImageInfoFromUrl } from "@/lib/image-utils";

export function useAssetPersistence(projectId: string | null) {
  const { metadata } = useStudioStore();
  const updateProject = useUpdateProject();
  const saveTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const lastSavedAssetsRef = useRef<string>("");
  const isSavingRef = useRef(false);
  const cachedAssetsKeyRef = useRef<string>("");

  // Create a stable key for assets - only recalculate when content actually changes
  const assetsKey = useMemo(() => {
    // #region agent log
    fetch('http://127.0.0.1:7247/ingest/d0540eac-451d-4b35-bb10-1541ea819354',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'useAssetPersistence.ts:16',message:'useMemo assetsKey recalculating',data:{assetsCount:metadata.assets.length},timestamp:Date.now(),sessionId:'debug-session',runId:'run3',hypothesisId:'A'})}).catch(()=>{});
    // #endregion
    // Filter out processed assets - they shouldn't be persisted as main assets
    const originalAssets = metadata.assets.filter(
      (asset) => asset.assetType !== "PROCESSED_NO_BG" && asset.filePath
    );
    const key = JSON.stringify(
      originalAssets.map((a) => ({
        filePath: a.filePath,
        intent: a.intent,
        label: a.label,
        insight: a.insight,
      }))
    );
    // Only update cached key if content actually changed
    if (key !== cachedAssetsKeyRef.current) {
      cachedAssetsKeyRef.current = key;
      // #region agent log
      fetch('http://127.0.0.1:7247/ingest/d0540eac-451d-4b35-bb10-1541ea819354',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'useAssetPersistence.ts:32',message:'assetsKey updated - content changed',data:{keyLength:key.length,originalAssetsCount:originalAssets.length},timestamp:Date.now(),sessionId:'debug-session',runId:'run3',hypothesisId:'A'})}).catch(()=>{});
      // #endregion
    }
    return cachedAssetsKeyRef.current;
  }, [
    // Depend on the stringified content, not the array reference
    JSON.stringify(
      metadata.assets
        .filter((asset) => asset.assetType !== "PROCESSED_NO_BG" && asset.filePath)
        .map((a) => ({
          filePath: a.filePath,
          intent: a.intent,
          label: a.label,
          insight: a.insight,
        }))
    ),
  ]);

  useEffect(() => {
    // #region agent log
    fetch('http://127.0.0.1:7247/ingest/d0540eac-451d-4b35-bb10-1541ea819354',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'useAssetPersistence.ts:46',message:'useEffect saveAssets entry',data:{projectId,isSaving:isSavingRef.current,assetsKey,lastSaved:lastSavedAssetsRef.current,keysMatch:assetsKey===lastSavedAssetsRef.current},timestamp:Date.now(),sessionId:'debug-session',runId:'run3',hypothesisId:'A'})}).catch(()=>{});
    // #endregion
    if (!projectId || isSavingRef.current) return;

    // Only persist assets that have filePath (already uploaded to server)
    // Filter out processed assets - they should only appear as outputs
    const saveAssets = async () => {
      // Skip if assets haven't changed
      if (assetsKey === lastSavedAssetsRef.current) {
        // #region agent log
        fetch('http://127.0.0.1:7247/ingest/d0540eac-451d-4b35-bb10-1541ea819354',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'useAssetPersistence.ts:53',message:'saveAssets skipped - no changes',data:{assetsKey},timestamp:Date.now(),sessionId:'debug-session',runId:'run3',hypothesisId:'A'})}).catch(()=>{});
        // #endregion
        return;
      }
      // #region agent log
      fetch('http://127.0.0.1:7247/ingest/d0540eac-451d-4b35-bb10-1541ea819354',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'useAssetPersistence.ts:57',message:'saveAssets proceeding - changes detected',data:{assetsKey,lastSaved:lastSavedAssetsRef.current},timestamp:Date.now(),sessionId:'debug-session',runId:'run3',hypothesisId:'A'})}).catch(()=>{});
      // #endregion

      const assetsToSave = await Promise.all(
        metadata.assets
          .filter((asset) => asset.filePath && asset.assetType !== "PROCESSED_NO_BG")
          .map(async (asset) => {
            // Use existing dimensions if available, otherwise try to get them
            let width = asset.width || 0;
            let height = asset.height || 0;
            let mimeType = asset.mimeType || "image/png";
            
            if ((!width || !height) && asset.file) {
              const info = await getImageInfo(asset.file);
              width = info.width;
              height = info.height;
              mimeType = info.mimeType;
            } else if ((!width || !height) && asset.filePath) {
              const info = await getImageInfoFromUrl(asset.filePath);
              width = info.width;
              height = info.height;
              mimeType = info.mimeType;
            }

            return {
              filePath: asset.filePath!,
              assetType: asset.assetType || "ORIGINAL",
              width,
              height,
              mimeType,
              metadata: {
                role: asset.intent || "style",
                label: asset.label,
                insight: asset.insight,
                url: asset.filePath, // Keep url for reference
              },
            };
          })
      );

      // If we have assets without filePath, wait for them to be uploaded first
      const hasUnuploadedAssets = metadata.assets.some((asset) => asset.file && !asset.filePath);
      if (hasUnuploadedAssets && assetsToSave.length === 0) return;

      // Clear any pending saves
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current);
      }

      // Check if mutation is already in progress
      if (updateProject.isPending) {
        // #region agent log
        fetch('http://127.0.0.1:7247/ingest/d0540eac-451d-4b35-bb10-1541ea819354',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'useAssetPersistence.ts:104',message:'saveAssets skipped - mutation pending',data:{assetsKey},timestamp:Date.now(),sessionId:'debug-session',runId:'run3',hypothesisId:'A'})}).catch(()=>{});
        // #endregion
        return;
      }

      // Debounce saves by 500ms
      saveTimeoutRef.current = setTimeout(() => {
        // Double-check mutation isn't pending (race condition)
        if (updateProject.isPending || isSavingRef.current) {
          // #region agent log
          fetch('http://127.0.0.1:7247/ingest/d0540eac-451d-4b35-bb10-1541ea819354',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'useAssetPersistence.ts:112',message:'saveAssets skipped - mutation pending in timeout',data:{assetsKey},timestamp:Date.now(),sessionId:'debug-session',runId:'run3',hypothesisId:'A'})}).catch(()=>{});
          // #endregion
          return;
        }
        // #region agent log
        fetch('http://127.0.0.1:7247/ingest/d0540eac-451d-4b35-bb10-1541ea819354',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'useAssetPersistence.ts:116',message:'updateProject.mutate called',data:{projectId,assetsToSaveCount:assetsToSave.length,assetsKey},timestamp:Date.now(),sessionId:'debug-session',runId:'run3',hypothesisId:'D'})}).catch(()=>{});
        // #endregion
        isSavingRef.current = true;
        // Don't set lastSavedAssetsRef here - set it AFTER success to prevent loops
        updateProject.mutate(
          {
            id: projectId,
            data: { assets: assetsToSave },
            silent: true,
          },
          {
            onSuccess: () => {
              // #region agent log
              fetch('http://127.0.0.1:7247/ingest/d0540eac-451d-4b35-bb10-1541ea819354',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'useAssetPersistence.ts:128',message:'updateProject.mutate onSuccess',data:{projectId,assetsKey},timestamp:Date.now(),sessionId:'debug-session',runId:'run3',hypothesisId:'D'})}).catch(()=>{});
              // #endregion
              // Set lastSavedAssetsRef AFTER success to prevent detecting the same change again
              lastSavedAssetsRef.current = assetsKey;
              isSavingRef.current = false;
            },
            onError: () => {
              isSavingRef.current = false;
            },
          }
        );
      }, 500);
    };

    saveAssets();

    return () => {
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current);
      }
    };
  }, [projectId, assetsKey, updateProject]);
}
