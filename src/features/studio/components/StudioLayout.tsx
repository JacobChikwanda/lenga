"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Settings,
  Upload,
  Eye,
  Box,
  GitMerge,
  Monitor,
  Download,
  ChevronLeft,
  X,
  Check,
  Lock,
} from "lucide-react";
import { useStudioStore } from "../store/useStudioStore";
import { useStudioStepNavigation } from "../hooks/useStudioStepNavigation";
import { useProject } from "@/features/dashboard/hooks/useProjects";
import {
  ProjectSetup,
  AssetSetup,
  InspectionView,
  PlaceholderCalculation,
  MergeStudio,
  DesignPreview,
  ExportCenter,
} from "./steps";

const STEPS = [
  { id: 1, label: "Project Setup", icon: Settings, key: "projectSetup" },
  { id: 2, label: "Asset Setup", icon: Upload, key: "assetSetup" },
  { id: 3, label: "Inspection", icon: Eye, key: "inspection" },
  { id: 4, label: "Placeholders", icon: Box, key: "placeholders" },
  { id: 5, label: "Merge Studio", icon: GitMerge, key: "merge" },
  { id: 6, label: "Preview", icon: Monitor, key: "preview" },
  { id: 7, label: "Export", icon: Download, key: "export" },
];

interface StudioLayoutProps {
  projectId: string;
  project?: any; // Optional project prop to avoid duplicate queries
}

