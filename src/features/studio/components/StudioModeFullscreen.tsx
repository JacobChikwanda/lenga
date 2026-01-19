"use client";

import { useState, useRef, useEffect } from "react";
import { X, ArrowLeft, ArrowRight, CheckCircle2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useStudioStore } from "../store/useStudioStore";
import { ImageGallery } from "./ImageGallery";
import { useImagePaste } from "../hooks/useImagePaste";
import { useFileAssets } from "../hooks/useFileAssets";
import { AssetMetadataModal } from "./AssetMetadataModal";

interface StudioModeFullscreenProps {
  onClose: () => void;
  onContinue: () => void;
}

export const StudioModeFullscreen = ({ onClose, onContinue }: StudioModeFullscreenProps) => {
  const { metadata, addAsset, removeAsset, updateAssetLabel, updateAssetIntent, updateAssetInsight, currentProjectId } = useStudioStore();
  const [editingAssetId, setEditingAssetId] = useState<string | null>(null);
  const [showPasteSuccess, setShowPasteSuccess] = useState(false);
  const [lastAssetCount, setLastAssetCount] = useState(0);
  const galleryRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  useFileAssets(currentProjectId);

  // Scroll to gallery when new assets are added
  useEffect(() => {
    if (metadata.assets.length > lastAssetCount && galleryRef.current && contentRef.current) {
      setTimeout(() => {
        const galleryTop = galleryRef.current?.offsetTop || 0;
        contentRef.current?.scrollTo({
          top: galleryTop - 20,
          behavior: "smooth",
        });
      }, 150);
    }
    setLastAssetCount(metadata.assets.length);
  }, [metadata.assets.length, lastAssetCount]);

  const handleImagePaste = (file: File) => {
    if (metadata.assets.length < 14) {
      addAsset(file, undefined, undefined);
      setShowPasteSuccess(true);
      setTimeout(() => setShowPasteSuccess(false), 2000);
    } else {
      // Show a message that limit is reached
      console.warn("Maximum of 14 images reached");
    }
  };

  useImagePaste(handleImagePaste);

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const files = Array.from(e.dataTransfer.files).filter((f) =>
      f.type.startsWith("image/")
    );
    files.slice(0, 14 - metadata.assets.length).forEach((file) => {
      addAsset(file, undefined, undefined);
    });
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []).filter((f) =>
      f.type.startsWith("image/")
    );
    files.slice(0, 14 - metadata.assets.length).forEach((file) => {
      addAsset(file, undefined, undefined);
    });
  };

  // Auto-categorize unassigned assets to "style" when edited
  const handleAssetEdit = (assetId: string) => {
    const asset = metadata.assets.find((a) => a.id === assetId);
    if (asset && !asset.intent) {
      // Auto-assign to "style" category for unassigned images
      updateAssetIntent(assetId, "style");
    }
    setEditingAssetId(assetId);
  };

  const canContinue = metadata.assets.length > 0;
  const hasExtractAssets = metadata.assets.some((a) => a.intent === "extract_pixel_direct");
  const buttonText = hasExtractAssets ? "Extract & Continue" : "Continue";

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 bg-white"
    >
      <div className="h-full flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <button
            onClick={onClose}
            className="flex items-center gap-2 text-text hover:text-primary transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            <span className="font-medium">Back</span>
          </button>
          <h2 className="text-2xl font-bold text-text">Studio Mode</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
          >
            <X className="w-5 h-5 text-text" />
          </button>
        </div>

        {/* Content */}
        <div
          ref={contentRef}
          className="flex-1 overflow-y-auto p-6"
          onDrop={handleDrop}
          onDragOver={(e) => e.preventDefault()}
        >
          <div className="max-w-6xl mx-auto space-y-6">
            {/* Upload Area */}
            <div className="relative">
              <div
                onClick={() => document.getElementById("file-input")?.click()}
                className={`border-2 border-dashed rounded-2xl p-12 text-center cursor-pointer transition-all relative ${
                  showPasteSuccess
                    ? "border-primary bg-primary/5 shadow-lg"
                    : "border-gray-300 hover:border-primary hover:bg-gray-50"
                }`}
              >
                {showPasteSuccess && (
                  <motion.div
                    className="absolute inset-0 rounded-2xl border-2 border-primary"
                    initial={{ opacity: 0, scale: 1 }}
                    animate={{ opacity: [0, 1, 0], scale: [1, 1.02, 1] }}
                    transition={{ duration: 0.8 }}
                  />
                )}
                <p className="text-lg font-semibold text-text mb-2">
                  Drop, paste, or click to upload images
                </p>
                <p className="text-sm text-text/60">
                  Paste images directly (Ctrl+V / Cmd+V) or drag & drop
                </p>
                <input
                  id="file-input"
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleFileSelect}
                  className="hidden"
                />
              </div>
            </div>

            {/* Paste Success Toast */}
            <AnimatePresence>
              {showPasteSuccess && (
                <motion.div
                  initial={{ opacity: 0, y: -20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="fixed top-20 left-1/2 transform -translate-x-1/2 z-50 bg-primary text-white px-6 py-3 rounded-full shadow-lg flex items-center gap-2"
                >
                  <CheckCircle2 className="w-5 h-5" />
                  <span className="font-semibold">Image pasted! ✨</span>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Image Gallery */}
            {metadata.assets.length > 0 && (
              <div ref={galleryRef}>
                <ImageGallery
                  assets={[...metadata.assets].reverse()}
                  onRemove={removeAsset}
                  onUpdateLabel={updateAssetLabel}
                  onUpdateIntent={(id, intent) => {
                    if (intent) {
                      updateAssetIntent(id, intent);
                    }
                  }}
                  onUpdateInsight={updateAssetInsight}
                />
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between p-6 border-t border-gray-200 bg-white">
          <div className="text-sm text-text/60">
            {metadata.assets.length > 0
              ? `${metadata.assets.length} image${metadata.assets.length !== 1 ? 's' : ''} uploaded`
              : "No images uploaded yet"}
          </div>
          <button
            onClick={canContinue ? onContinue : undefined}
            disabled={!canContinue}
            className={`flex items-center gap-2 px-6 py-3 rounded-full font-semibold transition-all ${
              canContinue
                ? "bg-primary text-white hover:bg-primary/90 shadow-lg hover:shadow-xl"
                : "bg-gray-200 text-gray-400 cursor-not-allowed"
            }`}
          >
            {buttonText}
            <ArrowRight className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Edit Modal */}
      {editingAssetId && (
        <AssetMetadataModal
          asset={metadata.assets.find((a) => a.id === editingAssetId)!}
          open={!!editingAssetId}
          onClose={() => setEditingAssetId(null)}
          onUpdateLabel={(label) => {
            updateAssetLabel(editingAssetId, label);
          }}
          onUpdateIntent={(intent) => {
            updateAssetIntent(editingAssetId, intent);
          }}
          onUpdateInsight={(insight) => {
            updateAssetInsight(editingAssetId, insight);
          }}
        />
      )}
    </motion.div>
  );
};
