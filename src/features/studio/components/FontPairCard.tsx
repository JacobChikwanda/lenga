"use client";

import { motion } from "framer-motion";

interface FontPairCardProps {
  pair: {
    id: string;
    name: string;
    headline: string;
    body: string;
    personality: string;
    preview: string;
  };
  isSelected: boolean;
  onSelect: () => void;
}

export const FontPairCard = ({ pair, isSelected, onSelect }: FontPairCardProps) => {
  return (
    <motion.button
      onClick={onSelect}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      transition={{ type: "spring", stiffness: 400, damping: 17 }}
      className={`flex flex-col gap-3 p-6 rounded-2xl transition-all shadow-lg ${
        isSelected
          ? "bg-primary/20 ring-2 ring-primary"
          : "bg-white/70 hover:bg-white/90"
      }`}
    >
      <div className="text-center">
        <h3 className="font-bold text-text mb-1">{pair.name}</h3>
        <p className="text-xs text-text/60">{pair.personality}</p>
      </div>
      <div className="bg-white/50 rounded-xl p-4 text-center space-y-1">
        <p
          className="text-lg font-bold"
          style={{ fontFamily: pair.headline }}
        >
          Headline
        </p>
        <p
          className="text-sm"
          style={{ fontFamily: pair.body }}
        >
          Body text goes here
        </p>
      </div>
    </motion.button>
  );
};
