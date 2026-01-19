"use client";

import { useState, useCallback } from "react";
import { toast } from "sonner";

interface ProcessedAsset {
  id: string;
  filePath: string;
  width: number;
  height: number;
  metadata: any;
}

interface UseAssetProcessingReturn {
  processAsset: (assetId: string, projectId: string, filePath: string) => Promise<void>;
  reprocessAsset: (assetId: string, projectId: string, filePath: string) => Promise<void>;
  loadProcessedAssets: (projectId: string, assetFilePaths: string[]) => Promise<void>;
  processedAssets: Map<string, ProcessedAsset>;
  processingAssets: Set<string>;
  aiThoughts: Map<string, string[]>;
  isProcessing: (filePath: string) => boolean;
}

export function useAssetProcessing(): UseAssetProcessingReturn {
  const [processedAssets, setProcessedAssets] = useState<Map<string, ProcessedAsset>>(new Map());
  const [processingAssets, setProcessingAssets] = useState<Set<string>>(new Set());
  const [aiThoughts, setAiThoughts] = useState<Map<string, string[]>>(new Map());

  const processAsset = useCallback(async (assetId: string, projectId: string, filePath: string) => {
    // Use filePath as the key for state tracking
    const key = filePath;
    
    // Check if already processing
    if (processingAssets.has(key)) {
      return;
    }

    // Add to processing set
    setProcessingAssets((prev) => new Set(prev).add(key));

    // Initialize thoughts for this asset
    setAiThoughts((prev) => {
      const newMap = new Map(prev);
      newMap.set(key, ["Starting image analysis..."]);
      return newMap;
    });

    try {
      // Progressive thought updates
      const updateThoughts = (newThoughts: string[]) => {
        setAiThoughts((prev) => {
          const newMap = new Map(prev);
          newMap.set(key, newThoughts);
          return newMap;
        });
      };

      // Step 1: Starting
      updateThoughts(["Starting image analysis..."]);

      // Small delay for UI update
      await new Promise((resolve) => setTimeout(resolve, 300));

      // Step 2: Reading file
      updateThoughts([
        "Starting image analysis...",
        "Reading image file...",
      ]);

      await new Promise((resolve) => setTimeout(resolve, 300));

      // Step 3: Sending to API
      updateThoughts([
        "Starting image analysis...",
        "Reading image file...",
        "Sending to AI for processing...",
      ]);

      const response = await fetch("/api/assets/process", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ assetId, projectId, filePath, force: false }),
      });

      // Step 4: Processing
      updateThoughts([
        "Starting image analysis...",
        "Reading image file...",
        "Sending to AI for processing...",
        "Analyzing image content with Gemini AI...",
      ]);

      const result = await response.json();

      if (!result.success) {
        throw new Error(result.error || "Failed to process asset");
      }

      // Step 5: Extract AI summary
      const aiSummary = result.processedAsset?.metadata?.ai_summary;
      const finalThoughts = [
        "Starting image analysis...",
        "Reading image file...",
        "Sending to AI for processing...",
        "Analyzing image content with Gemini AI...",
        "Identifying main subject...",
      ];

      if (aiSummary) {
        // Parse and split the summary into multiple thoughts if it's long
        const summaryLines = aiSummary.split(/[.!?]\s+/).filter((line: string) => line.trim().length > 0);
        summaryLines.slice(0, 3).forEach((line: string, idx: number) => {
          finalThoughts.push(`Insight ${idx + 1}: ${line.trim()}`);
        });
      } else {
        finalThoughts.push("Analysis complete");
      }

      finalThoughts.push("✓ Processing complete");

      updateThoughts(finalThoughts);

      // Add processed asset to map using filePath as key
      if (result.processedAsset) {
        setProcessedAssets((prev) => {
          const newMap = new Map(prev);
          newMap.set(key, {
            id: result.processedAsset.id,
            filePath: result.processedAsset.filePath,
            width: result.processedAsset.width,
            height: result.processedAsset.height,
            metadata: result.processedAsset.metadata,
          });
          return newMap;
        });
      }

      toast.success("Asset processed successfully");
    } catch (error: any) {
      console.error("Failed to process asset:", error);
      toast.error(error.message || "Failed to process asset");
      
      // Update thoughts with error
      setAiThoughts((prev) => {
        const newMap = new Map(prev);
        newMap.set(key, [
          "Starting image analysis...",
          "Reading image file...",
          `Error: ${error.message || "Processing failed"}`,
        ]);
        return newMap;
      });
    } finally {
      // Remove from processing set
      setProcessingAssets((prev) => {
        const newSet = new Set(prev);
        newSet.delete(key);
        return newSet;
      });
    }
  }, [processingAssets]);

  const reprocessAsset = useCallback(async (assetId: string, projectId: string, filePath: string) => {
    const key = filePath;
    
    // Check if already processing
    if (processingAssets.has(key)) {
      return;
    }

    // Clear existing processed asset from state
    setProcessedAssets((prev) => {
      const newMap = new Map(prev);
      newMap.delete(key);
      return newMap;
    });

    // Clear thoughts
    setAiThoughts((prev) => {
      const newMap = new Map(prev);
      newMap.delete(key);
      return newMap;
    });

    // Add to processing set
    setProcessingAssets((prev) => new Set(prev).add(key));

    // Initialize thoughts
    setAiThoughts((prev) => {
      const newMap = new Map(prev);
      newMap.set(key, ["Starting reprocessing..."]);
      return newMap;
    });

    try {
      const updateThoughts = (newThoughts: string[]) => {
        setAiThoughts((prev) => {
          const newMap = new Map(prev);
          newMap.set(key, newThoughts);
          return newMap;
        });
      };

      updateThoughts(["Starting reprocessing...", "Clearing previous result..."]);
      await new Promise((resolve) => setTimeout(resolve, 300));

      updateThoughts([
        "Starting reprocessing...",
        "Clearing previous result...",
        "Reading image file...",
      ]);
      await new Promise((resolve) => setTimeout(resolve, 300));

      updateThoughts([
        "Starting reprocessing...",
        "Clearing previous result...",
        "Reading image file...",
        "Sending to AI for processing...",
      ]);

      const response = await fetch("/api/assets/process", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ assetId, projectId, filePath, force: true }),
      });

      updateThoughts([
        "Starting reprocessing...",
        "Clearing previous result...",
        "Reading image file...",
        "Sending to AI for processing...",
        "Analyzing image content with Gemini AI...",
      ]);

      const result = await response.json();

      if (!result.success) {
        throw new Error(result.error || "Failed to reprocess asset");
      }

      const aiSummary = result.processedAsset?.metadata?.ai_summary;
      const finalThoughts = [
        "Starting reprocessing...",
        "Clearing previous result...",
        "Reading image file...",
        "Sending to AI for processing...",
        "Analyzing image content with Gemini AI...",
        "Identifying main subject...",
      ];

      if (aiSummary) {
        const summaryLines = aiSummary.split(/[.!?]\s+/).filter((line: string) => line.trim().length > 0);
        summaryLines.slice(0, 3).forEach((line: string, idx: number) => {
          finalThoughts.push(`Insight ${idx + 1}: ${line.trim()}`);
        });
      } else {
        finalThoughts.push("Analysis complete");
      }

      finalThoughts.push("✓ Reprocessing complete");

      updateThoughts(finalThoughts);

      // Add processed asset to map
      if (result.processedAsset) {
        setProcessedAssets((prev) => {
          const newMap = new Map(prev);
          newMap.set(key, {
            id: result.processedAsset.id,
            filePath: result.processedAsset.filePath,
            width: result.processedAsset.width,
            height: result.processedAsset.height,
            metadata: result.processedAsset.metadata,
          });
          return newMap;
        });
      }

      toast.success("Asset reprocessed successfully");
    } catch (error: any) {
      console.error("Failed to reprocess asset:", error);
      toast.error(error.message || "Failed to reprocess asset");
      
      setAiThoughts((prev) => {
        const newMap = new Map(prev);
        newMap.set(key, [
          "Starting reprocessing...",
          "Clearing previous result...",
          `Error: ${error.message || "Reprocessing failed"}`,
        ]);
        return newMap;
      });
    } finally {
      setProcessingAssets((prev) => {
        const newSet = new Set(prev);
        newSet.delete(key);
        return newSet;
      });
    }
  }, [processingAssets]);

  const loadProcessedAssets = useCallback(async (projectId: string, assetFilePaths: string[]) => {
    try {
      console.log(`loadProcessedAssets: Loading for project ${projectId} with ${assetFilePaths.length} file paths:`, assetFilePaths);
      
      // Fetch all assets for the project
      const response = await fetch(`/api/projects/${projectId}`);
      const result = await response.json();

      if (!result.success || !result.project) {
        console.error("loadProcessedAssets: Failed to fetch project or project not found");
        return;
      }

      const assets = result.project.assets || [];
      console.log(`loadProcessedAssets: Found ${assets.length} total assets in project`);
      console.log(`loadProcessedAssets: Raw assets from API:`, JSON.stringify(assets, null, 2));
      
      const processedMap = new Map<string, ProcessedAsset>();

      // Normalize filePath helper - remove leading slash for consistency
      const normalizePath = (path: string) => path.startsWith('/') ? path.substring(1) : path;
      
      // Create a map of original assets by filePath to find their DB IDs
      // Use normalized paths for matching
      const originalAssetsByPath = new Map<string, { id: string; filePath: string }>();
      assets.forEach((asset: any) => {
        if (asset.assetType === "ORIGINAL" && asset.filePath) {
          const normalized = normalizePath(asset.filePath);
          originalAssetsByPath.set(normalized, { id: asset.id, filePath: asset.filePath });
          // Also store with original path for backward compatibility
          originalAssetsByPath.set(asset.filePath, { id: asset.id, filePath: asset.filePath });
        }
      });
      console.log(`loadProcessedAssets: Found ${originalAssetsByPath.size} original assets (with normalized paths)`);

      // Find processed assets that match our filePaths
      // If assetFilePaths is empty, load ALL processed assets (for page refresh scenario)
      const shouldLoadAll = assetFilePaths.length === 0;
      
      // Normalize requested filePaths for matching
      const normalizedRequestedPaths = new Set(assetFilePaths.map(p => normalizePath(p)));
      // Also keep original paths for matching
      assetFilePaths.forEach(p => normalizedRequestedPaths.add(p));
      
      let processedCount = 0;
      console.log(`loadProcessedAssets: Checking ${assets.length} assets for processed ones...`);
      
      assets.forEach((asset: any) => {
        const isProcessed = asset.assetType === "PROCESSED_NO_BG";
        
        if (isProcessed) {
          const processedMetadata = typeof asset.metadata === 'string' 
            ? JSON.parse(asset.metadata) 
            : asset.metadata || {};
          
          console.log(`loadProcessedAssets: Found PROCESSED_NO_BG asset ${asset.id}`, {
            parentId: asset.parentId,
            label: processedMetadata.label,
            role: processedMetadata.role,
          });
          
          let originalAsset: any = null;
          
          // Strategy 1: Match by parentId (preferred method)
          if (asset.parentId) {
            originalAsset = assets.find((a: any) => a.id === asset.parentId);
            console.log(`loadProcessedAssets: Strategy 1 (parentId): ${originalAsset ? 'Found' : 'Not found'}`);
          }
          
          // Strategy 2: Match by label and role (fallback for assets created before parentId was set)
          if (!originalAsset && processedMetadata.label && processedMetadata.role) {
            originalAsset = assets.find((a: any) => {
              const aMetadata = typeof a.metadata === 'string' ? JSON.parse(a.metadata) : a.metadata || {};
              return a.assetType === "ORIGINAL" && 
                     aMetadata.label === processedMetadata.label && 
                     aMetadata.role === processedMetadata.role;
            });
            console.log(`loadProcessedAssets: Strategy 2 (label+role): ${originalAsset ? 'Found' : 'Not found'}`, {
              lookingFor: { label: processedMetadata.label, role: processedMetadata.role }
            });
          }
          
          // Strategy 3: Match by role only if there's only one original asset with that role
          if (!originalAsset && processedMetadata.role) {
            const originalAssetsWithRole = assets.filter((a: any) => {
              const aMetadata = typeof a.metadata === 'string' ? JSON.parse(a.metadata) : a.metadata || {};
              return a.assetType === "ORIGINAL" && aMetadata.role === processedMetadata.role;
            });
            if (originalAssetsWithRole.length === 1) {
              originalAsset = originalAssetsWithRole[0];
              console.log(`loadProcessedAssets: Strategy 3 (single role match): Found`);
            }
          }
          
          if (originalAsset && originalAsset.filePath) {
            const originalPathNormalized = normalizePath(originalAsset.filePath);
            console.log(`loadProcessedAssets: Matched processed asset to original ${originalAsset.filePath}`);
            
            // Check if this original asset's filePath is in our list, or if we should load all
            const shouldInclude = shouldLoadAll || 
              normalizedRequestedPaths.has(originalAsset.filePath) || 
              normalizedRequestedPaths.has(originalPathNormalized);
            
            if (shouldInclude) {
              console.log(`loadProcessedAssets: ✓ Including processed asset for ${originalAsset.filePath}`);

              // Use original asset's filePath as the key (store both normalized and original for lookup)
              processedMap.set(originalAsset.filePath, {
                id: asset.id,
                filePath: asset.filePath,
                width: asset.width,
                height: asset.height,
                metadata: processedMetadata,
              });
              // Also store with normalized path for matching
              if (originalPathNormalized !== originalAsset.filePath) {
                processedMap.set(originalPathNormalized, {
                  id: asset.id,
                  filePath: asset.filePath,
                  width: asset.width,
                  height: asset.height,
                  metadata: processedMetadata,
                });
              }
              processedCount++;

              // Load thoughts from metadata using filePath as key
              if (processedMetadata.ai_summary) {
                setAiThoughts((prev) => {
                  const newMap = new Map(prev);
                  newMap.set(originalAsset.filePath, [
                    "Image analysis complete",
                    `Detected: ${processedMetadata.ai_summary}`,
                  ]);
                  return newMap;
                });
              }
            } else {
              console.log(`loadProcessedAssets: ✗ Processed asset for ${originalAsset.filePath} not in requested list`);
            }
          } else {
            console.warn(`loadProcessedAssets: ✗ Could not find original asset for processed ${asset.id}`);
          }
        }
      });

      console.log(`loadProcessedAssets: Loaded ${processedCount} processed assets into map. Total in map: ${processedMap.size}`);
      console.log(`loadProcessedAssets: Processed asset file paths:`, Array.from(processedMap.keys()));
      
      // Merge with existing processed assets instead of replacing
      setProcessedAssets((prev) => {
        const merged = new Map(prev);
        // Add all new processed assets to the merged map
        processedMap.forEach((value, key) => {
          merged.set(key, value);
        });
        console.log(`loadProcessedAssets: Merged map size: ${merged.size}, keys:`, Array.from(merged.keys()));
        return merged;
      });
    } catch (error) {
      console.error("loadProcessedAssets: Failed to load processed assets:", error);
    }
  }, []);

  const isProcessing = useCallback(
    (filePath: string) => {
      return processingAssets.has(filePath);
    },
    [processingAssets]
  );

  return {
    processAsset,
    reprocessAsset,
    loadProcessedAssets,
    processedAssets,
    processingAssets,
    aiThoughts,
    isProcessing,
  };
}
