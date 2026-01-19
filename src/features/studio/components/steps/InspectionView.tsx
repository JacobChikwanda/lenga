"use client";

import { useState, useEffect } from "react";
import { toast } from "sonner";
import { useStudioStore } from "../../store/useStudioStore";
import { useAssetProcessing } from "../../hooks/useAssetProcessing";
import { ThinkingStream } from "../ThinkingStream";
import { ASSET_ROLES } from "../../lib/assetRoles";
import { Play, Check, Loader2, RotateCcw, X, ZoomIn } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface InspectionViewProps {
  projectId: string;
  onComplete: () => void;
  onNext: () => void;
  onPrevious: () => void;
}

export const InspectionView = ({
  projectId,
  onComplete,
  onNext,
  onPrevious,
}: InspectionViewProps) => {
  const { metadata } = useStudioStore();
  const {
    processAsset,
    reprocessAsset,
    loadProcessedAssets,
    processedAssets,
    processingAssets,
    aiThoughts,
    isProcessing,
  } = useAssetProcessing();

  const [previewImage, setPreviewImage] = useState<{ src: string; label: string } | null>(null);

  // Filter assets that have subject or extract_pixel_direct role
  // Also exclude processed assets - they should only appear as outputs
  const qualifyingAssets = metadata.assets.filter(
    (asset) => 
      (asset.intent === "subject" || asset.intent === "extract_pixel_direct") &&
      asset.assetType !== "PROCESSED_NO_BG"
  );

  // Load existing processed assets on mount and when assets change
  useEffect(() => {
    if (!projectId) return;
    
    const assetFilePaths = qualifyingAssets
      .map((a) => a.filePath)
      .filter((path): path is string => !!path);
    
    // Always try to load, even if no qualifying assets yet (they might load later)
    // This ensures processed assets are loaded on page refresh
    console.log(`InspectionView: Loading processed assets for ${assetFilePaths.length} assets`, assetFilePaths);
    console.log(`InspectionView: Qualifying assets:`, qualifyingAssets.map(a => ({ label: a.label, filePath: a.filePath, intent: a.intent })));
    
    // Load immediately - always call with empty array first to load all, then with specific paths
    loadProcessedAssets(projectId, []); // Load all processed assets first
    
    // If we have specific filePaths, also load with those for better matching
    if (assetFilePaths.length > 0) {
      // Small delay to ensure the first call completes
      setTimeout(() => {
        loadProcessedAssets(projectId, assetFilePaths);
      }, 100);
    }
    
    // Retry loading after delays to ensure data is loaded from database
    const retryTimers: NodeJS.Timeout[] = [
      setTimeout(() => {
        console.log(`InspectionView: Retry 1 - Loading processed assets`);
        loadProcessedAssets(projectId, assetFilePaths.length > 0 ? assetFilePaths : []);
      }, 500),
      setTimeout(() => {
        console.log(`InspectionView: Retry 2 - Loading processed assets`);
        loadProcessedAssets(projectId, assetFilePaths.length > 0 ? assetFilePaths : []);
      }, 1500),
      setTimeout(() => {
        console.log(`InspectionView: Retry 3 - Loading processed assets`);
        loadProcessedAssets(projectId, assetFilePaths.length > 0 ? assetFilePaths : []);
      }, 3000),
    ];
    
    // Set up periodic auto-load to keep state fresh
    const intervalId = setInterval(() => {
      console.log(`InspectionView: Periodic refresh - Loading processed assets`);
      loadProcessedAssets(projectId, assetFilePaths.length > 0 ? assetFilePaths : []);
    }, 5000); // Auto-load every 5 seconds
    
    // Reload when tab becomes visible
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        console.log("InspectionView: Tab visible, reloading processed assets...");
        loadProcessedAssets(projectId, assetFilePaths.length > 0 ? assetFilePaths : []);
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      retryTimers.forEach(timer => clearTimeout(timer));
      clearInterval(intervalId);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [projectId, metadata.assets.length, qualifyingAssets.map(a => a.filePath || '').join(','), loadProcessedAssets]);

  const handleProcessAll = async () => {
    try {
      const response = await fetch(`/api/projects/${projectId}`);
      const result = await response.json();
      
      if (!result.success || !result.project?.assets) {
        toast.error("Failed to load project assets. Please save the project first.");
        return;
      }

      for (const asset of qualifyingAssets) {
        if (!asset.filePath) continue;
        
        if (processedAssets.has(asset.filePath) || isProcessing(asset.filePath)) {
          continue;
        }
        
        const dbAsset = result.project.assets.find((a: any) => 
          a.filePath === asset.filePath && a.assetType === "ORIGINAL"
        );
        
        if (dbAsset) {
          await processAsset(dbAsset.id, projectId, asset.filePath);
        } else {
          toast.error(`Asset "${asset.label}" not found in database. Please ensure assets are saved in Step 2.`);
          continue;
        }
        
        await new Promise((resolve) => setTimeout(resolve, 500));
      }
    } catch (error) {
      console.error("Failed to process all assets:", error);
      toast.error("Failed to process assets. Please try again.");
    }
  };

  const handleProcessAsset = async (asset: typeof qualifyingAssets[0]) => {
    if (!asset.filePath) {
      toast.error("Asset file path is missing");
      return;
    }

    try {
      const response = await fetch(`/api/projects/${projectId}`);
      const result = await response.json();
      
      if (result.success && result.project?.assets) {
        const dbAsset = result.project.assets.find((a: any) => 
          a.filePath === asset.filePath && a.assetType === "ORIGINAL"
        );
        
        if (dbAsset) {
          await processAsset(dbAsset.id, projectId, asset.filePath);
        } else {
          toast.error(`Asset "${asset.label}" not found in database. Please ensure assets are saved in Step 2.`);
        }
      } else {
        toast.error("Failed to load project. Please try again.");
      }
    } catch (error) {
      console.error("Failed to find asset:", error);
      toast.error("Failed to process asset. Please try again.");
    }
  };

  const handleRedoAsset = async (asset: typeof qualifyingAssets[0]) => {
    if (!asset.filePath) {
      toast.error("Asset file path is missing");
      return;
    }

    try {
      const response = await fetch(`/api/projects/${projectId}`);
      const result = await response.json();
      
      if (result.success && result.project?.assets) {
        const dbAsset = result.project.assets.find((a: any) => 
          a.filePath === asset.filePath && a.assetType === "ORIGINAL"
        );
        
        if (dbAsset) {
          await reprocessAsset(dbAsset.id, projectId, asset.filePath);
        } else {
          toast.error(`Asset "${asset.label}" not found in database.`);
        }
      }
    } catch (error) {
      console.error("Failed to reprocess asset:", error);
      toast.error("Failed to reprocess asset. Please try again.");
    }
  };

  const handleContinue = () => {
    onComplete();
    onNext();
  };

  return (
    <div className="w-full space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-text mb-3">Inspection View</h2>
          <p className="text-base text-text/70">
            Review and process your assets. Compare originals with background-removed versions.
          </p>
        </div>
        {qualifyingAssets.length > 0 && (
          <button
            onClick={handleProcessAll}
            disabled={qualifyingAssets.every((a) => 
              a.filePath && (processedAssets.has(a.filePath) || isProcessing(a.filePath))
            )}
            className="flex items-center gap-3 px-6 py-3 rounded-xl bg-primary text-white font-semibold hover:bg-primary/90 transition-all shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Play className="w-5 h-5" />
            <span>Process All ({qualifyingAssets.length})</span>
          </button>
        )}
      </div>

      {qualifyingAssets.length === 0 ? (
        <div className="bg-white/80 backdrop-blur-md rounded-2xl p-16 text-center border border-gray-200">
          <p className="text-lg text-text/60">
            No assets to inspect. Please upload assets with "Main Thing" or "Use Image (Extract)" roles in Step 2.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
          {qualifyingAssets.map((asset) => {
            if (!asset.filePath) return null;

            const roleConfig = ASSET_ROLES[asset.intent!];
            // Try to get processed asset - check both original and normalized paths
            const normalizePath = (path: string) => path.startsWith('/') ? path.substring(1) : path;
            const processed = processedAssets.get(asset.filePath) || 
                            processedAssets.get(normalizePath(asset.filePath)) ||
                            processedAssets.get('/' + normalizePath(asset.filePath));
            const processing = isProcessing(asset.filePath);
            const thoughts = aiThoughts.get(asset.filePath) || [];
            
            // Debug logging
            console.log(`InspectionView: Rendering asset ${asset.label}:`, {
              filePath: asset.filePath,
              normalizedPath: normalizePath(asset.filePath),
              hasProcessed: !!processed,
              processedFilePath: processed?.filePath,
              processedAssetsKeys: Array.from(processedAssets.keys()),
            });
            
            // Debug logging
            if (processed) {
              console.log(`InspectionView: Found processed asset for ${asset.label}:`, {
                filePath: processed.filePath,
                id: processed.id,
                width: processed.width,
                height: processed.height,
              });
            } else {
              console.log(`InspectionView: No processed asset found for ${asset.label} (filePath: ${asset.filePath})`);
              console.log(`InspectionView: Available processed assets:`, Array.from(processedAssets.keys()));
            }

            return (
              <div
                key={asset.id}
                className="bg-white/90 backdrop-blur-md rounded-3xl p-8 space-y-8 border-2 border-gray-200 shadow-lg hover:shadow-xl transition-all"
              >
                {/* Card Header */}
                <div className="flex items-center justify-between pb-4 border-b border-gray-200">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center text-2xl">
                      {roleConfig.emoji}
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-text">{asset.label}</h3>
                      <p className="text-sm text-text/50">{roleConfig.label}</p>
                    </div>
                  </div>
                  {processed && !processing && (
                    <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-green-100 text-green-700">
                      <Check className="w-4 h-4" />
                      <span className="text-sm font-medium">Complete</span>
                    </div>
                  )}
                  {processing && (
                    <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/10 text-primary">
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span className="text-sm font-medium">Processing</span>
                    </div>
                  )}
                </div>

                {/* Main Content - Always show side-by-side layout */}
                <div className="grid grid-cols-2 gap-6">
                  {/* Original Image */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <h4 className="text-sm font-semibold text-text/80 uppercase tracking-wide">Original</h4>
                    </div>
                    <div className="relative rounded-2xl overflow-hidden bg-gradient-to-br from-gray-50 to-gray-100 border-2 border-gray-200 aspect-square">
                      <img
                        src={
                          asset.filePath ||
                          (asset.file ? URL.createObjectURL(asset.file) : "")
                        }
                        alt={asset.label}
                        className="w-full h-full object-contain p-2"
                      />
                      <div
                        className={`absolute top-3 right-3 px-3 py-1.5 rounded-lg text-xs font-semibold text-white shadow-lg ${roleConfig.badgeColor}`}
                      >
                        {roleConfig.label}
                      </div>
                    </div>
                  </div>

                  {/* Processed Image */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <h4 className="text-sm font-semibold text-text/80 uppercase tracking-wide">Processed</h4>
                    </div>
                    <div className="relative rounded-2xl overflow-hidden bg-gradient-to-br from-gray-50 to-gray-100 border-2 border-gray-200 aspect-square">
                      {processed && processed.filePath ? (
                        <div 
                          className="w-full h-full relative group cursor-pointer"
                          onClick={() => setPreviewImage({ src: processed.filePath, label: `${asset.label} - Processed` })}
                        >
                          <img
                            key={processed.filePath}
                            src={processed.filePath}
                            alt={`${asset.label} - Processed`}
                            className="w-full h-full object-contain p-2"
                            onError={(e) => {
                              console.error(`Failed to load processed image: ${processed.filePath}`, e);
                              e.currentTarget.style.display = 'none';
                            }}
                            onLoad={() => {
                              console.log(`Successfully loaded processed image: ${processed.filePath}`);
                            }}
                          />
                          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/5 transition-colors flex items-center justify-center">
                            <div className="opacity-0 group-hover:opacity-100 transition-opacity bg-white/90 backdrop-blur-sm rounded-full p-3 shadow-lg">
                              <ZoomIn className="w-6 h-6 text-primary" />
                            </div>
                          </div>
                        </div>
                      ) : processing ? (
                        <div className="w-full h-full flex flex-col items-center justify-center gap-4 p-8">
                          <Loader2 className="w-12 h-12 text-primary animate-spin" />
                          <div className="text-center">
                            <p className="text-base font-semibold text-text">Processing...</p>
                            <p className="text-sm text-text/50 mt-1">Removing background</p>
                          </div>
                        </div>
                      ) : (
                        <button
                          onClick={() => handleProcessAsset(asset)}
                          disabled={processing}
                          className="w-full h-full flex flex-col items-center justify-center gap-4 p-8 hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
                            <Play className="w-8 h-8 text-primary" />
                          </div>
                          <div className="text-center">
                            <p className="text-base font-semibold text-text">Start Processing</p>
                            <p className="text-sm text-text/50 mt-1">Click to begin</p>
                          </div>
                        </button>
                      )}
                    </div>
                    {processed && (
                      <button
                        onClick={() => handleRedoAsset(asset)}
                        disabled={processing}
                        className="w-full flex items-center justify-center gap-2 px-4 py-3 text-sm font-medium bg-white hover:bg-gray-50 border-2 border-gray-200 rounded-xl text-text/70 hover:text-primary transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        <RotateCcw className="w-4 h-4" />
                        <span>Reprocess</span>
                      </button>
                    )}
                  </div>
                </div>

                {/* Thinking Stream - Always visible, expanded when processing */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="text-sm font-semibold text-text/80 uppercase tracking-wide">AI Thinking Process</h4>
                    {processing && (
                      <span className="text-xs text-primary font-medium">Active</span>
                    )}
                  </div>
                  <div className={`transition-all ${processing ? 'h-80' : 'h-48'}`}>
                    <ThinkingStream
                      thoughts={thoughts}
                      isProcessing={processing}
                      expanded={processing}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Image Preview Modal */}
      <AnimatePresence>
        {previewImage && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center p-6"
            onClick={() => setPreviewImage(null)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="relative max-w-6xl max-h-[95vh] bg-white rounded-3xl overflow-hidden shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="absolute top-6 right-6 z-10">
                <button
                  onClick={() => setPreviewImage(null)}
                  className="p-3 bg-black/50 hover:bg-black/70 rounded-full text-white transition-colors backdrop-blur-sm"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>
              <div className="p-6 border-b border-gray-200 bg-white">
                <h3 className="text-xl font-bold text-text">{previewImage.label}</h3>
              </div>
              <div className="p-12 flex items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100 max-h-[calc(95vh-100px)] overflow-auto">
                <img
                  src={previewImage.src}
                  alt={previewImage.label}
                  className="max-w-full max-h-full object-contain rounded-lg shadow-2xl"
                />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Navigation */}
      <div className="flex justify-between pt-6 border-t border-gray-200">
        <button
          onClick={onPrevious}
          className="px-8 py-3 rounded-xl border-2 border-gray-300 text-text font-semibold hover:bg-gray-50 hover:border-gray-400 transition-all"
        >
          Previous
        </button>
        <button
          onClick={handleContinue}
          className="px-8 py-3 rounded-xl bg-primary text-white font-semibold hover:bg-primary/90 transition-all shadow-lg"
        >
          Continue
        </button>
      </div>
    </div>
  );
};
