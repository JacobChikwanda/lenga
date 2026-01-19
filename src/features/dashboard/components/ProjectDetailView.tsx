"use client";

import { useEffect, useRef, useMemo } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { useProject } from "../hooks/useProjects";
import { useStudioStore } from "@/features/studio/store/useStudioStore";
import { useSaveWizardProgress } from "@/features/studio/hooks/useSaveWizardProgress";
import { getProjectMetadata } from "@/lib/metadata-helpers";
import { StudioLayout } from "@/features/studio/components/StudioLayout";
import { ProjectDetailSkeleton } from "./ProjectDetailSkeleton";

interface ProjectDetailViewProps {
  projectId: string;
}

export const ProjectDetailView = ({ projectId }: ProjectDetailViewProps) => {
  const router = useRouter();
  const { data: project, isLoading, error } = useProject(projectId);
  const setSaveProgressCallback = useStudioStore((state) => state.setSaveProgressCallback);
  const { saveProgress } = useSaveWizardProgress();
  const saveProgressRef = useRef(saveProgress);
  const loadedProjectIdRef = useRef<string | null>(null);

  // Keep ref updated with latest saveProgress
  useEffect(() => {
    saveProgressRef.current = saveProgress;
  }, [saveProgress]);

  // Extract lastStepIndex from project metadata to determine if already loaded
  const projectMetadata = useMemo(() => {
    if (!project) return null;
    return getProjectMetadata(project);
  }, [project]);

  const lastStepIndex = projectMetadata?.lastStepIndex;
  const projectKey = useMemo(() => project?.id ?? null, [project?.id]);

  // Load project metadata when project becomes available
  useEffect(() => {
    // Early return if project not available or doesn't match projectId
    if (!project || project.id !== projectId) {
      return;
    }

    // Check if we've already loaded this project
    if (loadedProjectIdRef.current === projectId) {
      return;
    }

    // Check if store already has this project loaded
    const storeCurrentProjectId = useStudioStore.getState().currentProjectId;
    const alreadyLoadedInStore = storeCurrentProjectId === projectId;

    // If project has lastStepIndex in database, it means it's been loaded before
    // We can infer this is a returning project and should be loaded
    const hasProgressInDb = lastStepIndex !== undefined && lastStepIndex !== null;

    // If already loaded in store OR has progress in DB, we may need to load
    // But only load if not already in store (to avoid duplicate loads)
    if (alreadyLoadedInStore) {
      loadedProjectIdRef.current = projectId;
      return;
    }

    // At this point, we need to load the project metadata
    // Set ref immediately to prevent duplicate loads
    loadedProjectIdRef.current = projectId;

    const { setCurrentProjectId: setCurrentProjectIdFn, loadProjectMetadata } = useStudioStore.getState();
    setCurrentProjectIdFn(projectId);
    loadProjectMetadata(project);
  }, [projectId, projectKey]); // Use projectKey (stable string) instead of project object

  // Set save progress callback - only set once when projectId is available
  useEffect(() => {
    if (!projectId) {
      return;
    }

    // Use a stable wrapper that always calls the latest saveProgress from ref
    setSaveProgressCallback((data: any) => saveProgressRef.current(data));
    return () => {
      setSaveProgressCallback(null);
    };
  }, [projectId, setSaveProgressCallback]);

  // Handle error or missing project - redirect in useEffect to avoid setState during render
  useEffect(() => {
    if (!isLoading && (error || !project)) {
      router.push("/dashboard/projects");
    }
  }, [isLoading, error, project, router]);

  if (isLoading) {
    return <ProjectDetailSkeleton />;
  }

  if (error || !project) {
    return null;
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
      className="h-full w-full"
    >
      <StudioLayout projectId={projectId} project={project} />
    </motion.div>
  );
};
