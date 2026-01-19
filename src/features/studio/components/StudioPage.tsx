"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Upload, Download, FileText } from "lucide-react";
import { useStudioStore } from "../store/useStudioStore";
import { StudioModeFullscreen } from "./StudioModeFullscreen";
import { AssetViewerFullscreen } from "./AssetViewerFullscreen";
import { DescriptionCard } from "./DescriptionCard";
import { useDescriptionPersistence } from "../hooks/useDescriptionPersistence";
import { useAssetPersistence } from "../hooks/useAssetPersistence";
import { MetadataWizard } from "./MetadataWizard";

type WorkflowStep = "description" | "studio" | "asset";

interface StudioPageProps {
  projectGeneratedImageUri?: string | null;
}

export const StudioPage = ({ projectGeneratedImageUri }: StudioPageProps = {}) => {
  const { metadata, currentProjectId, setDescription } = useStudioStore();
  const [activeStep, setActiveStep] = useState<WorkflowStep | null>(null);
  const [generatedAsset, setGeneratedAsset] = useState<string | null>(null);

  // Load existing generated image from project when available
  useEffect(() => {
    if (projectGeneratedImageUri && !generatedAsset) {
      setGeneratedAsset(projectGeneratedImageUri);
    }
  }, [projectGeneratedImageUri, generatedAsset]);

  // Auto-save disabled - save only on explicit button clicks
  // useDescriptionPersistence(currentProjectId);
  // useAssetPersistence(currentProjectId);

  const description = metadata.description || "";
  const hasDescription = description.trim().length > 0;
  const hasStudioData = hasDescription && (metadata.assets.length > 0 || metadata.category);

  return (
    <>
      <MetadataWizard />
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Card 0: Description */}
        <motion.div
          whileHover={{ y: -4, scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => setActiveStep("description")}
          className="bg-white/70 backdrop-blur-md rounded-3xl p-8 shadow-2xl cursor-pointer transition-all border-2 border-transparent hover:border-primary"
        >
          <div className="flex flex-col items-center text-center space-y-4">
            <div className="w-16 h-16 rounded-full bg-primary/20 flex items-center justify-center">
              <FileText className="w-8 h-8 text-primary" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-text mb-2">Description</h3>
              <p className="text-sm text-text/60">
                Describe what you're building
              </p>
            </div>
            {hasDescription && (
              <div className="px-3 py-1 bg-primary/10 text-primary text-xs font-medium rounded-full">
                Ready
              </div>
            )}
          </div>
        </motion.div>

        {/* Card 1: Studio Mode */}
        <motion.div
          whileHover={hasDescription ? { y: -4, scale: 1.02 } : {}}
          whileTap={hasDescription ? { scale: 0.98 } : {}}
          onClick={() => hasDescription && setActiveStep("studio")}
          className={`bg-white/70 backdrop-blur-md rounded-3xl p-8 shadow-2xl transition-all border-2 ${
            hasDescription
              ? "cursor-pointer border-transparent hover:border-primary"
              : "opacity-50 cursor-not-allowed border-gray-200"
          }`}
        >
          <div className="flex flex-col items-center text-center space-y-4">
            <div className={`w-16 h-16 rounded-full flex items-center justify-center ${
              hasDescription ? "bg-primary/20" : "bg-gray-200"
            }`}>
              <Upload className={`w-8 h-8 ${hasDescription ? "text-primary" : "text-gray-400"}`} />
            </div>
            <div>
              <h3 className="text-xl font-bold text-text mb-2">Studio Mode</h3>
              <p className="text-sm text-text/60">
                Upload & categorize your reference images
              </p>
            </div>
            {!hasDescription && (
              <p className="text-xs text-text/40">Complete Description first</p>
            )}
            {hasDescription && hasStudioData && (
              <div className="px-3 py-1 bg-primary/10 text-primary text-xs font-medium rounded-full">
                {metadata.assets.length} image{metadata.assets.length !== 1 ? 's' : ''}
              </div>
            )}
          </div>
        </motion.div>

        {/* Card 2: Asset */}
        <motion.div
          whileHover={generatedAsset ? { y: -4, scale: 1.02 } : {}}
          whileTap={generatedAsset ? { scale: 0.98 } : {}}
          onClick={() => generatedAsset && setActiveStep("asset")}
          className={`bg-white/70 backdrop-blur-md rounded-3xl p-8 shadow-2xl transition-all border-2 ${
            generatedAsset
              ? "cursor-pointer border-transparent hover:border-primary"
              : "opacity-50 cursor-not-allowed border-gray-200"
          }`}
        >
          <div className="flex flex-col items-center text-center space-y-4">
            <div className={`w-16 h-16 rounded-full flex items-center justify-center ${
              generatedAsset ? "bg-primary/20" : "bg-gray-200"
            }`}>
              <Download className={`w-8 h-8 ${generatedAsset ? "text-primary" : "text-gray-400"}`} />
            </div>
            <div>
              <h3 className="text-xl font-bold text-text mb-2">Asset</h3>
              <p className="text-sm text-text/60">
                View & download your creation
              </p>
            </div>
            {!generatedAsset && (
              <p className="text-xs text-text/40">No asset available</p>
            )}
          </div>
        </motion.div>
      </div>

      {/* Fullscreen Modals */}
      {activeStep === "description" && (
        <DescriptionCard
          description={description}
          onDescriptionChange={(desc) => setDescription(desc)}
          onClose={() => setActiveStep(null)}
          onContinue={() => setActiveStep(null)}
        />
      )}
      {activeStep === "studio" && (
        <StudioModeFullscreen
          onClose={() => setActiveStep(null)}
          onContinue={() => setActiveStep(null)}
        />
      )}
      {activeStep === "asset" && generatedAsset && (
        <AssetViewerFullscreen
          assetUrl={generatedAsset}
          onClose={() => setActiveStep(null)}
        />
      )}
    </>
  );
};
