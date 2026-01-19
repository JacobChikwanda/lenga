"use client";

import { useStudioStore } from "../store/useStudioStore";
import { ArrowRight } from "lucide-react";

const printSizes = [
  { id: "a4", label: "A4", icon: "📄", w: 2480, h: 3508, ratio: "1:1.414", unit: "px" as const },
  { id: "letter", label: "Letter", icon: "📝", w: 2550, h: 3300, ratio: "1:1.294", unit: "px" as const },
  { id: "poster", label: "Poster", icon: "🖼️", w: 3600, h: 5400, ratio: "2:3", unit: "px" as const },
  { id: "business", label: "Business Card", icon: "💳", w: 1050, h: 600, ratio: "1.75:1", unit: "px" as const },
];

interface PrintPlatformGridProps {
  editMode?: boolean;
}

export const PrintPlatformGrid = ({ editMode = false }: PrintPlatformGridProps) => {
  const { metadata, setType, setStepIndex } = useStudioStore();

  const handleSizeSelect = (size: typeof printSizes[0]) => {
    setType(size.id, { w: size.w, h: size.h, unit: size.unit }, size.ratio);
  };

  const handleSkip = () => {
    if (editMode) {
      setStepIndex(3);
    }
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4 md:gap-6 p-2">
        {printSizes.map((size) => (
          <button
            key={size.id}
            onClick={() => handleSizeSelect(size)}
            className={`flex flex-col items-center gap-2 p-4 md:p-6 rounded-2xl transition-all active:scale-95 shadow-lg ${
              metadata.platform === size.id
                ? "bg-primary/20 ring-2 ring-primary"
                : "bg-white/70 hover:bg-white/90"
            } hover:scale-105`}
          >
            <span className="text-3xl md:text-4xl">{size.icon}</span>
            <span className="font-semibold text-text text-sm md:text-base">{size.label}</span>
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
