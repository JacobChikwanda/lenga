"use client";

import { useState } from "react";
import { X, ArrowLeft, Download } from "lucide-react";
import { motion } from "framer-motion";

interface AssetViewerFullscreenProps {
  assetUrl: string;
  onClose: () => void;
}

export const AssetViewerFullscreen = ({ assetUrl, onClose }: AssetViewerFullscreenProps) => {
  const [isDownloading, setIsDownloading] = useState(false);
  const [imageError, setImageError] = useState(false);

  const handleDownload = async () => {
    try {
      setIsDownloading(true);
      
      let blob: Blob;
      if (assetUrl.startsWith("data:")) {
        // Handle data URL
        const response = await fetch(assetUrl);
        blob = await response.blob();
      } else {
        // Handle regular URL
        const response = await fetch(assetUrl);
        blob = await response.blob();
      }
      
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `lenga-design-${Date.now()}.png`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      setIsDownloading(false);
    } catch (error) {
      console.error("Failed to download:", error);
      setIsDownloading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 bg-black"
    >
      <div className="h-full flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-800">
          <button
            onClick={onClose}
            className="flex items-center gap-2 text-white hover:text-primary transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            <span className="font-medium">Back</span>
          </button>
          <h2 className="text-2xl font-bold text-white">Your Design</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-white/10 rounded-full transition-colors"
          >
            <X className="w-5 h-5 text-white" />
          </button>
        </div>

        {/* Image Viewer */}
        <div className="flex-1 overflow-auto flex items-center justify-center p-6 bg-black">
          {imageError || (!assetUrl.startsWith("http") && !assetUrl.startsWith("/") && !assetUrl.startsWith("data:image") && !assetUrl.startsWith("blob:") && !assetUrl.includes("<svg")) ? (
            assetUrl.includes("<svg") ? (
              <div 
                className="max-w-full max-h-full"
                dangerouslySetInnerHTML={{ __html: assetUrl }}
              />
            ) : (
              <div className="text-center space-y-4 max-w-2xl">
                <div className="text-white/60 text-lg mb-4">
                  Generated Content
                </div>
                <div className="bg-gray-900 rounded-lg p-6 max-h-[70vh] overflow-y-auto">
                  <pre className="text-sm text-white/80 whitespace-pre-wrap break-words text-left">
                    {assetUrl}
                  </pre>
                </div>
                <p className="text-white/40 text-sm">
                  This appears to be text output. Please check the system instructions to ensure image/SVG generation.
                </p>
              </div>
            )
          ) : assetUrl.includes("<svg") ? (
            <div 
              className="max-w-full max-h-full"
              dangerouslySetInnerHTML={{ __html: assetUrl }}
            />
          ) : (
            <motion.img
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              src={assetUrl}
              alt="Generated design"
              className="max-w-full max-h-full object-contain rounded-lg shadow-2xl"
              onError={() => setImageError(true)}
            />
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between p-6 border-t border-gray-800 bg-black">
          <div className="text-sm text-white/60">
            Your design is ready!
          </div>
          <button
            onClick={handleDownload}
            disabled={isDownloading}
            className="flex items-center gap-2 px-6 py-3 bg-primary text-white rounded-full font-semibold hover:bg-primary/90 shadow-lg hover:shadow-xl transition-all disabled:opacity-50"
          >
            {isDownloading ? (
              <>
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                  className="w-5 h-5 border-2 border-white border-t-transparent rounded-full"
                />
                Downloading...
              </>
            ) : (
              <>
                <Download className="w-5 h-5" />
                Download
              </>
            )}
          </button>
        </div>
      </div>
    </motion.div>
  );
};
