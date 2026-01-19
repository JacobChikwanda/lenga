"use client";

import { useStudioStore } from "../store/useStudioStore";
import { ArrowRight } from "lucide-react";

const categories = [
  { id: "social", label: "Social Post", icon: "📱" },
  { id: "print", label: "Print", icon: "🖨️" },
  { id: "product", label: "Product Photo", icon: "📦" },
  { id: "custom", label: "Custom", icon: "✨" },
];

interface CategoryPickerProps {
  editMode?: boolean;
}

export const CategoryPicker = ({ editMode = false }: CategoryPickerProps) => {
  const { metadata, setCategory, setStepIndex } = useStudioStore();

  const handleSkip = () => {
    if (editMode && metadata.category) {
      // Skip to next step based on category
      if (metadata.category === "social" || metadata.category === "print") {
        setStepIndex(1);
      } else if (metadata.category === "custom") {
        setStepIndex(1);
      } else if (metadata.category === "product") {
        setStepIndex(3);
      }
    }
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4 md:gap-6 p-2">
        {categories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setCategory(cat.id)}
            className={`flex flex-col items-center gap-2 p-4 md:p-6 rounded-2xl transition-all active:scale-95 shadow-lg ${
              metadata.category === cat.id
                ? "bg-primary/20 ring-2 ring-primary"
                : "bg-white/70 hover:bg-white/90"
            } hover:scale-105`}
          >
            <span className="text-3xl md:text-4xl">{cat.icon}</span>
            <span className="font-semibold text-text text-sm md:text-base">{cat.label}</span>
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
