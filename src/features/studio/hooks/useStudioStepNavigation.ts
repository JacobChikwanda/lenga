"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { useUpdateProject } from "@/features/dashboard/hooks/useProjects";
import { getProjectMetadata } from "@/lib/metadata-helpers";
import { useStudioStore } from "../store/useStudioStore";
import { getImageInfo, getImageInfoFromUrl } from "@/lib/image-utils";

const TOTAL_STEPS = 7;
const MIN_STEP = 1;
const MAX_STEP = 7;

interface UseStudioStepNavigationOptions {
  projectId?: string | null;
  project?: any;
}

export function useStudioStepNavigation(options?: UseStudioStepNavigationOptions) {
  const { projectId, project } = options || {};
  const searchParams = useSearchParams();
  const router = useRouter();
  const updateProject = useUpdateProject();
  const [completedSteps, setCompletedSteps] = useState<number[]>([]);
  const [initialized, setInitialized] = useState(false);
  const saveTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const lastSavedStepRef = useRef<number | null>(null);
  const lastSavedCompletedStepsRef = useRef<string>("");
  const isSavingCompletedStepsRef = useRef(false);
  const urlUpdatedRef = useRef(false); // Track if we've already updated the URL
  const urlInitInProgressRef = useRef(false); // Track if URL initialization is in progress

  // Get current step from URL, default to 1
  const urlStep = parseInt(searchParams.get("step") || "1", 10);
  const [savedStep, setSavedStep] = useState<number | null>(null);

  // Load saved step and completed steps from project metadata on mount
  useEffect(() => {
    if (project && !initialized) {
      // Read searchParams once at the start to avoid stale closure issues
      const currentStepParam = searchParams.get("step");
      const projectMetadata = getProjectMetadata(project);
      const lastStep = projectMetadata.lastStep || projectMetadata.currentStep;
      if (lastStep && typeof lastStep === 'number') {
        const validStep = Math.min(Math.max(lastStep, MIN_STEP), MAX_STEP);
        setSavedStep(validStep);
        // Update URL if no step param exists AND we haven't updated it yet
        if (!currentStepParam && !urlUpdatedRef.current) {
          urlUpdatedRef.current = true; // Mark as updated BEFORE calling router.replace
          const params = new URLSearchParams(searchParams.toString());
          params.set("step", validStep.toString());
          router.replace(`?${params.toString()}`, { scroll: false });
        }
      }
      
      // Load completed steps from metadata
      const completedStepsFromMetadata = projectMetadata.completedSteps;
      let loadedCompletedSteps: number[] = [];
      if (Array.isArray(completedStepsFromMetadata) && completedStepsFromMetadata.length > 0) {
        loadedCompletedSteps = completedStepsFromMetadata.filter((s: any) => 
          typeof s === 'number' && s >= MIN_STEP && s <= MAX_STEP
        );
      } else {
        // If no completed steps in metadata, infer from lastStep
        // If user is on step N, assume steps 1 through N-1 are completed
        if (lastStep && typeof lastStep === 'number' && lastStep > MIN_STEP) {
          loadedCompletedSteps = Array.from({ length: lastStep - 1 }, (_, i) => i + 1);
        }
      }
      if (loadedCompletedSteps.length > 0) {
        const sorted = loadedCompletedSteps.sort((a, b) => a - b);
        setCompletedSteps(sorted);
        // Initialize the ref to prevent saving the same value on mount
        lastSavedCompletedStepsRef.current = JSON.stringify(sorted);
      } else {
        // Initialize with empty array to prevent saving empty array on mount
        lastSavedCompletedStepsRef.current = JSON.stringify([]);
      }
      
      setInitialized(true);
    }
  }, [project, initialized, router]); // Removed searchParams from dependencies to prevent loop

  // Determine current step: URL param takes precedence, then saved step, then default to 1
  const currentStep = Math.min(
    Math.max(
      searchParams.get("step") 
        ? urlStep 
        : (savedStep || 1),
      MIN_STEP
    ),
    MAX_STEP
  );

  // Auto-save disabled - save only on explicit button clicks (nextStep)
  // Save step to project metadata when it changes
  // useEffect(() => {
  //   if (projectId && initialized && currentStep !== lastSavedStepRef.current && !updateProject.isPending) {
  //     // ... auto-save logic disabled
  //   }
  // }, [projectId, currentStep, initialized, updateProject]);

  // Update URL when step changes
  const goToStep = useCallback(
    (step: number) => {
      const validStep = Math.min(Math.max(step, MIN_STEP), MAX_STEP);
      
      // Auto-complete previous steps when navigating forward
      setCompletedSteps((prev) => {
        const newCompleted = [...prev];
        // Mark all steps before the target step as completed
        for (let i = MIN_STEP; i < validStep; i++) {
          if (!newCompleted.includes(i)) {
            newCompleted.push(i);
          }
        }
        const sorted = newCompleted.sort((a, b) => a - b);
        const sortedKey = JSON.stringify(sorted);
        
        // Auto-save disabled - save only on explicit button clicks (nextStep)
        // Only update the ref to track state, but don't save to database
        if (sortedKey !== lastSavedCompletedStepsRef.current) {
          lastSavedCompletedStepsRef.current = sortedKey;
        }
        
        return sorted;
      });
      
      const params = new URLSearchParams(searchParams.toString());
      params.set("step", validStep.toString());
      router.push(`?${params.toString()}`, { scroll: false });
    },
    [searchParams, router, projectId, initialized, updateProject]
  );

  // Save all project data before navigating
  const saveAllData = useCallback(async () => {
    if (!projectId || !initialized) return;

    const { metadata } = useStudioStore.getState();
    
    // Prepare assets to save
    const assetsToSave = await Promise.all(
      metadata.assets
        .filter((asset) => asset.filePath && asset.assetType !== "PROCESSED_NO_BG")
        .map(async (asset) => {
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
              url: asset.filePath,
            },
          };
        })
    );

    // Prepare all data to save
    const dataToSave: any = {
      category: metadata.category,
      platform: metadata.platform,
      subType: metadata.type,
      width: metadata.dimensions?.w,
      height: metadata.dimensions?.h,
      primaryFont: metadata.primaryFont,
      secondaryFont: metadata.secondaryFont,
      fontPersonality: metadata.fontPersonality,
      description: metadata.description,
      assets: assetsToSave,
      completedSteps: completedSteps,
      lastStep: currentStep,
    };

    // Save everything in one call
    updateProject.mutate(
      {
        id: projectId,
        data: dataToSave,
        silent: true,
      },
      {
        onSuccess: () => {
          // Silently saved
        },
        onError: (error) => {
          console.error("Failed to save project data:", error);
        },
      }
    );
  }, [projectId, initialized, completedSteps, currentStep, updateProject]);

  // Navigate to next step
  const nextStep = useCallback(async () => {
    if (currentStep < MAX_STEP) {
      // Save all data before navigating
      await saveAllData();
      goToStep(currentStep + 1);
    }
  }, [currentStep, goToStep, saveAllData]);

  // Navigate to previous step
  const previousStep = useCallback(() => {
    if (currentStep > MIN_STEP) {
      goToStep(currentStep - 1);
    }
  }, [currentStep, goToStep]);

  // Check if a step is completed
  const isStepCompleted = useCallback(
    (step: number) => {
      return completedSteps.includes(step);
    },
    [completedSteps]
  );

  // Get the highest completed step number
  const getHighestCompletedStep = useCallback(() => {
    if (completedSteps.length === 0) return 0;
    return Math.max(...completedSteps);
  }, [completedSteps]);

  // Check if a step is locked (step N+1 is locked until step N is completed)
  const isStepLocked = useCallback(
    (step: number) => {
      if (step === MIN_STEP) return false; // First step is never locked
      // Step is locked if previous step is not completed AND we're not on a completed step
      if (isStepCompleted(step)) return false; // Completed steps are never locked
      return !isStepCompleted(step - 1);
    },
    [isStepCompleted]
  );

  // Mark a step as completed
  const completeStep = useCallback((step: number) => {
    setCompletedSteps((prev) => {
      if (!prev.includes(step)) {
        const newCompleted = [...prev, step].sort((a, b) => a - b);
        const newCompletedKey = JSON.stringify(newCompleted);
        
        // Auto-save disabled - save only on explicit button clicks (nextStep)
        // Only update the ref to track state, but don't save to database
        if (newCompletedKey !== lastSavedCompletedStepsRef.current) {
          lastSavedCompletedStepsRef.current = newCompletedKey;
        }
        
        return newCompleted;
      }
      return prev;
    });
  }, [projectId, initialized, updateProject]);

  // Check if we can navigate to a step
  const canNavigateToStep = useCallback(
    (step: number) => {
      if (step === MIN_STEP) return true; // Always allow step 1
      
      // Allow navigation to any completed step
      if (isStepCompleted(step)) return true;
      
      // Allow navigation to the next step after the highest completed step
      const highestCompleted = getHighestCompletedStep();
      if (step <= highestCompleted + 1) return true;
      
      // Otherwise, check if it's not locked (allows forward navigation one step at a time)
      return !isStepLocked(step);
    },
    [isStepCompleted, isStepLocked, getHighestCompletedStep]
  );

  // Initialize: ensure URL has step param (only if not loading from saved step)
  useEffect(() => {
    // Early return if not initialized or URL already has step param
    if (!initialized || searchParams.get("step")) {
      return;
    }
    
    // Prevent infinite loop: if URL init is already in progress, don't run again
    if (urlInitInProgressRef.current) {
      return;
    }
    
    // Mark as in progress to prevent re-running
    urlInitInProgressRef.current = true;
    goToStep(savedStep || 1);
    
    // Reset after a delay to allow URL to update (but only if URL still doesn't have step param)
    // This prevents the loop while allowing legitimate re-runs if needed
    setTimeout(() => {
      // Check if URL now has step param - if so, we're done
      if (searchParams.get("step")) {
        urlInitInProgressRef.current = false;
      } else {
        // If still no step param after delay, reset to allow retry (but this shouldn't happen)
        urlInitInProgressRef.current = false;
      }
    }, 200);
  }, [initialized, searchParams, goToStep, savedStep]);

  return {
    currentStep,
    totalSteps: TOTAL_STEPS,
    completedSteps,
    goToStep,
    nextStep,
    previousStep,
    isStepCompleted,
    isStepLocked,
    canNavigateToStep,
    completeStep,
  };
}
