"use client";

import { useState, useEffect } from "react";
import { useStudioStore } from "../store/useStudioStore";
import { ArrowRight } from "lucide-react";

const presets = [
  { label: "Square", w: 1080, h: 1080, ratio: "1:1" },
  { label: "Wide", w: 1920, h: 1080, ratio: "16:9" },
  { label: "Tall", w: 1080, h: 1350, ratio: "4:5" },
];

interface DimensionInputProps {
  editMode?: boolean;
}

export const DimensionInput = ({ editMode = false }: DimensionInputProps) => {
  const { metadata, setDimensions, setRatio, setStepIndex } = useStudioStore();
  const [width, setWidth] = useState(metadata.dimensions?.w || 1080);
  const [height, setHeight] = useState(metadata.dimensions?.h || 1080);
  const [unit, setUnit] = useState<"px" | "cm">(metadata.dimensions?.unit || "px");

  useEffect(() => {
    if (editMode && metadata.dimensions) {
      setWidth(metadata.dimensions.w);
      setHeight(metadata.dimensions.h);
      setUnit(metadata.dimensions.unit);
    }
  }, [editMode, metadata.dimensions]);

  const handlePreset = (preset: typeof presets[0]) => {
    setWidth(preset.w);
    setHeight(preset.h);
    setRatio(preset.ratio);
    setDimensions({ w: preset.w, h: preset.h, unit });
  };

  const calculateRatio = (w: number, h: number): string => {
    const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));
    const divisor = gcd(w, h);
    return `${w / divisor}:${h / divisor}`;
  };

  const handleApply = () => {
    const ratio = calculateRatio(width, height);
    setRatio(ratio);
    setDimensions({ w: width, h: height, unit });
  };

  const handleSkip = () => {
    if (editMode) {
      setStepIndex(3);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-4 justify-center">
        {presets.map((preset) => (
          <button
            key={preset.label}
            onClick={() => handlePreset(preset)}
            className="flex flex-col items-center gap-2 p-4 md:p-6 rounded-2xl bg-white/70 hover:bg-white/90 transition-all active:scale-95 hover:scale-105 shadow-lg"
          >
            <span className="text-3xl md:text-4xl">
              {preset.label === "Square" ? "⬜" : preset.label === "Wide" ? "▭" : "▯"}
            </span>
            <span className="font-semibold text-text text-sm md:text-base">{preset.label}</span>
          </button>
        ))}
      </div>
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row gap-2 items-center">
          <input
            type="number"
            value={width}
            onChange={(e) => setWidth(Number(e.target.value))}
            className="flex-1 w-full sm:w-auto p-3 rounded-2xl border-2 border-gray-200 bg-white/80 focus:outline-none focus:border-primary text-base md:text-lg"
            placeholder="Width"
          />
          <input
            type="number"
            value={height}
            onChange={(e) => setHeight(Number(e.target.value))}
            className="flex-1 w-full sm:w-auto p-3 rounded-2xl border-2 border-gray-200 bg-white/80 focus:outline-none focus:border-primary text-base md:text-lg"
            placeholder="Height"
          />
          <button
            onClick={() => setUnit(unit === "px" ? "cm" : "px")}
            className="w-full sm:w-auto px-4 py-3 rounded-2xl bg-primary/20 text-primary font-semibold hover:bg-primary/30 transition-colors"
          >
            {unit}
          </button>
        </div>
        <button
          onClick={handleApply}
          className="w-full py-3 bg-primary text-white rounded-full font-semibold hover:bg-primary/90 transition-all active:scale-95"
        >
          Apply Dimensions
        </button>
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
