"use client";

import { useStudioStore } from "../../store/useStudioStore";
import { useAssetPersistence } from "../../hooks/useAssetPersistence";
import { MagicUploader } from "../MagicUploader";
import { ImageGallery } from "../ImageGallery";

interface AssetSetupProps {
  projectId: string;
  onComplete: () => void;
  onNext: () => void;
  onPrevious: () => void;
}

export const AssetSetup = ({
  projectId,
  onComplete,
  onNext,
  onPrevious,
}: AssetSetupProps) => {
  const { metadata, updateAssetLabel, updateAssetIntent, updateAssetInsight, removeAsset } =
    useStudioStore();

  // Auto-save assets to database when they change
  useAssetPersistence(projectId);

  // Filter out processed assets and blueprint assets - they should only appear as outputs
  const originalAssets = metadata.assets.filter(
    (asset) => asset.assetType !== "PROCESSED_NO_BG" && asset.assetType !== "DESIGN_BLUEPRINT"
  );

  const handleContinue = () => {
    // Validate that at least one asset is uploaded
    if (originalAssets.length === 0) {
      alert("Please upload at least one asset");
      return;
    }

    onComplete();
    onNext();
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-text mb-2">Asset Setup</h2>
        <p className="text-text/60">
          Upload and categorize your reference images. Main Subject vs Reference.
        </p>
      </div>

      <div className="bg-white/70 backdrop-blur-md rounded-2xl p-6 space-y-6">
        <div>
          <h3 className="text-lg font-semibold text-text mb-4">
            Upload Images
          </h3>
          <MagicUploader />
        </div>

        {originalAssets.length > 0 && (
          <div>
            <h3 className="text-lg font-semibold text-text mb-4">
              Categorize Assets ({originalAssets.length} uploaded)
            </h3>
            <ImageGallery
              assets={originalAssets}
              onRemove={async (id) => await removeAsset(id)}
              onUpdateLabel={updateAssetLabel}
              onUpdateIntent={updateAssetIntent}
              onUpdateInsight={updateAssetInsight}
            />
          </div>
        )}
      </div>

      <div className="flex justify-between pt-4">
        <button
          onClick={onPrevious}
          className="px-6 py-2 rounded-xl border-2 border-gray-200 text-text font-medium hover:bg-gray-50 transition-colors"
        >
          Previous
        </button>
        <button
          onClick={handleContinue}
          disabled={originalAssets.length === 0}
          className="px-6 py-2 rounded-xl bg-primary text-white font-semibold hover:bg-primary/90 transition-colors shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Continue
        </button>
      </div>
    </div>
  );
};
