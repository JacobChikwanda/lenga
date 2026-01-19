"use client";

import { useState, useEffect } from "react";
import { X, Scissors } from "lucide-react";
import { Asset } from "../store/useStudioStore";
import { ASSET_ROLE_OPTIONS, AssetIntent } from "../lib/assetRoles";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";

interface AssetMetadataModalProps {
  asset: Asset;
  open: boolean;
  onClose: () => void;
  onUpdateLabel: (label: string) => void;
  onUpdateIntent: (intent: AssetIntent | undefined) => void;
  onUpdateInsight: (insight: string) => void;
}

export const AssetMetadataModal = ({
  asset,
  open,
  onClose,
  onUpdateLabel,
  onUpdateIntent,
  onUpdateInsight,
}: AssetMetadataModalProps) => {
  const [label, setLabel] = useState(asset.label);
  const [intent, setIntent] = useState<AssetIntent | undefined>(asset.intent);
  const [insight, setInsight] = useState(asset.insight || "");

  useEffect(() => {
    setLabel(asset.label);
    setIntent(asset.intent);
    setInsight(asset.insight || "");
  }, [asset]);

  const handleSave = () => {
    if (label !== asset.label) {
      onUpdateLabel(label);
    }
    if (intent !== asset.intent) {
      onUpdateIntent(intent);
    }
    if (insight !== (asset.insight || "")) {
      onUpdateInsight(insight);
    }
    onClose();
  };

  return (
    <Sheet open={open} onOpenChange={onClose}>
      <SheetContent
        side="left"
        className="p-0 w-full sm:w-[90vw] md:w-[450px]"
        onInteractOutside={(e) => e.preventDefault()}
        onEscapeKeyDown={(e) => e.preventDefault()}
      >
        <SheetHeader className="relative pb-4 md:pb-6 flex-shrink-0 border-b border-gray-200 px-4 md:px-6 pt-4 md:pt-6">
          <div className="flex items-center gap-4">
            <SheetTitle className="text-xl md:text-2xl font-bold text-text flex-1">
              Edit Image
            </SheetTitle>
            <button
              onClick={onClose}
              className="w-10 h-10 rounded-full bg-white/70 hover:bg-white/90 flex items-center justify-center transition-all active:scale-95 shadow-lg flex-shrink-0"
            >
              <X className="w-5 h-5 text-text" />
            </button>
          </div>
        </SheetHeader>
        <div className="flex-1 overflow-y-auto px-4 md:px-6 pb-4 md:pb-6 min-h-0">
          <div className="space-y-6 pt-4">
            <div className="relative aspect-square rounded-2xl overflow-hidden bg-gray-100 border-2 border-gray-200">
              <img
                src={asset.filePath || (asset.file ? URL.createObjectURL(asset.file) : '')}
                alt={asset.label}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="space-y-6">
              <div>
                <label className="block text-base font-semibold text-text mb-3">
                  Add a name (optional) ✏️
                </label>
                <input
                  type="text"
                  value={label}
                  onChange={(e) => setLabel(e.target.value)}
                  placeholder="e.g., My cool design"
                  className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-primary focus:outline-none transition-colors text-base"
                />
                <p className="text-xs text-text/50 mt-2">
                  Give your image a friendly name
                </p>
              </div>
              <div>
                <label className="block text-base font-semibold text-text mb-3">
                  What's this for? (optional) 🤔
                </label>
                <div className="grid grid-cols-1 gap-3">
                  {ASSET_ROLE_OPTIONS.map((option) => {
                    const isExtract = option.value === "extract_pixel_direct";
                    const isSelected = intent === option.value;
                    return (
                      <button
                        key={option.value}
                        onClick={() => setIntent(intent === option.value ? undefined : option.value)}
                        className={`p-4 rounded-xl border-2 transition-all text-left ${
                          isSelected
                            ? isExtract
                              ? "border-emerald-500 bg-emerald-50 shadow-md scale-[1.02]"
                              : "border-primary bg-primary/10 shadow-md scale-[1.02]"
                            : "border-gray-200 hover:border-gray-300 bg-white"
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          {isExtract ? (
                            <Scissors className="w-8 h-8 text-emerald-600" />
                          ) : (
                            <span className="text-3xl">{option.emoji}</span>
                          )}
                          <div className="flex-1">
                            <div className={`font-semibold text-base ${
                              isSelected
                                ? isExtract
                                  ? "text-emerald-600"
                                  : "text-primary"
                                : "text-text"
                            }`}>
                              {option.label}
                            </div>
                            <div className="text-sm text-text/60 mt-1">
                              {option.description}
                            </div>
                          </div>
                          {isSelected && (
                            <div className={`w-6 h-6 rounded-full flex items-center justify-center text-sm font-bold ${
                              isExtract
                                ? "bg-emerald-500 text-white"
                                : "bg-primary text-white"
                            }`}>
                              ✓
                            </div>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
                <p className="text-xs text-text/50 mt-3">
                  Choose what this image helps with (or skip!)
                </p>
              </div>
              <div>
                <label className="block text-base font-semibold text-text mb-3">
                  Add notes or insights (optional) 💡
                </label>
                <textarea
                  value={insight}
                  onChange={(e) => setInsight(e.target.value)}
                  placeholder="e.g., I love the warm colors here, or This layout works great for social posts..."
                  className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-primary focus:outline-none transition-colors text-base min-h-[100px] resize-none"
                  rows={4}
                />
                <p className="text-xs text-text/50 mt-2">
                  Share any thoughts or details about this image
                </p>
              </div>
            </div>
            <div className="flex gap-3 pt-2">
              <button
                onClick={onClose}
                className="flex-1 py-3 rounded-xl border-2 border-gray-200 text-text font-medium hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                className="flex-1 py-3 rounded-xl bg-primary text-white font-semibold hover:bg-primary/90 transition-colors shadow-lg"
              >
                Save ✨
              </button>
            </div>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
};