export const StudioLayout = ({ projectId, project: projectProp }: StudioLayoutProps) => {
  const router = useRouter();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false); // Visible by default on desktop
  const { currentProjectId } = useStudioStore();
  // Only fetch project if not provided as prop (prevents duplicate queries)
  const { data: fetchedProject } = useProject(projectId);
  const project = projectProp || fetchedProject;
  const {
    currentStep,
    completedSteps,
    goToStep,
    nextStep,
    previousStep,
    isStepCompleted,
    isStepLocked,
    canNavigateToStep,
    completeStep,
  } = useStudioStepNavigation({ projectId, project });

  const projectName = project?.name || "Untitled Project";

  const handleStepClick = (stepId: number) => {
    if (canNavigateToStep(stepId)) {
      goToStep(stepId);
    }
  };

  const handleExitStudio = () => {
    router.push("/dashboard/projects");
  };

  // Get the active step component
  const renderActiveStep = () => {
    const stepProps = {
      projectId,
      onComplete: () => completeStep(currentStep),
      onNext: nextStep,
      onPrevious: previousStep,
    };

    switch (currentStep) {
      case 1:
        return <ProjectSetup {...stepProps} />;
      case 2:
        return <AssetSetup {...stepProps} />;
      case 3:
        return <InspectionView {...stepProps} />;
      case 4:
        return <PlaceholderCalculation {...stepProps} />;
      case 5:
        return <MergeStudio {...stepProps} />;
      case 6:
        return <DesignPreview {...stepProps} />;
      case 7:
        return <ExportCenter {...stepProps} />;
      default:
        return (
          <div className="flex items-center justify-center h-full">
            <p className="text-text/60">Invalid step</p>
          </div>
        );
    }
  };

  return (
    <div className="flex h-full w-full bg-gradient-to-br from-primary/5 via-white to-primary/5 overflow-hidden relative">
      {/* Desktop Sidebar - Collapsible on sm and up */}
      <div className="hidden sm:block">
        <AnimatePresence>
          {!sidebarCollapsed && (
            <motion.div
              key="desktop-sidebar"
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: 280, opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              transition={{ duration: 0.2, ease: "easeInOut" }}
              className="h-full bg-white/80 backdrop-blur-md border-r border-gray-200 flex flex-col shrink-0 overflow-hidden"
            >
            {/* Sidebar Header */}
            <div className="p-4 border-b border-gray-200">
              <h2 className="text-lg font-bold text-text">Studio</h2>
            </div>

            {/* Step List */}
            <div className="flex-1 overflow-y-auto p-4 space-y-2">
              {STEPS.map((step) => {
                const Icon = step.icon;
                const isCompleted = isStepCompleted(step.id);
                const isLocked = isStepLocked(step.id);
                const isActive = currentStep === step.id;
                const canNavigate = canNavigateToStep(step.id);

                return (
                  <button
                    key={step.id}
                    onClick={() => handleStepClick(step.id)}
                    disabled={!canNavigate}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all text-left ${
                      isActive
                        ? "bg-primary text-white shadow-lg"
                        : canNavigate
                        ? "bg-white/70 hover:bg-white text-text"
                        : "bg-gray-100 text-gray-400 cursor-not-allowed"
                    }`}
                  >
                    <div className="flex-shrink-0">
                      {isCompleted ? (
                        <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center">
                          <Check className="w-5 h-5 text-primary" />
                        </div>
                      ) : isLocked ? (
                        <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center">
                          <Lock className="w-4 h-4 text-gray-400" />
                        </div>
                      ) : (
                        <div
                          className={`w-8 h-8 rounded-full flex items-center justify-center ${
                            isActive
                              ? "bg-white/20"
                              : "bg-primary/10"
                          }`}
                        >
                          <Icon
                            className={`w-5 h-5 ${
                              isActive ? "text-white" : "text-primary"
                            }`}
                          />
                        </div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium">{step.label}</div>
                      <div className="text-xs opacity-70">Step {step.id}</div>
                    </div>
                  </button>
                );
              })}
            </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Mobile Menu Button - Only show on mobile when sidebar is collapsed */}
      {sidebarCollapsed && (
        <button
          onClick={() => setSidebarCollapsed(false)}
          className="sm:hidden absolute left-4 top-1/2 -translate-y-1/2 z-10 p-2 bg-white/90 backdrop-blur-md rounded-full shadow-lg hover:bg-white transition-colors"
        >
          <ChevronLeft className="w-5 h-5 text-text rotate-180" />
        </button>
      )}
      
      {/* Mobile Sidebar Overlay */}
      {!sidebarCollapsed && (
        <div 
          className="sm:hidden fixed inset-0 bg-black/50 z-40"
          onClick={() => setSidebarCollapsed(true)}
        />
      )}
      
      {/* Mobile Sidebar */}
      {!sidebarCollapsed && (
        <motion.div
          initial={{ x: -280 }}
          animate={{ x: 0 }}
          exit={{ x: -280 }}
          transition={{ duration: 0.2 }}
          className="sm:hidden fixed left-0 top-0 bottom-0 w-64 bg-white/95 backdrop-blur-md border-r border-gray-200 flex flex-col z-50"
        >
          {/* Sidebar Header */}
          <div className="p-4 border-b border-gray-200 flex items-center justify-between">
            <h2 className="text-lg font-bold text-text">Studio</h2>
            <button
              onClick={() => setSidebarCollapsed(true)}
              className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors"
            >
              <ChevronLeft className="w-5 h-5 text-text" />
            </button>
          </div>

          {/* Step List */}
          <div className="flex-1 overflow-y-auto p-4 space-y-2">
            {STEPS.map((step) => {
              const Icon = step.icon;
              const isCompleted = isStepCompleted(step.id);
              const isLocked = isStepLocked(step.id);
              const isActive = currentStep === step.id;
              const canNavigate = canNavigateToStep(step.id);

              return (
                <button
                  key={step.id}
                  onClick={() => {
                    handleStepClick(step.id);
                    setSidebarCollapsed(true); // Close on mobile after selection
                  }}
                  disabled={!canNavigate}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all text-left ${
                    isActive
                      ? "bg-primary text-white shadow-lg"
                      : canNavigate
                      ? "bg-white/70 hover:bg-white text-text"
                      : "bg-gray-100 text-gray-400 cursor-not-allowed"
                  }`}
                >
                  <div className="shrink-0">
                    {isCompleted ? (
                      <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center">
                        <Check className="w-5 h-5 text-primary" />
                      </div>
                    ) : isLocked ? (
                      <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center">
                        <Lock className="w-4 h-4 text-gray-400" />
                      </div>
                    ) : (
                      <div
                        className={`w-8 h-8 rounded-full flex items-center justify-center ${
                          isActive
                            ? "bg-white/20"
                            : "bg-primary/10"
                        }`}
                      >
                        <Icon
                          className={`w-5 h-5 ${
                            isActive ? "text-white" : "text-primary"
                          }`}
                        />
                      </div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium">{step.label}</div>
                    <div className="text-xs opacity-70">Step {step.id}</div>
                  </div>
                </button>
              );
            })}
          </div>
        </motion.div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top Bar */}
        <div className="bg-white/80 backdrop-blur-md border-b border-gray-200 px-4 sm:px-6 py-3 sm:py-4 flex items-center justify-between flex-shrink-0">
          <div className="min-w-0 flex-1 flex items-center gap-3">
            <button
              onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
              className="p-2 rounded-full bg-white/70 backdrop-blur-md hover:bg-white/90 transition-all hover:scale-105 active:scale-95 shadow-lg flex-shrink-0"
              aria-label="Toggle sidebar"
            >
              <ChevronLeft className={`w-4 h-4 sm:w-5 sm:h-5 text-text transition-transform duration-200 ${sidebarCollapsed ? 'rotate-180' : ''}`} />
            </button>
            <div className="min-w-0 flex-1">
              <h1 className="text-lg sm:text-xl font-bold text-text truncate">{projectName}</h1>
              <p className="text-xs sm:text-sm text-text/60">
                Step {currentStep} of {STEPS.length}
              </p>
            </div>
          </div>
          <button
            onClick={handleExitStudio}
            className="flex items-center gap-2 px-3 sm:px-4 py-2 rounded-xl bg-white hover:bg-gray-50 text-text font-medium transition-colors shadow-sm flex-shrink-0 ml-2"
          >
            <X className="w-4 h-4" />
            <span className="hidden sm:inline">Exit Studio</span>
          </button>
        </div>

        {/* Step Content */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentStep}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.2 }}
            >
              {renderActiveStep()}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};
