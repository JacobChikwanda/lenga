"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { useStudioStore } from "../store/useStudioStore";
import { fontPairs } from "./fontPairs";
import { VibeGallery } from "./VibeGallery";
import { CustomFontPicker } from "./CustomFontPicker";
import { saveFontSelection } from "../actions/fontActions";
import { ArrowRight } from "lucide-react";

interface FontVibePickerProps {
  editMode?: boolean;
}

export const FontVibePicker = ({ editMode = false }: FontVibePickerProps) => {
  const { metadata, setFonts, currentProjectId, setStepIndex } = useStudioStore();
  const [showCustomPicker, setShowCustomPicker] = useState(false);

  const handleVibeSelect = async (pairId: string) => {
    const pair = fontPairs.find((p) => p.id === pairId);
    if (!pair) return;

    const bodyFont = pair.id === "professional" ? "Montserrat" : pair.body;
    setFonts(pair.headline, bodyFont, pair.personality);

    if (currentProjectId) {
      await saveFontSelection({
        projectId: currentProjectId,
        primaryFont: pair.headline,
        secondaryFont: bodyFont,
        fontPersonality: pair.personality,
        fontPairId: pair.id,
        personalityTag: pair.personality,
      });
    }
  };

  const selectedPairId = fontPairs.find(
    (p) => p.headline === metadata.primaryFont && p.id !== "custom"
  )?.id || null;

  const handleSkip = () => {
    if (editMode) {
      setStepIndex(4);
    }
  };

  return (
    <div className="space-y-4">
      <VibeGallery
        selectedPairId={selectedPairId}
        onSelect={handleVibeSelect}
      />
      <motion.button
        whileHover={{ y: -4, scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        transition={{ type: "spring", stiffness: 400, damping: 17 }}
        onClick={() => setShowCustomPicker(true)}
        className="mt-4 md:mt-6 w-full rounded-2xl md:rounded-3xl bg-white/60 backdrop-blur p-4 md:p-6 shadow-lg hover:shadow-xl transition-all border-2 border-dashed border-gray-300 hover:border-primary"
      >
        <div className="text-center">
          <h3 className="text-sm md:text-base font-bold text-text mb-1">Custom</h3>
          <p className="text-xs text-text/60">Your Style</p>
        </div>
      </motion.button>
      {showCustomPicker && (
        <CustomFontPicker onClose={() => setShowCustomPicker(false)} />
      )}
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
