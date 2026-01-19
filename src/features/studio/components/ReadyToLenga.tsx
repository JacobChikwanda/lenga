"use client";

import { useStudioStore } from "../store/useStudioStore";
import { useUpdateProject } from "@/features/dashboard/hooks/useProjects";
import { toast } from "sonner";
import { getFontFamily } from "@/lib/fontUtils";

const categoryIcons: Record<string, string> = {
  social: "📱",
  print: "🖨️",
  product: "📦",
  custom: "✨",
};

const platformIcons: Record<string, string> = {
  youtube: "▶️",
  linkedin: "💼",
  facebook: "👥",
  instagram: "📸",
  x: "🐦",
  tiktok: "🎵",
};

interface ReadyToLengaProps {
  editMode?: boolean;
}

export const ReadyToLenga = ({ editMode = false }: ReadyToLengaProps) => {
  const { metadata, setShowWizard, currentProjectId, setEditMode } = useStudioStore();
  const updateProject = useUpdateProject();

  const handleComplete = () => {
    if (metadata.category && (metadata.category !== "custom" || metadata.dimensions)) {
      if (editMode) {
        // In edit mode, just close and save changes (already saved incrementally)
        setEditMode(false);
        setShowWizard(false);
        toast.success("Changes saved! ✨");
      } else {
        setShowWizard(false);
        // Save wizardComplete to persist the state
        if (currentProjectId) {
          updateProject.mutate(
            {
              id: currentProjectId,
              data: { wizardComplete: true },
              silent: true,
            },
            {
              onSuccess: () => {
                // Show toast with chosen fonts
                if (metadata.primaryFont && metadata.secondaryFont) {
                  toast.success("Magic Captured! 📸", {
                    description: `${metadata.primaryFont} + ${metadata.secondaryFont}`,
                    style: {
                      fontFamily: getFontFamily(metadata.primaryFont),
                    },
                  });
                }
              },
            }
          );
        }
      }
    }
  };

  const getPreviewLabel = () => {
    if (metadata.platform && metadata.type) {
      const platformLabel = metadata.platform.charAt(0).toUpperCase() + metadata.platform.slice(1);
      const typeLabel = metadata.type.charAt(0).toUpperCase() + metadata.type.slice(1);
      return `${platformLabel} ${typeLabel}`;
    }
    if (metadata.platform) {
      return metadata.platform.charAt(0).toUpperCase() + metadata.platform.slice(1);
    }
    return metadata.category.charAt(0).toUpperCase() + metadata.category.slice(1);
  };

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-br from-primary/10 to-primary/5 rounded-3xl p-8">
        <div className="flex items-center justify-center gap-4 mb-6">
          <span className="text-6xl">{categoryIcons[metadata.category] || "✨"}</span>
          {metadata.platform && (
            <>
              <span className="text-2xl">→</span>
              <span className="text-4xl">{platformIcons[metadata.platform] || "📱"}</span>
            </>
          )}
        </div>
        {metadata.platform && metadata.type && (
          <div className="bg-white/50 rounded-2xl p-6 mb-4 border-2 border-primary/20">
            <div className="text-center space-y-2">
              <p className="text-2xl font-bold text-text">{getPreviewLabel()}</p>
              {metadata.dimensions && (
                <p className="text-lg text-text/80">
                  {metadata.dimensions.w} × {metadata.dimensions.h} {metadata.dimensions.unit}
                </p>
              )}
              {metadata.ratio && (
                <p className="text-sm text-text/60">Ratio: {metadata.ratio}</p>
              )}
              {metadata.safeZone && (
                <p className="text-xs text-text/50">Safe Zone: {metadata.safeZone}</p>
              )}
              {metadata.primaryFont && metadata.secondaryFont && (
                <div className="mt-4 pt-4 border-t border-primary/20">
                  <p className="text-sm font-semibold text-text mb-1">Fonts</p>
                  <p className="text-xs text-text/60">
                    {metadata.primaryFont} + {metadata.secondaryFont}
                  </p>
                  {metadata.fontPersonality && (
                    <p className="text-xs text-text/50 italic">{metadata.fontPersonality}</p>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
        <div className="text-center space-y-2">
          <p className="text-xl font-bold text-text">Ready to create!</p>
          <p className="text-sm text-text/70">Your design will be optimized for this format</p>
        </div>
      </div>
      <button
        onClick={handleComplete}
        className="w-full py-4 bg-primary text-white rounded-full text-lg font-semibold shadow-xl hover:shadow-2xl transition-all hover:scale-105 active:scale-95"
      >
        {editMode ? "Save Changes ✨" : "Start Creating ✨"}
      </button>
    </div>
  );
};
