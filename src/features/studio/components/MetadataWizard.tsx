"use client";

import { ArrowLeft, X, Check } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useStudioStore } from "../store/useStudioStore";
import { CategoryPicker } from "./CategoryPicker";
import { SocialPlatformGrid } from "./SocialPlatformGrid";
import { PrintPlatformGrid } from "./PrintPlatformGrid";
import { DimensionInput } from "./DimensionInput";
import { PlatformTypePicker } from "./PlatformTypePicker";
import { FontVibePicker } from "./FontVibePicker";
import { ReadyToLenga } from "./ReadyToLenga";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";

export const MetadataWizard = () => {
  const { showWizard, stepIndex, goBack, metadata, setShowWizard, editMode, setStepIndex, setEditMode } = useStudioStore();

  const canGoBack = stepIndex > 0;
  const getTitle = () => {
    if (editMode) {
      if (stepIndex === 0) return "Edit Category";
      if (stepIndex === 1) {
        if (metadata.category === "social") return "Edit Platform";
        if (metadata.category === "print") return "Edit Print Size";
        return "Edit Dimensions";
      }
      if (stepIndex === 2) {
        return `Edit ${metadata.platform} Format`;
      }
      if (stepIndex === 3) {
        return "Edit Fonts";
      }
      return "Review Changes";
    }
    if (stepIndex === 0) return "What are we making today?";
    if (stepIndex === 1) {
      if (metadata.category === "social") return "Choose your platform";
      if (metadata.category === "print") return "Choose your print size";
      return "Choose your size";
    }
    if (stepIndex === 2) {
      return `Choose your ${metadata.platform} format`;
    }
    if (stepIndex === 3) {
      return "Pick your font vibe";
    }
    return "Ready to create!";
  };

  const isFontStep = stepIndex === 3;

  // Map step index to label
  const getStepLabel = (step: number): string | null => {
    if (step === 0) return "Category";
    if (step === 1) {
      if (metadata.category === "social") return "Platform";
      if (metadata.category === "print") return "Size";
      if (metadata.category === "custom") return "Dimensions";
      return null;
    }
    if (step === 2) {
      if (metadata.category === "social" && metadata.platform) return "Format";
      return null;
    }
    if (step === 3) return "Fonts";
    if (step === 4) return "Review";
    return null;
  };

  // Get all available step labels for current category
  const getStepLabels = () => {
    const labels: Array<{ index: number; label: string }> = [];
    for (let i = 0; i <= 4; i++) {
      const label = getStepLabel(i);
      if (label) {
        labels.push({ index: i, label });
      }
    }
    return labels;
  };

  const stepLabels = getStepLabels();

  // Check if step has value
  const stepHasValue = (step: number) => {
    if (step === 0) return !!metadata.category;
    if (step === 1) {
      if (metadata.category === "social" || metadata.category === "print") return !!metadata.platform;
      if (metadata.category === "custom") return !!metadata.dimensions;
      return false;
    }
    if (step === 2) return !!metadata.type;
    if (step === 3) return !!(metadata.primaryFont && metadata.secondaryFont);
    return false;
  };

  const handleStepClick = (targetStep: number) => {
    if (editMode) {
      setStepIndex(targetStep);
    }
  };

  const handleClose = () => {
    if (editMode) {
      setEditMode(false);
    }
    setShowWizard(false);
  };

  return (
    <Sheet open={showWizard} onOpenChange={(open) => {
      if (!open) handleClose();
    }}>
      <SheetContent
        side="left"
        className={`p-0 w-full sm:w-[90vw] md:w-[500px] lg:w-[600px] ${isFontStep ? "lg:w-[700px]" : ""}`}
        onInteractOutside={(e) => e.preventDefault()}
        onEscapeKeyDown={(e) => e.preventDefault()}
      >
        <SheetHeader className="relative pb-4 md:pb-6 flex-shrink-0 border-b border-gray-200 px-4 md:px-6 pt-4 md:pt-6">
          <div className="flex items-center gap-4">
            {canGoBack && (
              <button
                onClick={goBack}
                className="w-10 h-10 rounded-full bg-white/70 hover:bg-white/90 flex items-center justify-center transition-all active:scale-95 shadow-lg flex-shrink-0"
              >
                <ArrowLeft className="w-5 h-5 text-text" />
              </button>
            )}
            <SheetTitle className="text-xl md:text-2xl font-bold text-text flex-1">
              {getTitle()}
            </SheetTitle>
            <button
              onClick={handleClose}
              className="w-10 h-10 rounded-full bg-white/70 hover:bg-white/90 flex items-center justify-center transition-all active:scale-95 shadow-lg flex-shrink-0"
            >
              <X className="w-5 h-5 text-text" />
            </button>
          </div>
          {editMode && (
            <div className="mt-4 flex items-center gap-2 overflow-x-auto pb-2">
              {stepLabels.map(({ index, label }) => {
                const hasValue = stepHasValue(index);
                const isActive = stepIndex === index;
                return (
                  <button
                    key={index}
                    onClick={() => handleStepClick(index)}
                    className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium transition-all whitespace-nowrap ${
                      isActive
                        ? "bg-primary text-white shadow-lg"
                        : hasValue
                        ? "bg-primary/20 text-primary"
                        : "bg-gray-100 text-gray-500"
                    } ${editMode ? "cursor-pointer hover:scale-105" : "cursor-default"}`}
                  >
                    {hasValue && !isActive && <Check className="w-3 h-3" />}
                    <span>{label}</span>
                  </button>
                );
              })}
            </div>
          )}
        </SheetHeader>
        <div className="flex-1 overflow-y-auto px-6 md:px-8 lg:px-10 pb-6 md:pb-8 min-h-0 overflow-x-hidden">
          <AnimatePresence mode="wait">
            {stepIndex === 0 && (
              <motion.div
                key="category"
                initial={{ opacity: 0, x: -50 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 50 }}
                transition={{ duration: 0.3 }}
              >
                <CategoryPicker editMode={editMode} />
              </motion.div>
            )}
            {stepIndex === 1 && metadata.category === "social" && (
              <motion.div
                key="social"
                initial={{ opacity: 0, x: 50 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -50 }}
                transition={{ duration: 0.3 }}
              >
                <SocialPlatformGrid editMode={editMode} />
              </motion.div>
            )}
            {stepIndex === 1 && metadata.category === "print" && (
              <motion.div
                key="print"
                initial={{ opacity: 0, x: 50 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -50 }}
                transition={{ duration: 0.3 }}
              >
                <PrintPlatformGrid editMode={editMode} />
              </motion.div>
            )}
            {stepIndex === 1 && metadata.category === "custom" && (
              <motion.div
                key="dimensions"
                initial={{ opacity: 0, x: 50 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -50 }}
                transition={{ duration: 0.3 }}
              >
                <DimensionInput editMode={editMode} />
              </motion.div>
            )}
            {stepIndex === 2 && metadata.category === "social" && metadata.platform && (
              <motion.div
                key="type"
                initial={{ opacity: 0, x: 50 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -50 }}
                transition={{ duration: 0.3 }}
              >
                <PlatformTypePicker editMode={editMode} />
              </motion.div>
            )}
            {stepIndex === 3 && (
              <motion.div
                key="fonts"
                initial={{ opacity: 0, x: 50 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -50 }}
                transition={{ duration: 0.3 }}
              >
                <FontVibePicker editMode={editMode} />
              </motion.div>
            )}
            {stepIndex === 4 && (
              <motion.div
                key="confirm"
                initial={{ opacity: 0, x: 50 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -50 }}
                transition={{ duration: 0.3 }}
              >
                <ReadyToLenga editMode={editMode} />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </SheetContent>
    </Sheet>
  );
};
