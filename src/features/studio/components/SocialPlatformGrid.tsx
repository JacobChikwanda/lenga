"use client";

import { useStudioStore } from "../store/useStudioStore";
import { ArrowRight } from "lucide-react";

const platforms = [
  { id: "tiktok", label: "TikTok", icon: "🎵", w: 1080, h: 1920, ratio: "9:16" },
  { id: "linkedin", label: "LinkedIn", icon: "💼", w: 1200, h: 627, ratio: "1.91:1" },
  { id: "x", label: "X", icon: "🐦", w: 1200, h: 675, ratio: "16:9" },
  { id: "instagram", label: "Instagram", icon: "📸", w: 1080, h: 1080, ratio: "1:1" },
  { id: "facebook", label: "Facebook", icon: "👥", w: 1200, h: 630, ratio: "1.91:1" },
  { id: "youtube", label: "YouTube", icon: "▶️", w: 1280, h: 720, ratio: "16:9" },
];

interface SocialPlatformGridProps {
  editMode?: boolean;
}

export const SocialPlatformGrid = ({ editMode = false }: SocialPlatformGridProps) => {
  const { metadata, setPlatform, setStepIndex } = useStudioStore();

  const handlePlatformSelect = (platform: typeof platforms[0]) => {
    setPlatform(platform.id);
  };

  const handleSkip = () => {
    if (editMode) {
      setStepIndex(2);
    }
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 md:gap-6 p-2">
        {platforms.map((platform) => (
          <button
            key={platform.id}
            onClick={() => handlePlatformSelect(platform)}
            className={`flex flex-col items-center gap-2 p-4 md:p-6 rounded-2xl transition-all active:scale-95 shadow-lg ${
              metadata.platform === platform.id
                ? "bg-primary/20 ring-2 ring-primary"
                : "bg-white/70 hover:bg-white/90"
            } hover:scale-105`}
          >
            <span className="text-3xl md:text-4xl">{platform.icon}</span>
            <span className="font-semibold text-text text-xs md:text-sm">{platform.label}</span>
          </button>
        ))}
      </div>
      {editMode && (
        <button
          onClick={handleSkip}
          className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-full bg-gray-100 text-gray-600 hover:bg-gray-200 transition-all text-sm font-medium"
        >
          <span>Skip</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      )}
    </div>
  );
};
