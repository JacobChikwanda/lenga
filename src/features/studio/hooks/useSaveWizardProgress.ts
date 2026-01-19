import { useRef, useCallback } from "react";
import { useUpdateProject } from "@/features/dashboard/hooks/useProjects";
import { useStudioStore } from "../store/useStudioStore";

export function useSaveWizardProgress() {
  const updateProject = useUpdateProject();
  const saveTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const saveProgress = useCallback(
    (partialData: {
      category?: string;
      platform?: string;
      subType?: string;
      width?: number;
      height?: number;
      primaryFont?: string;
      secondaryFont?: string;
      fontPersonality?: string;
      lastStepIndex?: number;
    }) => {
      // Read currentProjectId and stepIndex directly from store to avoid stale closure
      const { currentProjectId, stepIndex } = useStudioStore.getState();
      if (!currentProjectId) {
        console.warn("Cannot save progress: currentProjectId is null");
        return;
      }

      // Clear any pending saves
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current);
      }

      // Debounce saves by 300ms to avoid too many API calls
      saveTimeoutRef.current = setTimeout(() => {
        // Always include current stepIndex in the save
        updateProject.mutate(
          {
            id: currentProjectId,
            data: {
              ...partialData,
              lastStepIndex: stepIndex, // Save current step index
            },
            silent: true, // Suppress toast for incremental saves
          },
          {
            onSuccess: () => {
              // Silently save - no toast needed for incremental saves
            },
          }
        );
      }, 300);
    },
    [updateProject]
  );

  return { saveProgress };
}
