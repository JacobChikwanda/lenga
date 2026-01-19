"use client";

import { Check } from "lucide-react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { fontPairs } from "./fontPairs";
import { fontVariableMap } from "../lib/fonts";

interface VibeGalleryProps {
  selectedPairId: string | null;
  onSelect: (pairId: string) => void;
}

const cardColors = [
  "bg-pink-50/80",
  "bg-sky-50/80",
  "bg-green-50/80",
  "bg-purple-50/80",
];

const presetPairs = fontPairs.filter((p) => p.id !== "custom").slice(0, 4);

export const VibeGallery = ({ selectedPairId, onSelect }: VibeGalleryProps) => {
  const handleSelect = (pairId: string) => {
    onSelect(pairId);
    toast.success("Vibe Selected! ✨", {
      duration: 2000,
    });
  };

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 md:gap-6">
      {presetPairs.map((pair, index) => {
        const isSelected = selectedPairId === pair.id;
        const primaryVar = fontVariableMap[pair.headline];
        const secondaryVar = fontVariableMap[pair.body];

        return (
          <motion.button
            key={pair.id}
            onClick={() => handleSelect(pair.id)}
            whileHover={{ y: -8, scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            transition={{ type: "spring", stiffness: 400, damping: 17 }}
            className={`relative rounded-2xl md:rounded-3xl bg-white/60 backdrop-blur p-4 md:p-6 lg:p-8 shadow-lg transition-all w-full ${
              cardColors[index % cardColors.length]
            } ${isSelected ? "ring-2 md:ring-4 ring-primary shadow-2xl" : "hover:shadow-xl"}`}
          >
            {isSelected && (
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="absolute top-2 md:top-4 right-2 md:right-4 bg-primary text-white rounded-full p-1.5 md:p-2 shadow-lg"
              >
                <Check className="w-4 h-4 md:w-6 md:h-6" />
              </motion.div>
            )}
            <div className="space-y-3 md:space-y-4">
              <div
                className={`text-4xl md:text-5xl lg:text-6xl font-bold ${primaryVar || ""}`}
                style={{ fontFamily: pair.headline }}
              >
                Aa
              </div>
              <div className="space-y-1 md:space-y-2">
                <p
                  className={`text-lg md:text-xl lg:text-2xl font-bold ${primaryVar || ""}`}
                  style={{ fontFamily: pair.headline }}
                >
                  Hello World!
                </p>
                <p
                  className={`text-sm md:text-base ${secondaryVar || ""}`}
                  style={{ fontFamily: pair.body }}
                >
                  This is where your magic begins.
                </p>
              </div>
              <div className="pt-2 border-t border-white/50">
                <p className="text-xs md:text-sm font-semibold text-text/80">{pair.name}</p>
                <p className="text-xs text-text/60">{pair.personality}</p>
              </div>
            </div>
          </motion.button>
        );
      })}
    </div>
  );
};
