"use client";

import { useState } from "react";
import { X } from "lucide-react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import { useCreateProject } from "../hooks/useProjects";
import { useStudioStore } from "@/features/studio/store/useStudioStore";

interface NewProjectModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const NewProjectModal = ({ isOpen, onClose }: NewProjectModalProps) => {
  const router = useRouter();
  const [name, setName] = useState("");
  const createProject = useCreateProject();
  const { setShowWizard, setCurrentProjectId } = useStudioStore();

  const handleCreate = async () => {
    if (!name.trim()) {
      toast.error("Please enter a project name! 🪄");
      return;
    }

    createProject.mutate(name.trim(), {
      onSuccess: (result) => {
        if (result.success && result.project) {
          setCurrentProjectId(result.project.id);
          setShowWizard(true);
          onClose();
          // Smooth transition with a brief delay for UX
          setTimeout(() => {
            router.push(`/dashboard/projects/${result.project.id}`);
          }, 300);
        }
      },
    });
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/30 backdrop-blur-sm"
            onClick={onClose}
          />
          <motion.div
            initial={{ scale: 0.9, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0, y: 20 }}
            transition={{ type: "spring", stiffness: 300, damping: 25 }}
            className="relative bg-white/90 backdrop-blur-md rounded-3xl p-8 shadow-2xl max-w-md w-full"
          >
        <button
          onClick={onClose}
          className="absolute top-6 right-6 w-8 h-8 rounded-full bg-white/70 hover:bg-white/90 flex items-center justify-center transition-colors"
        >
          <X className="w-5 h-5 text-text" />
        </button>
        <h2 className="text-2xl font-bold text-text mb-4">New Project</h2>
        <p className="text-sm text-text/60 mb-6">
          Give your project a name to get started
        </p>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleCreate()}
          placeholder="e.g., Nando's 15% Off Campaign"
          className="w-full px-4 py-3 rounded-2xl border-2 border-gray-200 bg-white/80 focus:outline-none focus:border-primary text-text mb-6"
          autoFocus
        />
        <div className="flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 px-6 py-3 rounded-full border-2 border-gray-200 text-text font-semibold hover:bg-gray-50 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleCreate}
            disabled={createProject.isPending}
            className="flex-1 px-6 py-3 bg-primary text-white rounded-full font-semibold hover:bg-primary/90 transition-all disabled:opacity-50"
          >
            {createProject.isPending ? "Creating..." : "Create ✨"}
          </button>
        </div>
      </motion.div>
    </motion.div>
      )}
    </AnimatePresence>
  );
};
