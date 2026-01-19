"use client";

import { useState } from "react";
import { X, ChevronDown } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useStudioStore } from "../store/useStudioStore";
import { saveFontSelection } from "../actions/fontActions";
import { loadGoogleFont } from "@/lib/fontUtils";
import { Popover, PopoverTrigger, PopoverContent } from "@/components/ui/popover";
import { fontVariableMap } from "../lib/fonts";
import { cn } from "@/lib/utils";

const googleFonts = [
  "League Spartan", "Montserrat", "Playfair Display", "Lato",
  "Poppins", "Open Sans", "Inter", "Oswald",
  "Roboto", "Raleway", "Nunito", "Source Sans Pro",
];

interface CustomFontPickerProps {
  onClose: () => void;
}

const FontSelect = ({ label, value, onChange, previewText, previewClass }: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  previewText: string;
  previewClass: string;
}) => {
  const [open, setOpen] = useState(false);
  const fontVar = value ? fontVariableMap[value] : "";

  return (
    <div>
      <label className="block text-sm font-medium text-text mb-2">{label}</label>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <button
            type="button"
            className={cn(
              "w-full px-4 py-2 rounded-xl border-2 border-gray-200 focus:border-primary",
              "flex items-center justify-between bg-white hover:bg-gray-50"
            )}
          >
            <span className={cn("text-left", fontVar)}>
              {value || "Select..."}
            </span>
            <ChevronDown className="w-4 h-4 text-gray-400" />
          </button>
        </PopoverTrigger>
        <PopoverContent className="w-[var(--radix-popover-trigger-width)] p-1 max-h-[300px] overflow-y-auto">
          <div className="space-y-1">
            {googleFonts.map((font) => {
              const fontVariable = fontVariableMap[font] || "";
              return (
                <button
                  key={font}
                  type="button"
                  onClick={() => {
                    onChange(font);
                    setOpen(false);
                  }}
                  className={cn(
                    "w-full px-3 py-2 text-left rounded-md hover:bg-gray-100 transition-colors",
                    "flex items-center",
                    value === font && "bg-primary/10"
                  )}
                >
                  <span className={cn("text-sm", fontVariable)}>
                    {font}
                  </span>
                </button>
              );
            })}
          </div>
        </PopoverContent>
      </Popover>
      {value && (
        <div className="mt-3 p-4 bg-white/50 rounded-xl">
          <p className={cn(previewClass, fontVar)} style={{ fontFamily: value }}>
            {previewText}
          </p>
        </div>
      )}
    </div>
  );
};

export const CustomFontPicker = ({ onClose }: CustomFontPickerProps) => {
  const { currentProjectId, setFonts } = useStudioStore();
  const [primaryFont, setPrimaryFont] = useState("");
  const [secondaryFont, setSecondaryFont] = useState("");

  const handleSave = async () => {
    if (!primaryFont || !secondaryFont || !currentProjectId) return;
    loadGoogleFont(primaryFont);
    loadGoogleFont(secondaryFont);
    setFonts(primaryFont, secondaryFont, "Custom");
    await saveFontSelection({
      projectId: currentProjectId,
      primaryFont,
      secondaryFont,
      fontPersonality: "Custom",
    });
    onClose();
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="absolute inset-0 bg-black/50 backdrop-blur-sm"
          onClick={onClose}
        />
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className="relative bg-white rounded-3xl p-6 md:p-8 shadow-2xl max-w-2xl w-full z-10"
        >
          <button
            onClick={onClose}
            className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"
          >
            <X className="w-5 h-5" />
          </button>
          <div className="space-y-6">
            <div>
              <h3 className="text-2xl font-bold text-text mb-2">Choose Custom Fonts</h3>
              <p className="text-sm text-text/60">Select a headline and body font</p>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <FontSelect
                label="Headline Font"
                value={primaryFont}
                onChange={setPrimaryFont}
                previewText="Headline"
                previewClass="text-2xl font-bold"
              />
              <FontSelect
                label="Body Font"
                value={secondaryFont}
                onChange={setSecondaryFont}
                previewText="Body text goes here"
                previewClass="text-sm"
              />
            </div>
            <div className="flex gap-3">
              <button
                onClick={onClose}
                className="flex-1 py-3 rounded-xl border-2 border-gray-200 text-text font-medium hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                disabled={!primaryFont || !secondaryFont}
                className="flex-1 py-3 rounded-xl bg-primary text-white font-semibold hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Save
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
