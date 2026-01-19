"use client";

import { useStudioStore } from "../../store/useStudioStore";
import { useAutoSaveMetadata } from "../../hooks/useAutoSaveMetadata";
import { CategoryPicker } from "../CategoryPicker";
import { PlatformTypePicker } from "../PlatformTypePicker";
import { FontVibePicker } from "../FontVibePicker";

interface ProjectSetupProps {
  projectId: string;
  onComplete: () => void;
  onNext: () => void;
  onPrevious: () => void;
}

export const ProjectSetup = ({
  projectId,
  onComplete,
  onNext,
  onPrevious,
}: ProjectSetupProps) => {
  const { metadata, setCategory, setPlatform, setType, setFonts, setDescription } =
    useStudioStore();

  // Auto-save disabled - save only on explicit button clicks
  // useAutoSaveMetadata(projectId, {
  //   category: metadata.category,
  //   platform: metadata.platform,
  //   subType: metadata.type,
  //   width: metadata.dimensions?.w,
  //   height: metadata.dimensions?.h,
  //   primaryFont: metadata.primaryFont,
  //   secondaryFont: metadata.secondaryFont,
  //   fontPersonality: metadata.fontPersonality,
  //   description: metadata.description,
  // });

  const handleContinue = () => {
    // Validate required fields
    if (!metadata.category) {
      alert("Please select a category");
      return;
    }

    // For social/print, require platform and type
    if (
      (metadata.category === "social" || metadata.category === "print") &&
      (!metadata.platform || !metadata.type)
    ) {
      alert("Please complete platform and type selection");
      return;
    }

    // Require fonts for all categories
    if (!metadata.primaryFont || !metadata.secondaryFont) {
      alert("Please select fonts");
      return;
    }

    onComplete();
    onNext();
  };

  const canContinue =
    metadata.category &&
    (metadata.category === "product" ||
      metadata.category === "custom" ||
      (metadata.platform && metadata.type)) &&
    metadata.primaryFont &&
    metadata.secondaryFont;

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div>
        <h2 className="text-2xl font-bold text-text mb-2">Project Setup</h2>
        <p className="text-text/60">
          Configure your target platform, fonts, and design intent.
        </p>
      </div>

      <div className="space-y-8">
        {/* Category Selection */}
        <div className="bg-white/70 backdrop-blur-md rounded-2xl p-6">
          <h3 className="text-lg font-semibold text-text mb-4">
            1. Select Category
          </h3>
          <CategoryPicker />
        </div>

        {/* Platform & Type Selection (for social/print) */}
        {(metadata.category === "social" ||
          metadata.category === "print") && (
          <>
            <div className="bg-white/70 backdrop-blur-md rounded-2xl p-6">
              <h3 className="text-lg font-semibold text-text mb-4">
                2. Select Platform
              </h3>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {[
                  { id: "instagram", label: "Instagram", icon: "📸" },
                  { id: "facebook", label: "Facebook", icon: "👥" },
                  { id: "linkedin", label: "LinkedIn", icon: "💼" },
                  { id: "x", label: "X (Twitter)", icon: "🐦" },
                  { id: "tiktok", label: "TikTok", icon: "🎵" },
                  { id: "youtube", label: "YouTube", icon: "📺" },
                ].map((platform) => (
                  <button
                    key={platform.id}
                    onClick={() => setPlatform(platform.id)}
                    className={`flex flex-col items-center gap-2 p-4 rounded-xl transition-all ${
                      metadata.platform === platform.id
                        ? "bg-primary/20 ring-2 ring-primary"
                        : "bg-white/70 hover:bg-white/90"
                    }`}
                  >
                    <span className="text-2xl">{platform.icon}</span>
                    <span className="font-medium text-text text-sm">
                      {platform.label}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {metadata.platform && (
              <div className="bg-white/70 backdrop-blur-md rounded-2xl p-6">
                <h3 className="text-lg font-semibold text-text mb-4">
                  3. Select Type
                </h3>
                <PlatformTypePicker />
              </div>
            )}
          </>
        )}

        {/* Font Selection */}
        <div className="bg-white/70 backdrop-blur-md rounded-2xl p-6">
          <h3 className="text-lg font-semibold text-text mb-4">
            {metadata.category === "social" || metadata.category === "print"
              ? "4. Select Fonts"
              : "2. Select Fonts"}
          </h3>
          <FontVibePicker />
        </div>

        {/* Description */}
        <div className="bg-white/70 backdrop-blur-md rounded-2xl p-6">
          <h3 className="text-lg font-semibold text-text mb-4">
            {metadata.category === "social" || metadata.category === "print"
              ? "5. Project Description"
              : "3. Project Description"}
          </h3>
          <div className="space-y-2">
            <label className="block text-sm font-medium text-text">
              What are you building?
            </label>
            <textarea
              value={metadata.description || ""}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe your project... e.g., A social media post for a coffee shop launch, A poster for a music festival, A product photo for an e-commerce site..."
              className="w-full min-h-[120px] px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-primary focus:outline-none transition-colors text-base resize-y bg-white"
            />
            <p className="text-xs text-text/60">
              Provide a clear description of what you want to create. This helps provide further insight into your design goals.
            </p>
            {metadata.description && (
              <p className="text-xs text-text/50">
                {metadata.description.trim().length} characters
              </p>
            )}
          </div>
        </div>
      </div>

      <div className="flex justify-between pt-4">
        <button
          onClick={onPrevious}
          disabled
          className="px-6 py-2 rounded-xl border-2 border-gray-200 text-text font-medium disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 transition-colors"
        >
          Previous
        </button>
        <button
          onClick={handleContinue}
          disabled={!canContinue}
          className="px-6 py-2 rounded-xl bg-primary text-white font-semibold hover:bg-primary/90 transition-colors shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Continue
        </button>
      </div>
    </div>
  );
};
