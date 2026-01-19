"use client";

import { useEffect, useRef } from "react";
import { useUpdateProject } from "@/features/dashboard/hooks/useProjects";

interface AutoSaveOptions {
  debounceMs?: number;
  silent?: boolean;
}

export function useAutoSaveMetadata(
  projectId: string | null,
  metadata: Record<string, any>,
  options: AutoSaveOptions = {}
) {
  const { debounceMs = 300, silent = true } = options;
  const updateProject = useUpdateProject();
  const saveTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const lastSavedRef = useRef<string>("");

  useEffect(() => {
    if (!projectId) return;

    // Create a stable string representation for comparison
    const metadataKey = JSON.stringify(metadata);

    // Skip if metadata hasn't changed
    if (metadataKey === lastSavedRef.current) return;

    // Clear any pending saves
    if (saveTimeoutRef.current) {
      clearTimeout(saveTimeoutRef.current);
    }

    // Debounce saves
    saveTimeoutRef.current = setTimeout(() => {
      lastSavedRef.current = metadataKey;
      
      // Prepare update data - spread metadata fields directly
      // The API route will handle merging with existing metadata
      const updateData: any = { ...metadata };

      updateProject.mutate(
        {
          id: projectId,
          data: updateData,
          silent,
        },
        {
          onSuccess: () => {
            // Silently saved
          },
          onError: (error) => {
            console.error("Auto-save failed:", error);
            // Optionally retry after a delay
            setTimeout(() => {
              lastSavedRef.current = ""; // Force retry
            }, 2000);
          },
        }
      );
    }, debounceMs);

    return () => {
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current);
      }
    };
  }, [projectId, metadata, debounceMs, silent, updateProject]);
}
