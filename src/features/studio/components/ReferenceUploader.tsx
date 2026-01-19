"use client";

import { useRef } from "react";
import { X, Upload } from "lucide-react";
import { useImagePaste } from "../hooks/useImagePaste";

interface ReferenceUploaderProps {
  images: File[];
  onImagesChange: (images: File[]) => void;
  maxImages?: number;
}

export const ReferenceUploader = ({
  images,
  onImagesChange,
  maxImages = 14,
}: ReferenceUploaderProps) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImagePaste = (file: File) => {
    if (images.length < maxImages) {
      onImagesChange([...images, file]);
    }
  };

  useImagePaste(handleImagePaste);

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const files = Array.from(e.dataTransfer.files).filter((f) =>
      f.type.startsWith("image/")
    );
    const newImages = [...images, ...files].slice(0, maxImages);
    onImagesChange(newImages);
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []).filter((f) =>
      f.type.startsWith("image/")
    );
    const newImages = [...images, ...files].slice(0, maxImages);
    onImagesChange(newImages);
  };

  const removeImage = (index: number) => {
    onImagesChange(images.filter((_, i) => i !== index));
  };

  return (
    <div className="space-y-4">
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
        <p className="text-sm text-muted">Click to browse</p>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          multiple
          onChange={handleFileSelect}
          className="hidden"
        />
      </div>
      {images.length > 0 && (
        <div className="flex gap-3 overflow-x-auto pb-2">
          {images.map((img, idx) => (
            <div key={idx} className="relative flex-shrink-0">
              <img
                src={URL.createObjectURL(img)}
                alt={`Reference ${idx + 1}`}
                className="w-20 h-20 object-cover rounded-xl"
              />
              <button
                onClick={() => removeImage(idx)}
                className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
