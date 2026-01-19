"use client";

import { useState, useCallback, useEffect } from "react";
import { toast } from "sonner";
import { useStudioStore } from "../store/useStudioStore";

export interface Placeholder {
  id: string;
  assetId: string;
  x: number;
  y: number;
  targetWidth: number;
  targetHeight: number;
  zIndex: number;
  label?: string;
  purpose?: string;
}

interface UsePlaceholderGenerationReturn {
  generatePlaceholders: (projectId: string) => Promise<void>;
  loadPlaceholders: (projectId: string) => Promise<void>;
  placeholders: Placeholder[];
  blueprintPath: string | null;
  isLoading: boolean;
  error: string | null;
  thinking: string[];
}

export function usePlaceholderGeneration(): UsePlaceholderGenerationReturn {
  const [placeholders, setPlaceholders] = useState<Placeholder[]>([]);
  const [blueprintPath, setBlueprintPath] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [thinking, setThinking] = useState<string[]>([]);

  const loadPlaceholders = useCallback(async (projectId: string) => {
    try {
      console.log(`Loading placeholders for project ${projectId}...`);
      const response = await fetch(`/api/projects/${projectId}/placeholders`);
      const result = await response.json();

      if (result.success) {
        // Always update placeholders - if empty array, that's valid state
        if (Array.isArray(result.placeholders)) {
          setPlaceholders(result.placeholders);
          console.log(`✓ Loaded ${result.placeholders.length} placeholders for project ${projectId}`, result.placeholders);
        } else {
          console.warn(`Placeholders is not an array:`, result.placeholders);
          setPlaceholders([]);
        }
        if (result.blueprintPath) {
          setBlueprintPath(result.blueprintPath);
          console.log(`✓ Loaded blueprint path: ${result.blueprintPath}`);
        } else {
          console.warn(`No blueprint path in response`);
          setBlueprintPath(null);
        }
      } else {
        console.error("Failed to load placeholders:", result.error);
        setPlaceholders([]);
      }
    } catch (error) {
      console.error("Failed to load placeholders:", error);
      setPlaceholders([]);
    }
  }, []);

  const generatePlaceholders = useCallback(async (projectId: string) => {
    setIsLoading(true);
    setError(null);
    setThinking([]);

    try {
      // Progressive thinking updates
      setThinking(["Starting placeholder generation..."]);
      await new Promise((resolve) => setTimeout(resolve, 300));

      setThinking([
        "Starting placeholder generation...",
        "Imagining the perfect world for your design... 🌎",
      ]);
      await new Promise((resolve) => setTimeout(resolve, 500));

      setThinking([
        "Starting placeholder generation...",
        "Imagining the perfect world for your design... 🌎",
        "Painting the background and setting the stage... 🎨",
      ]);
      await new Promise((resolve) => setTimeout(resolve, 500));

      // Get dimensions from store as fallback if not in database
      const store = useStudioStore.getState();
      const dimensions = store.metadata.dimensions;
      
      const response = await fetch(`/api/projects/${projectId}/placeholders/generate`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          // Pass dimensions from store as fallback
          width: dimensions?.w,
          height: dimensions?.h,
        }),
      });

      setThinking([
        "Starting placeholder generation...",
        "Imagining the perfect world for your design... 🌎",
        "Painting the background and setting the stage... 🎨",
        "Measuring the exact spot where your subject will land... 🎯",
      ]);
      await new Promise((resolve) => setTimeout(resolve, 500));

      const result = await response.json();

      if (!result.success) {
        throw new Error(result.error || "Failed to generate placeholders");
      }

      setThinking([
        "Starting placeholder generation...",
        "Imagining the perfect world for your design... 🌎",
        "Painting the background and setting the stage... 🎨",
        "Measuring the exact spot where your subject will land... 🎯",
        "Setting up the lights and shadows for a perfect fit! 💡",
      ]);
      await new Promise((resolve) => setTimeout(resolve, 300));

      if (result.thinking && Array.isArray(result.thinking)) {
        setThinking(result.thinking);
      }

      // Always update placeholders, even if empty array
      if (Array.isArray(result.placeholders)) {
        setPlaceholders(result.placeholders);
        console.log(`Generated ${result.placeholders.length} placeholders`);
      }
      if (result.blueprintPath) {
        setBlueprintPath(result.blueprintPath);
      }
      toast.success(`Generated ${result.placeholders?.length || 0} placeholders successfully`);
    } catch (error: any) {
      console.error("Failed to generate placeholders:", error);
      setError(error.message || "Failed to generate placeholders");
      toast.error(error.message || "Failed to generate placeholders");
      
      setThinking([
        "Starting placeholder generation...",
        "Imagining the perfect world for your design... 🌎",
        `Error: ${error.message || "Generation failed"}`,
      ]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  return {
    generatePlaceholders,
    loadPlaceholders,
    placeholders,
    blueprintPath,
    isLoading,
    error,
    thinking,
  };
}
