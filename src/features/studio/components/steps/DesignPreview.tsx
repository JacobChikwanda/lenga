"use client";

import { useState } from "react";
import { ZoomIn, ZoomOut, Maximize2 } from "lucide-react";
import { useStudioStore } from "../../store/useStudioStore";

interface DesignPreviewProps {
  projectId: string;
  onComplete: () => void;
  onNext: () => void;
  onPrevious: () => void;
}

export const DesignPreview = ({
  projectId,
  onComplete,
  onNext,
  onPrevious,
}: DesignPreviewProps) => {
  const { metadata } = useStudioStore();
  const [zoom, setZoom] = useState(100);

  const handleContinue = () => {
    onComplete();
    onNext();
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-text mb-2">Design Preview</h2>
        <p className="text-text/60">
          View your final composite design with zoom and pan controls.
        </p>
      </div>

      <div className="bg-white/70 backdrop-blur-md rounded-2xl p-6 space-y-4">
        {/* Controls */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setZoom(Math.max(25, zoom - 25))}
              className="p-2 rounded-lg bg-white hover:bg-gray-50 transition-colors"
            >
              <ZoomOut className="w-5 h-5 text-text" />
            </button>
            <span className="text-sm font-medium text-text w-16 text-center">
              {zoom}%
            </span>
            <button
              onClick={() => setZoom(Math.min(200, zoom + 25))}
              className="p-2 rounded-lg bg-white hover:bg-gray-50 transition-colors"
            >
              <ZoomIn className="w-5 h-5 text-text" />
            </button>
          </div>
          <button className="p-2 rounded-lg bg-white hover:bg-gray-50 transition-colors">
            <Maximize2 className="w-5 h-5 text-text" />
          </button>
        </div>

        {/* Preview Area */}
        <div className="border-2 border-gray-200 rounded-xl overflow-hidden bg-gray-50 min-h-[500px] flex items-center justify-center">
          {metadata.dimensions ? (
            <div
              className="bg-white shadow-lg"
              style={{
                width: `${(metadata.dimensions.w / metadata.dimensions.w) * (zoom / 100) * 400}px`,
                height: `${(metadata.dimensions.h / metadata.dimensions.w) * (zoom / 100) * 400}px`,
                maxWidth: '100%',
                maxHeight: '100%',
                aspectRatio: `${metadata.dimensions.w} / ${metadata.dimensions.h}`,
              }}
            >
              <div className="w-full h-full flex items-center justify-center text-text/40">
                <p>Final design preview coming soon...</p>
              </div>
            </div>
          ) : (
            <p className="text-text/60">Complete project setup to preview design</p>
          )}
        </div>
      </div>

      <div className="flex justify-between pt-4">
        <button
          onClick={onPrevious}
          className="px-6 py-2 rounded-xl border-2 border-gray-200 text-text font-medium hover:bg-gray-50 transition-colors"
        >
          Previous
        </button>
        <button
          onClick={handleContinue}
          className="px-6 py-2 rounded-xl bg-primary text-white font-semibold hover:bg-primary/90 transition-colors shadow-lg"
        >
          Continue
        </button>
      </div>
    </div>
  );
};
