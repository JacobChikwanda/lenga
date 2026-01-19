"use client";

import { useState } from "react";
import { X, ChevronDown, Scissors } from "lucide-react";
import { Asset, useStudioStore } from "../store/useStudioStore";
import { ASSET_ROLE_OPTIONS, AssetIntent } from "../lib/assetRoles";

interface AssetThumbnailProps {
  asset: Asset;
  editingId: string | null;
  editValue: string;
  onEditChange: (value: string) => void;
  onStartEdit: () => void;
  onSaveEdit: () => void;
  onRemove: () => void;
}

export const AssetThumbnail = ({
  asset,
  editingId,
  editValue,
  onEditChange,
  onStartEdit,
  onSaveEdit,
  onRemove,
}: AssetThumbnailProps) => {
  const [showReason, setShowReason] = useState(false);
  const { updateAssetIntent } = useStudioStore();

  const handleIntentSelect = (intent: AssetIntent) => {
    updateAssetIntent(asset.id, intent);
    setShowReason(false);
  };

  const currentRole = ASSET_ROLE_OPTIONS.find((o) => o.value === asset.intent);

  const imageSrc = asset.file 
    ? URL.createObjectURL(asset.file)
    : asset.filePath || "";

  return (
    <div className="relative flex-shrink-0">
      <div className="relative">
        <img
          src={imageSrc}
          alt={asset.label}
          className="w-20 h-20 object-cover rounded-xl cursor-pointer"
          onClick={() => setShowReason(!showReason)}
        />
        <button
          onClick={(e) => {
            e.stopPropagation();
            onRemove();
          }}
          className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600 transition-colors z-10"
        >
          <X className="w-4 h-4" />
        </button>
        {showReason && (
          <div className="absolute bottom-0 left-0 right-0 bg-black/90 rounded-b-xl p-1 z-20">
            <div className="flex flex-col gap-1">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setShowReason(false);
                }}
                className="text-xs text-white/70 flex items-center justify-center gap-1"
              >
                Role: {currentRole ? `${currentRole.label}${asset.intent === "extract_pixel_direct" ? " ✂️" : ""}` : "None"}
                <ChevronDown className="w-3 h-3" />
              </button>
              <div className="flex flex-wrap gap-1">
                {ASSET_ROLE_OPTIONS.map((option) => (
                  <button
                    key={option.value}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleIntentSelect(option.value);
                    }}
                    className={`flex-1 px-2 py-1 text-xs rounded transition-colors flex items-center justify-center gap-1 ${
                      asset.intent === option.value
                        ? option.value === "extract_pixel_direct"
                          ? "bg-emerald-500 text-white"
                          : "bg-primary text-white"
                        : "bg-white/20 text-white hover:bg-white/30"
                    }`}
                  >
                    {option.value === "extract_pixel_direct" && <Scissors className="w-3 h-3" />}
                    {option.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
      {editingId === asset.id ? (
        <div className="absolute bottom-0 left-0 right-0 bg-black/80 rounded-b-xl p-1 mt-1">
          <input
            type="text"
            value={editValue}
            onChange={(e) => onEditChange(e.target.value)}
            onBlur={onSaveEdit}
            onKeyDown={(e) => e.key === "Enter" && onSaveEdit()}
            className="w-full px-2 py-1 text-xs text-white bg-transparent border-none outline-none"
            autoFocus
          />
        </div>
      ) : (
        <button
          onClick={onStartEdit}
          className="absolute -bottom-6 left-0 right-0 bg-black/80 text-white text-xs py-1 rounded-b-xl hover:bg-black/90 transition-colors flex items-center justify-center gap-1"
        >
          {asset.label}
        </button>
      )}
    </div>
  );
};
