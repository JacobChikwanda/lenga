"use client";

import { useRef, useState } from "react";
import { Upload } from "lucide-react";
import { motion } from "framer-motion";
import { useImagePaste } from "../hooks/useImagePaste";
import { useStudioStore } from "../store/useStudioStore";
import { ImageGallery } from "./ImageGallery";
import { PasteHint } from "./PasteHint";
import { useFileAssets } from "../hooks/useFileAssets";

export const SmartUploader = () => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { metadata, addAsset, removeAsset, updateAssetLabel, updateAssetIntent, updateAssetInsight, currentProjectId } = useStudioStore();
  const [showPasteSuccess, setShowPasteSuccess] = useState(false);
  
  useFileAssets(currentProjectId);

  const handleImagePaste = (file: File) => {
    if (metadata.assets.length < 14) {
      addAsset(file, undefined, undefined);
      setShowPasteSuccess(true);
      setTimeout(() => setShowPasteSuccess(false), 800);
    } else {
      // Show a message that limit is reached
      console.warn("Maximum of 14 images reached");
    }
  };

  useImagePaste(handleImagePaste);

  const processFiles = (files: File[]) => {
    files.slice(0, 14 - metadata.assets.length).forEach((file) => {
      addAsset(file, undefined, undefined);
    });
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const files = Array.from(e.dataTransfer.files).filter((f) =>
      f.type.startsWith("image/")
    );
    processFiles(files);
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []).filter((f) =>
      f.type.startsWith("image/")
    );
    processFiles(files);
  };

  const showHint = metadata.assets.length < 2;

  return (
    <div className="space-y-4">
      <div className="relative">
        <div
          onDrop={handleDrop}
          onDragOver={(e) => e.preventDefault()}
          onClick={() => fileInputRef.current?.click()}
          className={`border-2 border-dashed rounded-2xl p-6 text-center cursor-pointer transition-all relative ${
            showPasteSuccess
              ? "border-primary bg-primary/5 shadow-lg shadow-primary/20"
              : "border-gray-300 hover:border-primary hover:bg-white/50"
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
          <Upload className="w-10 h-10 mx-auto mb-2 text-gray-400" />
          <p className="text-base font-semibold text-text mb-1">
            Add reference images (optional)
          </p>
          <p className="text-xs text-muted mb-3">Drop, paste, or click to browse</p>
          <PasteHint show={showHint} />
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            multiple
            onChange={handleFileSelect}
            className="hidden"
          />
        </div>
      </div>
      <ImageGallery
        assets={metadata.assets}
        onRemove={removeAsset}
        onUpdateLabel={updateAssetLabel}
        onUpdateIntent={updateAssetIntent}
        onUpdateInsight={updateAssetInsight}
      />
    </div>
  );
};
