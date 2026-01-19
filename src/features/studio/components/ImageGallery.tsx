"use client";

import { useState, useEffect } from "react";
import { X, Edit2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Asset } from "../store/useStudioStore";
import { AssetMetadataModal } from "./AssetMetadataModal";
import { ASSET_ROLES, AssetIntent } from "../lib/assetRoles";

interface ImageGalleryProps {
  assets: Asset[];
  onRemove: (id: string) => void;
  onUpdateLabel: (id: string, label: string) => void;
  onUpdateIntent: (id: string, intent: AssetIntent | undefined) => void;
  onUpdateInsight: (id: string, insight: string) => void;
}

const unassignedConfig = { emoji: "📎", label: "Unassigned", color: "bg-gray-50/80" };

export const ImageGallery = ({
  assets,
  onRemove,
  onUpdateLabel,
  onUpdateIntent,
  onUpdateInsight,
}: ImageGalleryProps) => {
  const [editingAssetId, setEditingAssetId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<AssetIntent | "unassigned" | "all">("all");

  if (assets.length === 0) return null;

  // Group assets by role
  const groupedAssets = assets.reduce((acc, asset) => {
    const role = asset.intent || "unassigned";
    if (!acc[role]) acc[role] = [];
    acc[role].push(asset);
    return acc;
  }, {} as Record<string, Asset[]>);

  const roleOrder: Array<AssetIntent | "unassigned"> = [
    "style",
    "subject",
    "layout",
    "extract_pixel_direct",
    "unassigned",
  ];

  // Get tabs with counts (only show tabs that have assets)
  const tabs = [
    { value: "all" as const, label: "All", emoji: "📸", count: assets.length },
    ...roleOrder
      .filter((role) => (groupedAssets[role] || []).length > 0)
      .map((role) => {
        const config = role === "unassigned" ? unassignedConfig : ASSET_ROLES[role];
        return {
          value: role,
          label: config.label,
          emoji: config.emoji,
          count: groupedAssets[role]?.length || 0,
        };
      }),
  ];

  // Get assets for active tab
  const activeAssets =
    activeTab === "all"
      ? assets
      : groupedAssets[activeTab] || [];

  // Reset to "all" if current tab has no assets
  useEffect(() => {
    if (activeTab !== "all" && activeAssets.length === 0) {
      setActiveTab("all");
    }
  }, [activeTab, activeAssets.length]);

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold text-text">Reference Images</h3>
      
      {/* Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-2 -mx-1 px-1">
        {tabs.map((tab) => (
          <button
            key={tab.value}
            onClick={() => setActiveTab(tab.value)}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl font-medium text-sm whitespace-nowrap transition-all ${
              activeTab === tab.value
                ? tab.value === "extract_pixel_direct"
                  ? "bg-emerald-500 text-white shadow-md"
                  : "bg-primary text-white shadow-md"
                : "bg-white/70 text-text hover:bg-white/90 border border-gray-200"
            }`}
          >
            <span className="text-base">{tab.emoji}</span>
            <span>{tab.label}</span>
            <span
              className={`px-2 py-0.5 rounded-full text-xs ${
                activeTab === tab.value
                  ? "bg-white/20 text-white"
                  : "bg-gray-100 text-text/70"
              }`}
            >
              {tab.count}
            </span>
          </button>
        ))}
      </div>

      {/* Image Grid */}
      <div className="grid grid-cols-4 gap-3">
        <AnimatePresence mode="wait">
          {activeAssets.map((asset) => (
            <motion.div
              key={asset.id}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="relative group"
            >
              <div className="relative aspect-square rounded-xl overflow-hidden bg-gray-100 border-2 border-gray-200 hover:border-primary transition-colors">
                <img
                  src={asset.filePath || (asset.file ? URL.createObjectURL(asset.file) : '')}
                  alt={asset.label}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                <div className="absolute bottom-0 left-0 right-0 p-3 opacity-0 group-hover:opacity-100 transition-opacity">
                  <p className="text-white text-sm font-medium truncate">
                    {asset.label}
                  </p>
                  {asset.insight && (
                    <p className="text-white/70 text-xs mt-1 line-clamp-2">
                      {asset.insight}
                    </p>
                  )}
                </div>
                <button
                  onClick={async () => await onRemove(asset.id)}
                  className="absolute top-2 right-2 bg-red-500 text-white rounded-full p-1.5 hover:bg-red-600 transition-colors opacity-0 group-hover:opacity-100 shadow-lg"
                >
                  <X className="w-4 h-4" />
                </button>
                <button
                  onClick={() => {
                    if (!asset.intent) {
                      onUpdateIntent(asset.id, "style");
                    }
                    setEditingAssetId(asset.id);
                  }}
                  className="absolute top-2 left-2 bg-white/90 text-text rounded-full p-1.5 hover:bg-white transition-colors opacity-0 group-hover:opacity-100 shadow-lg"
                >
                  <Edit2 className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {editingAssetId && (
        <AssetMetadataModal
          asset={assets.find((a) => a.id === editingAssetId)!}
          open={!!editingAssetId}
          onClose={() => setEditingAssetId(null)}
          onUpdateLabel={(label) => {
            onUpdateLabel(editingAssetId, label);
            setEditingAssetId(null);
          }}
          onUpdateIntent={(intent) => {
            onUpdateIntent(editingAssetId, intent);
          }}
          onUpdateInsight={(insight) => {
            onUpdateInsight(editingAssetId, insight);
          }}
        />
      )}
    </div>
  );
};
