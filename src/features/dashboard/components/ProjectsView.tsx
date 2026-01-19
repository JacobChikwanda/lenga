"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { CheckSquare, Square, Trash2, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useSearch, useNewProject } from "@/app/dashboard/layout";
import {
  useProjects,
  useDeleteProject,
  useDuplicateProject,
  useBulkDeleteProjects,
} from "../hooks/useProjects";
import { ProjectCard } from "./ProjectCard";
import { ProjectCardSkeleton } from "./ProjectCardSkeleton";
import { EmptyState } from "./EmptyState";
import { getProjectMetadata } from "@/lib/metadata-helpers";

const categoryConfig: Record<string, { emoji: string; label: string; color: string }> = {
  social: { emoji: "📱", label: "Social Posts", color: "bg-purple-50/80" },
  print: { emoji: "🖨️", label: "Print Designs", color: "bg-blue-50/80" },
  product: { emoji: "📦", label: "Product Photos", color: "bg-orange-50/80" },
  custom: { emoji: "✨", label: "Custom Designs", color: "bg-pink-50/80" },
  uncategorized: { emoji: "📁", label: "Other", color: "bg-gray-50/80" },
};

export const ProjectsView = () => {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { searchQuery } = useSearch();
  const { openNewProject } = useNewProject();
  const { data: projects = [], isLoading } = useProjects();
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [isSelectMode, setIsSelectMode] = useState(false);
  const [selectedProjects, setSelectedProjects] = useState<Set<string>>(new Set());
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [showDeleteAllConfirm, setShowDeleteAllConfirm] = useState(false);

  // Refetch projects when component mounts
  const deleteProject = useDeleteProject();
  const duplicateProject = useDuplicateProject();
  const bulkDeleteProjects = useBulkDeleteProjects();

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure? It's magic!")) return;
    deleteProject.mutate(id);
  };

  const handleDuplicate = async (id: string) => {
    duplicateProject.mutate(id);
  };

  const handleProjectClick = (id: string) => {
    if (!isSelectMode) {
      router.push(`/dashboard/projects/${id}`);
    }
  };

  const handleSelectProject = (id: string, selected: boolean) => {
    setSelectedProjects((prev) => {
      const newSet = new Set(prev);
      if (selected) {
        newSet.add(id);
      } else {
        newSet.delete(id);
      }
      return newSet;
    });
  };

  const handleSelectAll = () => {
    if (selectedProjects.size === filteredProjects.length) {
      setSelectedProjects(new Set());
    } else {
      setSelectedProjects(new Set(filteredProjects.map((p: typeof projects[0]) => p.id)));
    }
  };

  const handleToggleSelectMode = () => {
    setIsSelectMode(!isSelectMode);
    setSelectedProjects(new Set());
  };

  const handleBulkDelete = async () => {
    if (selectedProjects.size === 0) return;
    
    const ids = Array.from(selectedProjects);
    bulkDeleteProjects.mutate(ids, {
      onSuccess: () => {
        setSelectedProjects(new Set());
        setIsSelectMode(false);
        setShowDeleteConfirm(false);
      },
    });
  };

  const handleDeleteAll = async () => {
    const allIds = filteredProjects.map((p: typeof projects[0]) => p.id);
    bulkDeleteProjects.mutate(allIds, {
      onSuccess: () => {
        setSelectedProjects(new Set());
        setIsSelectMode(false);
        setShowDeleteAllConfirm(false);
      },
    });
  };

  // Filter and group projects
  const filteredProjects = projects.filter((p: typeof projects[0]) =>
    p.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const groupedProjects = filteredProjects.reduce((acc: Record<string, typeof projects>, project: typeof projects[0]) => {
    const projectMetadata = getProjectMetadata(project);
    const category = projectMetadata.category || "uncategorized";
    if (!acc[category]) acc[category] = [];
    acc[category].push(project);
    return acc;
  }, {} as Record<string, typeof projects>);

  const categories = Object.keys(groupedProjects).sort((a, b) => {
    const order = ["social", "print", "product", "custom", "uncategorized"];
    return (order.indexOf(a) === -1 ? 999 : order.indexOf(a)) - (order.indexOf(b) === -1 ? 999 : order.indexOf(b));
  });

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {[...Array(8)].map((_, i) => (
          <ProjectCardSkeleton key={i} />
        ))}
      </div>
    );
  }

  if (projects.length === 0) {
    return <EmptyState onCreate={openNewProject} />;
  }

  if (filteredProjects.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-xl text-white/80">No projects found</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Selection Mode Bar */}
      <AnimatePresence>
        {isSelectMode && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="bg-white/90 backdrop-blur-md rounded-2xl p-4 shadow-xl border-2 border-primary/20"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <button
                  onClick={handleSelectAll}
                  className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/70 hover:bg-white/90 transition-colors"
                >
                  {selectedProjects.size === filteredProjects.length ? (
                    <CheckSquare className="w-5 h-5 text-primary" />
                  ) : (
                    <Square className="w-5 h-5 text-text/60" />
                  )}
                  <span className="text-sm font-medium text-text">
                    {selectedProjects.size === filteredProjects.length ? "Deselect All" : "Select All"}
                  </span>
                </button>
                <span className="text-sm text-text/60">
                  {selectedProjects.size} of {filteredProjects.length} selected
                </span>
              </div>
              <div className="flex items-center gap-2">
                {selectedProjects.size > 0 && (
                  <button
                    onClick={() => setShowDeleteConfirm(true)}
                    disabled={bulkDeleteProjects.isPending}
                    className="flex items-center gap-2 px-4 py-2 rounded-xl bg-red-500 text-white hover:bg-red-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <Trash2 className="w-4 h-4" />
                    <span className="text-sm font-medium">
                      Delete {selectedProjects.size} {selectedProjects.size === 1 ? "Project" : "Projects"}
                    </span>
                  </button>
                )}
                {filteredProjects.length > 0 && (
                  <button
                    onClick={() => setShowDeleteAllConfirm(true)}
                    disabled={bulkDeleteProjects.isPending}
                    className="flex items-center gap-2 px-4 py-2 rounded-xl bg-red-600 text-white hover:bg-red-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <Trash2 className="w-4 h-4" />
                    <span className="text-sm font-medium">Delete All</span>
                  </button>
                )}
                <button
                  onClick={handleToggleSelectMode}
                  className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gray-100 hover:bg-gray-200 transition-colors"
                >
                  <X className="w-4 h-4" />
                  <span className="text-sm font-medium">Cancel</span>
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Action Bar */}
      {!isSelectMode && (
        <div className="flex items-center justify-end">
          <button
            onClick={handleToggleSelectMode}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/70 backdrop-blur-md hover:bg-white/90 transition-colors text-text font-medium shadow-lg"
          >
            <CheckSquare className="w-4 h-4" />
            <span>Select Projects</span>
          </button>
        </div>
      )}

      {/* Category Filter Pills */}
      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => setSelectedCategory(null)}
          className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
            selectedCategory === null
              ? "bg-primary text-white shadow-lg"
              : "bg-white/70 text-text hover:bg-white/90"
          }`}
        >
          All Projects
        </button>
        {categories.map((category) => {
          const config = categoryConfig[category] || categoryConfig.uncategorized;
          return (
            <button
              key={category}
              onClick={() => setSelectedCategory(category)}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-all flex items-center gap-2 ${
                selectedCategory === category
                  ? "bg-primary text-white shadow-lg"
                  : "bg-white/70 text-text hover:bg-white/90"
              }`}
            >
              <span>{config.emoji}</span>
              <span>{config.label}</span>
              <span className="text-xs bg-white/30 px-2 py-0.5 rounded-full">
                {groupedProjects[category].length}
              </span>
            </button>
          );
        })}
      </div>

      {/* Grouped Projects by Category */}
      <div className="space-y-8">
        {(selectedCategory ? [selectedCategory] : categories).map((category) => {
          const categoryProjects = groupedProjects[category] || [];
          if (categoryProjects.length === 0) return null;

          const config = categoryConfig[category] || categoryConfig.uncategorized;

          return (
            <div key={category} className="space-y-4">
              <div className={`flex items-center gap-3 px-4 py-3 rounded-2xl ${config.color}`}>
                <span className="text-2xl">{config.emoji}</span>
                <h3 className="text-xl font-bold text-text">{config.label}</h3>
                <span className="text-sm text-text/60 bg-white/60 px-3 py-1 rounded-full">
                  {categoryProjects.length} {categoryProjects.length === 1 ? "project" : "projects"}
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {categoryProjects.map((project: typeof projects[0]) => (
                  <ProjectCard
                    key={project.id}
                    project={project}
                    isSelectMode={isSelectMode}
                    isSelected={selectedProjects.has(project.id)}
                    onSelect={handleSelectProject}
                    onClick={handleProjectClick}
                    onDelete={(e) => {
                      e.stopPropagation();
                      handleDelete(project.id);
                    }}
                    onDuplicate={(e) => {
                      e.stopPropagation();
                      handleDuplicate(project.id);
                    }}
                  />
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {/* Delete Confirmation Modal */}
      <AnimatePresence>
        {showDeleteConfirm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
            onClick={() => setShowDeleteConfirm(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-3xl p-8 shadow-2xl max-w-md w-full"
            >
              <h2 className="text-2xl font-bold text-text mb-4">Delete Projects?</h2>
              <p className="text-text/70 mb-6">
                Are you sure you want to delete {selectedProjects.size} project{selectedProjects.size !== 1 ? "s" : ""}? 
                This action cannot be undone.
              </p>
              <div className="flex gap-3">
                <button
                  onClick={() => setShowDeleteConfirm(false)}
                  className="flex-1 px-6 py-3 rounded-full border-2 border-gray-200 text-text font-semibold hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleBulkDelete}
                  disabled={bulkDeleteProjects.isPending}
                  className="flex-1 px-6 py-3 bg-red-500 text-white rounded-full font-semibold hover:bg-red-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {bulkDeleteProjects.isPending ? "Deleting..." : "Delete"}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Delete All Confirmation Modal */}
      <AnimatePresence>
        {showDeleteAllConfirm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
            onClick={() => setShowDeleteAllConfirm(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-3xl p-8 shadow-2xl max-w-md w-full"
            >
              <h2 className="text-2xl font-bold text-text mb-4">Delete All Projects?</h2>
              <p className="text-text/70 mb-6">
                Are you sure you want to delete all {filteredProjects.length} project{filteredProjects.length !== 1 ? "s" : ""}? 
                This action cannot be undone.
              </p>
              <div className="flex gap-3">
                <button
                  onClick={() => setShowDeleteAllConfirm(false)}
                  className="flex-1 px-6 py-3 rounded-full border-2 border-gray-200 text-text font-semibold hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleDeleteAll}
                  disabled={bulkDeleteProjects.isPending}
                  className="flex-1 px-6 py-3 bg-red-600 text-white rounded-full font-semibold hover:bg-red-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {bulkDeleteProjects.isPending ? "Deleting..." : "Delete All"}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
