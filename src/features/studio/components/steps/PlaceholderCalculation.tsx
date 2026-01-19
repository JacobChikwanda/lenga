"use client";

import { useState, useEffect } from "react";
import { useStudioStore } from "../../store/useStudioStore";
import { usePlaceholderGeneration } from "../../hooks/usePlaceholderGeneration";
import { ThinkingStream } from "../ThinkingStream";
import { Play, Loader2 } from "lucide-react";

interface PlaceholderCalculationProps {
  projectId: string;
  onComplete: () => void;
  onNext: () => void;
  onPrevious: () => void;
}

interface Placeholder {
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

export const PlaceholderCalculation = ({
  projectId,
  onComplete,
  onNext,
  onPrevious,
}: PlaceholderCalculationProps) => {
  const { metadata } = useStudioStore();
  const {
    generatePlaceholders,
    loadPlaceholders,
    placeholders,
    blueprintPath,
    isLoading,
    error,
    thinking,
  } = usePlaceholderGeneration();

  const [canvasSize, setCanvasSize] = useState({ width: 800, height: 600 });
  const [scale, setScale] = useState(1);
  const [imageDisplaySize, setImageDisplaySize] = useState({ width: 0, height: 0, offsetX: 0, offsetY: 0 });
  const [blueprintKey, setBlueprintKey] = useState(0); // Force image refresh

  // Auto-load placeholders on mount and periodically
  useEffect(() => {
    if (!projectId) return;
    
    // Load immediately on mount
    console.log(`PlaceholderCalculation: Loading placeholders for project ${projectId}`);
    loadPlaceholders(projectId).catch((error) => {
      console.error("Failed to load placeholders on mount:", error);
    });
    
    // Set up periodic auto-load to keep state fresh
    const intervalId = setInterval(() => {
      console.log(`PlaceholderCalculation: Periodic refresh - loading placeholders`);
      loadPlaceholders(projectId).catch((error) => {
        console.error("Failed to load placeholders on interval:", error);
      });
    }, 3000); // Auto-load every 3 seconds
    
    // Reload when tab becomes visible
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        console.log("PlaceholderCalculation: Tab visible, reloading placeholders...");
        loadPlaceholders(projectId).catch((error) => {
          console.error("Failed to load placeholders on visibility change:", error);
        });
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);
    
    return () => {
      clearInterval(intervalId);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [projectId, loadPlaceholders]);

  // Calculate canvas size and scale based on dimensions
  useEffect(() => {
    if (metadata.dimensions) {
      const { w, h } = metadata.dimensions;
      const maxWidth = 800;
      const maxHeight = 600;
      
      const aspectRatio = w / h;
      let displayWidth = maxWidth;
      let displayHeight = maxWidth / aspectRatio;
      
      if (displayHeight > maxHeight) {
        displayHeight = maxHeight;
        displayWidth = maxHeight * aspectRatio;
      }
      
      setCanvasSize({ width: displayWidth, height: displayHeight });
      // Scale factor to convert from actual dimensions to display size
      const calculatedScale = Math.min(displayWidth / w, displayHeight / h);
      setScale(calculatedScale);
      
      // Calculate actual image display size and offset (for object-contain)
      const containerAspectRatio = displayWidth / displayHeight;
      const imageAspectRatio = w / h;
      
      let actualWidth = displayWidth;
      let actualHeight = displayHeight;
      let offsetX = 0;
      let offsetY = 0;
      
      if (imageAspectRatio > containerAspectRatio) {
        // Image is wider - height fits, width is constrained
        actualHeight = displayHeight;
        actualWidth = displayHeight * imageAspectRatio;
        offsetX = (displayWidth - actualWidth) / 2;
      } else {
        // Image is taller - width fits, height is constrained
        actualWidth = displayWidth;
        actualHeight = displayWidth / imageAspectRatio;
        offsetY = (displayHeight - actualHeight) / 2;
      }
      
      setImageDisplaySize({ width: actualWidth, height: actualHeight, offsetX, offsetY });
    }
  }, [metadata.dimensions]);

  const handleGenerate = async () => {
    try {
      await generatePlaceholders(projectId);
      // Multiple reloads to ensure data persistence
      setTimeout(() => {
        console.log("PlaceholderCalculation: Reloading placeholders after generation (500ms)");
        loadPlaceholders(projectId).catch((error) => {
          console.error("Failed to reload placeholders:", error);
        });
      }, 500);
      setTimeout(() => {
        console.log("PlaceholderCalculation: Reloading placeholders after generation (1500ms)");
        loadPlaceholders(projectId).catch((error) => {
          console.error("Failed to reload placeholders:", error);
        });
      }, 1500);
      setTimeout(() => {
        console.log("PlaceholderCalculation: Reloading placeholders after generation (3000ms)");
        loadPlaceholders(projectId).catch((error) => {
          console.error("Failed to reload placeholders:", error);
        });
      }, 3000);
    } catch (error) {
      console.error("Failed to generate placeholders:", error);
    }
  };

  const handleContinue = () => {
    onComplete();
    onNext();
  };

  const handleChangeDesign = async () => {
    try {
      // Force blueprint refresh by updating key
      setBlueprintKey(prev => prev + 1);
      await generatePlaceholders(projectId);
      // Multiple reloads to ensure data persistence
      setTimeout(() => {
        loadPlaceholders(projectId).catch((error) => {
          console.error("Failed to reload placeholders:", error);
        });
      }, 500);
      setTimeout(() => {
        loadPlaceholders(projectId).catch((error) => {
          console.error("Failed to reload placeholders:", error);
        });
      }, 1500);
      setTimeout(() => {
        loadPlaceholders(projectId).catch((error) => {
          console.error("Failed to reload placeholders:", error);
        });
        // Update blueprint key after reload to force image refresh
        setBlueprintKey(prev => prev + 1);
      }, 3000);
    } catch (error) {
      console.error("Failed to regenerate design:", error);
    }
  };

  return (
    <div className="w-full space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-text mb-3">
            Placeholder Calculation
          </h2>
          <p className="text-base text-text/70">
            Generate and visualize placeholder positions for your design layout.
          </p>
        </div>
        {metadata.dimensions && (
          <div className="flex items-center gap-3">
            {blueprintPath && placeholders.length > 0 && (
              <button
                onClick={handleChangeDesign}
                disabled={isLoading}
                className="flex items-center gap-3 px-6 py-3 rounded-xl border-2 border-primary text-primary font-semibold hover:bg-primary/10 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    <span>Regenerating...</span>
                  </>
                ) : (
                  <>
                    <Play className="w-5 h-5" />
                    <span>Change Design</span>
                  </>
                )}
              </button>
            )}
            <button
              onClick={handleGenerate}
              disabled={isLoading}
              className="flex items-center gap-3 px-6 py-3 rounded-xl bg-primary text-white font-semibold hover:bg-primary/90 transition-all shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>Generating...</span>
                </>
              ) : (
                <>
                  <Play className="w-5 h-5" />
                  <span>{blueprintPath ? "Regenerate" : "Generate Placeholders"}</span>
                </>
              )}
            </button>
          </div>
        )}
      </div>

      {!metadata.dimensions ? (
        <div className="bg-white/80 backdrop-blur-md rounded-2xl p-16 text-center border border-gray-200">
          <p className="text-lg text-text/60">
            Please complete Project Setup to calculate placeholders.
          </p>
        </div>
      ) : (
        <div className="space-y-8">
          {/* Canvas Visualization */}
          <div className="space-y-4">
            <div className="bg-white/90 backdrop-blur-md rounded-3xl p-6 border-2 border-gray-200 shadow-lg">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold text-text">Design Blueprint</h3>
                <div className="text-sm text-text/60">
                  {metadata.dimensions.w} × {metadata.dimensions.h} {metadata.dimensions.unit}
                </div>
              </div>
              
              <div className="relative bg-gradient-to-br from-gray-50 to-gray-100 rounded-2xl border-2 border-gray-200 overflow-hidden" style={{ width: canvasSize.width, height: canvasSize.height }}>
                {/* Blueprint Image */}
                {blueprintPath ? (
                  <img
                    src={`${blueprintPath}?v=${blueprintKey}`}
                    alt="Design Blueprint"
                    className="absolute object-contain block"
                    key={`${blueprintPath}-${blueprintKey}`}
                    style={{ 
                      width: imageDisplaySize.width || canvasSize.width, 
                      height: imageDisplaySize.height || canvasSize.height,
                      left: imageDisplaySize.offsetX,
                      top: imageDisplaySize.offsetY,
                    }}
                    onLoad={(e) => {
                      // Recalculate image display size on load
                      if (metadata.dimensions) {
                        const img = e.currentTarget;
                        const { w, h } = metadata.dimensions;
                        const containerAspectRatio = canvasSize.width / canvasSize.height;
                        const imageAspectRatio = w / h;
                        
                        let actualWidth = canvasSize.width;
                        let actualHeight = canvasSize.height;
                        let offsetX = 0;
                        let offsetY = 0;
                        
                        if (imageAspectRatio > containerAspectRatio) {
                          actualHeight = canvasSize.height;
                          actualWidth = canvasSize.height * imageAspectRatio;
                          offsetX = (canvasSize.width - actualWidth) / 2;
                        } else {
                          actualWidth = canvasSize.width;
                          actualHeight = canvasSize.width / imageAspectRatio;
                          offsetY = (canvasSize.height - actualHeight) / 2;
                        }
                        
                        setImageDisplaySize({ width: actualWidth, height: actualHeight, offsetX, offsetY });
                        // Recalculate scale based on actual displayed image size
                        setScale(Math.min(actualWidth / w, actualHeight / h));
                      }
                    }}
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100">
                    {isLoading ? (
                      <div className="text-center">
                        <Loader2 className="w-8 h-8 animate-spin text-gray-400 mx-auto mb-2" />
                        <p className="text-sm text-text/60">Generating blueprint...</p>
                      </div>
                    ) : (
                      <p className="text-sm text-text/60">
                        {error || "Click 'Generate Placeholders' to create layout"}
                      </p>
                    )}
                  </div>
                )}
                
                {/* Subtle Placeholder Indicators */}
                {blueprintPath && placeholders.map((placeholder, index) => {
                  // Scale coordinates from actual canvas to display size, accounting for image offset
                  let x = (placeholder.x * scale) + imageDisplaySize.offsetX;
                  let y = (placeholder.y * scale) + imageDisplaySize.offsetY;
                  let width = placeholder.targetWidth * scale;
                  let height = placeholder.targetHeight * scale;
                  
                  // STRICT: Clamp to container bounds (0 to canvasSize) - nothing outside
                  const containerMinX = 0;
                  const containerMinY = 0;
                  const containerMaxX = canvasSize.width;
                  const containerMaxY = canvasSize.height;
                  
                  // Clamp position to container
                  x = Math.max(containerMinX, Math.min(x, containerMaxX));
                  y = Math.max(containerMinY, Math.min(y, containerMaxY));
                  
                  // Clamp size to fit within container
                  if (x + width > containerMaxX) {
                    width = containerMaxX - x;
                  }
                  if (y + height > containerMaxY) {
                    height = containerMaxY - y;
                  }
                  
                  // Final validation - ensure everything is within bounds
                  x = Math.max(0, Math.min(x, canvasSize.width - 1));
                  y = Math.max(0, Math.min(y, canvasSize.height - 1));
                  width = Math.max(0, Math.min(width, canvasSize.width - x));
                  height = Math.max(0, Math.min(height, canvasSize.height - y));
                  
                  // Only render if dimensions are valid and within container
                  if (width <= 0 || height <= 0 || x < 0 || y < 0 || x + width > canvasSize.width || y + height > canvasSize.height) {
                    return null;
                  }
                  
                  return (
                    <div
                      key={placeholder.id}
                      className="absolute pointer-events-none"
                      style={{
                        left: `${x}px`,
                        top: `${y}px`,
                        width: `${width}px`,
                        height: `${height}px`,
                        zIndex: 10 + placeholder.zIndex,
                        // Ensure no overflow
                        maxWidth: `${canvasSize.width - x}px`,
                        maxHeight: `${canvasSize.height - y}px`,
                        overflow: 'hidden',
                      }}
                    >
                      {/* Simple corner indicators only */}
                      <div className="absolute inset-0">
                        {/* Top-left corner */}
                        <div 
                          className="absolute top-0 left-0 w-4 h-4 border-t-2 border-l-2 border-primary/60"
                          style={{ borderTopWidth: '2px', borderLeftWidth: '2px' }}
                        />
                        {/* Top-right corner */}
                        <div 
                          className="absolute top-0 right-0 w-4 h-4 border-t-2 border-r-2 border-primary/60"
                          style={{ borderTopWidth: '2px', borderRightWidth: '2px' }}
                        />
                        {/* Bottom-left corner */}
                        <div 
                          className="absolute bottom-0 left-0 w-4 h-4 border-b-2 border-l-2 border-primary/60"
                          style={{ borderBottomWidth: '2px', borderLeftWidth: '2px' }}
                        />
                        {/* Bottom-right corner */}
                        <div 
                          className="absolute bottom-0 right-0 w-4 h-4 border-b-2 border-r-2 border-primary/60"
                          style={{ borderBottomWidth: '2px', borderRightWidth: '2px' }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Thinking Stream */}
            {(isLoading || thinking.length > 0) && (
              <div className="bg-white/90 backdrop-blur-md rounded-3xl p-6 border-2 border-gray-200 shadow-lg">
                <h3 className="text-lg font-bold text-text mb-4">AI Thinking Process</h3>
                <div className="h-64">
                  <ThinkingStream
                    thoughts={thinking}
                    isProcessing={isLoading}
                    expanded={true}
                  />
                </div>
              </div>
            )}

          </div>
        </div>
      )}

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
          disabled={placeholders.length === 0}
          className="px-8 py-3 rounded-xl bg-primary text-white font-semibold hover:bg-primary/90 transition-all shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Continue
        </button>
      </div>
    </div>
  );
};
