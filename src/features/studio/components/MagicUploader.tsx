"use client";

import { useRef } from "react";
import { Upload } from "lucide-react";
import { useImagePaste } from "../hooks/useImagePaste";
import { useStudioStore } from "../store/useStudioStore";

export const MagicUploader = () => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { metadata, addAsset } = useStudioStore();

  const handleImagePaste = async (file: File) => {
    if (metadata.assets.length < 14) {
      await addAsset(file);
    } else {
      // Show a message that limit is reached
      console.warn("Maximum of 14 images reached");
    }
  };

  useImagePaste(handleImagePaste);

  const processFiles = async (files: File[]) => {
    const filesToProcess = files.slice(0, 14 - metadata.assets.length);
    // Process files sequentially to avoid overwhelming the server
    for (const file of filesToProcess) {
      await addAsset(file);
    }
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

  return (
    <div
      onDrop={handleDrop}
      onDragOver={(e) => e.preventDefault()}
      onClick={() => fileInputRef.current?.click()}
      className="border-2 border-dashed border-gray-300 rounded-2xl p-8 text-center cursor-pointer hover:border-primary hover:bg-white/50 transition-all"
    >
      <Upload className="w-12 h-12 mx-auto mb-3 text-gray-400" />
      <p className="text-lg font-semibold text-text mb-1">
        Drop images here, or just paste them!
      </p>
      <p className="text-sm text-text/60">Click to browse</p>
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        multiple
        onChange={handleFileSelect}
        className="hidden"
      />
    </div>
  );
};
