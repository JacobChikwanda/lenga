"use client";

import { useState } from "react";
import { Download } from "lucide-react";
import { useStudioStore } from "../../store/useStudioStore";
import { useAutoSaveMetadata } from "../../hooks/useAutoSaveMetadata";

interface ExportCenterProps {
  projectId: string;
  onComplete: () => void;
  onNext: () => void;
  onPrevious: () => void;
}

export const ExportCenter = ({
  projectId,
  onComplete,
  onNext,
  onPrevious,
}: ExportCenterProps) => {
  const { metadata } = useStudioStore();
  const [exportFormat, setExportFormat] = useState("png");
  const [exportQuality, setExportQuality] = useState("high");

  // Auto-save disabled - save only on explicit button clicks
  // useAutoSaveMetadata(projectId, {
  //   wizardComplete: true,
  // });

  const handleFinish = () => {
    onComplete();
    // Project is marked as complete via auto-save
  };

  const handleDownload = () => {
    // Download functionality coming soon
    alert("Download functionality coming soon!");
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-text mb-2">Export Center</h2>
        <p className="text-text/60">
          Download your design in various formats and sizes.
        </p>
      </div>

      <div className="bg-white/70 backdrop-blur-md rounded-2xl p-6 space-y-6">
        {/* Export Format */}
        <div>
          <label className="block text-sm font-semibold text-text mb-3">
            Export Format
          </label>
          <div className="grid grid-cols-3 gap-3">
            {["png", "jpg", "svg"].map((format) => (
              <button
                key={format}
                onClick={() => setExportFormat(format)}
                className={`px-4 py-3 rounded-xl border-2 transition-all uppercase ${
                  exportFormat === format
                    ? "border-primary bg-primary/10 text-primary"
                    : "border-gray-200 hover:border-gray-300 text-text"
                }`}
              >
                {format}
              </button>
            ))}
          </div>
        </div>

        {/* Export Quality */}
        <div>
          <label className="block text-sm font-semibold text-text mb-3">
            Quality
          </label>
          <div className="grid grid-cols-3 gap-3">
            {["low", "medium", "high"].map((quality) => (
              <button
                key={quality}
                onClick={() => setExportQuality(quality)}
                className={`px-4 py-3 rounded-xl border-2 transition-all capitalize ${
                  exportQuality === quality
                    ? "border-primary bg-primary/10 text-primary"
                    : "border-gray-200 hover:border-gray-300 text-text"
                }`}
              >
                {quality}
              </button>
            ))}
          </div>
        </div>

        {/* Download Button */}
        <button
          onClick={handleDownload}
          className="w-full flex items-center justify-center gap-3 px-6 py-4 rounded-xl bg-primary text-white font-semibold hover:bg-primary/90 transition-colors shadow-lg"
        >
          <Download className="w-5 h-5" />
          Download Design ({exportFormat.toUpperCase()}, {exportQuality})
        </button>
      </div>

      <div className="flex justify-between pt-4">
        <button
          onClick={onPrevious}
          className="px-6 py-2 rounded-xl border-2 border-gray-200 text-text font-medium hover:bg-gray-50 transition-colors"
        >
          Previous
        </button>
        <button
          onClick={handleFinish}
          className="px-6 py-2 rounded-xl bg-primary text-white font-semibold hover:bg-primary/90 transition-colors shadow-lg"
        >
          Finish
        </button>
      </div>
    </div>
  );
};
