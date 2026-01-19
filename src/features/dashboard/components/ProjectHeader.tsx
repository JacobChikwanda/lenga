"use client";

import { ArrowLeft, Settings } from "lucide-react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { useStudioStore } from "@/features/studio/store/useStudioStore";
import { useProject } from "../hooks/useProjects";
import { getProjectMetadata } from "@/lib/metadata-helpers";

interface ProjectHeaderProps {
  projectName: string;
  projectId?: string;
}

export const ProjectHeader = ({ projectName, projectId }: ProjectHeaderProps) => {
  const router = useRouter();
  const { setShowWizard, setEditMode, setStepIndex } = useStudioStore();
  const { data: project } = useProject(projectId || "");

  const projectMetadata = project ? getProjectMetadata(project) : null;

  const handleEditMetadata = () => {
    if (projectMetadata?.wizardComplete) {
      setEditMode(true);
      setStepIndex(0);
      setShowWizard(true);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex items-center justify-between gap-2 sm:gap-4 w-full"
    >
      <div className="flex items-center gap-2 sm:gap-4 min-w-0 flex-1">
        <button
          onClick={() => router.push("/dashboard/projects")}
          className="p-2 rounded-full bg-white/70 backdrop-blur-md hover:bg-white/90 transition-all hover:scale-105 active:scale-95 shadow-lg flex-shrink-0"
          aria-label="Back to projects"
        >
          <ArrowLeft className="w-4 h-4 sm:w-5 sm:h-5 text-text" />
        </button>
        <h1 className="text-xl sm:text-2xl md:text-3xl font-bold text-white drop-shadow-lg truncate">
          {projectName}
        </h1>
      </div>
      {projectMetadata?.wizardComplete && (
        <button
          onClick={handleEditMetadata}
          className="flex items-center gap-1 sm:gap-2 px-3 sm:px-4 py-2 rounded-full bg-white/70 backdrop-blur-md hover:bg-white/90 transition-all hover:scale-105 active:scale-95 shadow-lg text-text font-medium flex-shrink-0"
        >
          <Settings className="w-4 h-4" />
          <span className="text-xs sm:text-sm hidden sm:inline">Edit Metadata</span>
        </button>
      )}
    </motion.div>
  );
};
