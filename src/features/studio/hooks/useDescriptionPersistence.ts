"use client";

import { useEffect, useRef } from "react";
import { useStudioStore } from "../store/useStudioStore";
import { useUpdateProject } from "@/features/dashboard/hooks/useProjects";

const STORAGE_PREFIX = "lenga_description_";

export function useDescriptionPersistence(projectId: string | null) {
  const { metadata, setDescription } = useStudioStore();
  const updateProject = useUpdateProject();
  const saveTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const lastSavedRef = useRef<string>("");
  const loadedProjectIdRef = useRef<string | null>(null);

  // Load description from localStorage on mount or when projectId changes
  useEffect(() => {
    // Reset ref if projectId becomes null
    if (!projectId) {
      loadedProjectIdRef.current = null;
      return;
    }
    
    if (typeof window === "undefined") return;
    
    // Only load if this is a new projectId (not already loaded)
    if (loadedProjectIdRef.current === projectId) return;

    const storageKey = `${STORAGE_PREFIX}${projectId}`;
    const stored = localStorage.getItem(storageKey);

    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        // Get current description from store to compare
        const currentDescription = useStudioStore.getState().metadata.description;
        if (parsed.description && parsed.description !== currentDescription) {
          setDescription(parsed.description);
        }
      } catch (error) {
        console.error("Failed to load description from localStorage:", error);
        localStorage.removeItem(storageKey);
      }
    }
    
    // Mark this projectId as loaded
    loadedProjectIdRef.current = projectId;
  }, [projectId, setDescription]);

  // Save description to localStorage whenever it changes
  useEffect(() => {
    if (!projectId || typeof window === "undefined") return;

    const storageKey = `${STORAGE_PREFIX}${projectId}`;

    if (metadata.description) {
      try {
        localStorage.setItem(storageKey, JSON.stringify({ description: metadata.description }));
      } catch (error) {
        console.warn("Failed to save description to localStorage:", error);
      }
    } else {
      localStorage.removeItem(storageKey);
    }
  }, [projectId, metadata.description]);

  // Persist description to database incrementally
  useEffect(() => {
    if (!projectId || !metadata.description) return;

    // Skip if description hasn't changed
    if (metadata.description === lastSavedRef.current) return;

    // Clear any pending saves
    if (saveTimeoutRef.current) {
      clearTimeout(saveTimeoutRef.current);
    }

    // Debounce saves by 500ms
    saveTimeoutRef.current = setTimeout(() => {
      // Check if mutation is already in progress
      if (updateProject.isPending) return;
      
      updateProject.mutate(
        {
          id: projectId,
          data: { description: metadata.description },
          silent: true,
        },
        {
          onSuccess: () => {
            // Set lastSavedRef AFTER success to prevent detecting the same change again
            lastSavedRef.current = metadata.description || "";
          },
        }
      );
    }, 500);

    return () => {
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current);
      }
    };
  }, [projectId, metadata.description, updateProject]);
}
