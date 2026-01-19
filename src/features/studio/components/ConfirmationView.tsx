"use client";

import { useStudioStore } from "../store/useStudioStore";

const categoryIcons: Record<string, string> = {
  social: "📱",
  print: "🖨️",
  product: "📦",
  custom: "✨",
};

const platformIcons: Record<string, string> = {
  tiktok: "🎵",
  linkedin: "💼",
  x: "🐦",
  instagram: "📸",
  facebook: "👥",
  youtube: "▶️",
  a4: "📄",
  letter: "📝",
  poster: "🖼️",
  business: "💳",
};

export const ConfirmationView = () => {
  const { metadata, setShowWizard } = useStudioStore();

  const handleComplete = () => {
    if (metadata.category && (metadata.category !== "custom" || metadata.dimensions)) {
      setShowWizard(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-br from-primary/10 to-primary/5 rounded-3xl p-8 text-center">
        <div className="flex items-center justify-center gap-4 mb-4">
          <span className="text-6xl">{categoryIcons[metadata.category] || "✨"}</span>
          {metadata.platform && (
            <>
              <span className="text-2xl">→</span>
              <span className="text-4xl">{platformIcons[metadata.platform] || "📱"}</span>
            </>
          )}
        </div>
        <div className="space-y-2">
          <p className="text-xl font-bold text-text">
            {metadata.platform
              ? `${metadata.category.charAt(0).toUpperCase() + metadata.category.slice(1)} - ${metadata.platform.charAt(0).toUpperCase() + metadata.platform.slice(1)}`
              : metadata.category.charAt(0).toUpperCase() + metadata.category.slice(1)}
          </p>
          {metadata.dimensions && (
            <p className="text-lg text-text/80">
              {metadata.dimensions.w} × {metadata.dimensions.h} {metadata.dimensions.unit}
            </p>
          )}
          {metadata.ratio && (
            <p className="text-sm text-text/60">Ratio: {metadata.ratio}</p>
          )}
        </div>
      </div>
      <button
        onClick={handleComplete}
        className="w-full py-4 bg-primary text-white rounded-full text-lg font-semibold shadow-xl hover:shadow-2xl transition-all hover:scale-105 active:scale-95"
      >
        Start Creating ✨
      </button>
    </div>
  );
};
