"use client";

import { useStudioStore } from "../store/useStudioStore";
import { ArrowRight } from "lucide-react";

const platformTypes: Record<string, Array<{ id: string; label: string; icon: string; w: number; h: number; ratio: string; safeZone?: string }>> = {
  youtube: [
    { id: "thumbnail", label: "Thumbnail", icon: "🖼️", w: 1280, h: 720, ratio: "16:9", safeZone: "center" },
    { id: "banner", label: "Channel Banner", icon: "📺", w: 2560, h: 1440, ratio: "16:9", safeZone: "center" },
    { id: "short", label: "Short", icon: "📱", w: 1080, h: 1920, ratio: "9:16", safeZone: "center" },
  ],
  linkedin: [
    { id: "post", label: "Post", icon: "📝", w: 1200, h: 627, ratio: "1.91:1", safeZone: "center" },
    { id: "cover", label: "Cover", icon: "🖼️", w: 1584, h: 396, ratio: "4:1", safeZone: "center" },
    { id: "article", label: "Article", icon: "📄", w: 1200, h: 627, ratio: "1.91:1", safeZone: "center" },
  ],
  facebook: [
    { id: "post", label: "Post", icon: "📱", w: 1200, h: 630, ratio: "1.91:1", safeZone: "center" },
    { id: "cover", label: "Cover", icon: "🖼️", w: 1640, h: 859, ratio: "1.91:1", safeZone: "center" },
  ],
  instagram: [
    { id: "post", label: "Post", icon: "📸", w: 1080, h: 1080, ratio: "1:1", safeZone: "center" },
    { id: "story", label: "Story", icon: "📱", w: 1080, h: 1920, ratio: "9:16", safeZone: "center" },
    { id: "reel", label: "Reel", icon: "🎬", w: 1080, h: 1920, ratio: "9:16", safeZone: "center" },
  ],
  x: [
    { id: "post", label: "Post", icon: "🐦", w: 1200, h: 675, ratio: "16:9", safeZone: "center" },
    { id: "header", label: "Header", icon: "📐", w: 1500, h: 500, ratio: "3:1", safeZone: "center" },
  ],
  tiktok: [
    { id: "video", label: "Video", icon: "🎵", w: 1080, h: 1920, ratio: "9:16", safeZone: "center" },
  ],
};

interface PlatformTypePickerProps {
  editMode?: boolean;
}

export const PlatformTypePicker = ({ editMode = false }: PlatformTypePickerProps) => {
  const { metadata, setType, setStepIndex } = useStudioStore();

  if (!metadata.platform) return null;

  const types = platformTypes[metadata.platform] || [];

  const handleTypeSelect = (type: typeof types[0]) => {
    setType(type.id, { w: type.w, h: type.h, unit: "px" }, type.ratio, type.safeZone);
  };

  const handleSkip = () => {
    if (editMode) {
      setStepIndex(3);
    }
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4 md:gap-6 p-2">
      {types.map((type) => (
        <button
          key={type.id}
          onClick={() => handleTypeSelect(type)}
          className={`flex flex-col items-center gap-2 p-4 md:p-6 rounded-2xl transition-all active:scale-95 shadow-lg ${
            metadata.type === type.id
              ? "bg-primary/20 ring-2 ring-primary"
              : "bg-white/70 hover:bg-white/90"
          } hover:scale-105`}
        >
          <span className="text-3xl md:text-4xl">{type.icon}</span>
          <span className="font-semibold text-text text-sm md:text-base">{type.label}</span>
          <span className="text-xs text-text/60">{type.w} × {type.h}px</span>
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
