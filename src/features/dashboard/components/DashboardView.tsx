"use client";

import { useState, useEffect } from "react";
import { Search, Plus } from "lucide-react";
import { useRouter } from "next/navigation";
import { useStudioStore } from "@/features/studio/store/useStudioStore";
import { getProjects, deleteProject, duplicateProject } from "@/features/studio/actions/projectActions";
import { toast } from "sonner";
import { ProjectCard } from "./ProjectCard";
import { EmptyState } from "./EmptyState";

export const DashboardView = () => {
  const router = useRouter();
  const [projects, setProjects] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const { setShowWizard } = useStudioStore();

  useEffect(() => {
    loadProjects();
  }, []);

  const loadProjects = async () => {
    const result = await getProjects();
    if (result.success) {
      setProjects(result.projects || []);
    }
  };

  const handleNewProject = () => {
    setShowWizard(true);
    router.push("/studio");
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure? It's magic!")) return;
    const result = await deleteProject(id);
    if (result.success) {
      toast.success("Deleted! 🧹 Cleaning up the studio.");
      loadProjects();
    } else {
      toast.error("Oops! The magic fizzled. Try again? 🪄");
    }
  };

  const handleDuplicate = async (id: string) => {
    const result = await duplicateProject(id);
    if (result.success) {
      toast.success("Magic Captured! 📸 Your project is safe.");
      loadProjects();
    } else {
      toast.error("Oops! The magic fizzled. Try again? 🪄");
    }
  };

  const filteredProjects = projects.filter((p) =>
    p.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="relative min-h-screen overflow-hidden">
      <div
        className="absolute inset-0"
        style={{
          background: `
            radial-gradient(ellipse at 20% 30%, #7D2AE8 0%, transparent 60%),
            radial-gradient(ellipse at 80% 70%, #FFB88C 0%, transparent 60%),
            radial-gradient(ellipse at 50% 50%, #FFF8E7 0%, transparent 80%),
            radial-gradient(ellipse at 70% 20%, #7D2AE8 0%, transparent 40%),
            linear-gradient(135deg, #7D2AE8 0%, #FFB88C 50%, #FFF8E7 100%)
          `,
        }}
      />
      <div className="relative z-10 p-4 sm:p-6 md:p-8">
        <div className="max-w-7xl mx-auto space-y-6">
          <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
            <h1 className="text-3xl md:text-4xl font-bold text-white drop-shadow-lg">
              Hello, Creator!
            </h1>
            <button
              onClick={handleNewProject}
              className="flex items-center gap-2 px-6 py-3 bg-primary text-white rounded-full font-semibold shadow-xl hover:shadow-2xl transition-all hover:scale-105 active:scale-95"
            >
              <Plus className="w-5 h-5" />
              New Project
            </button>
          </div>
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search projects..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-12 pr-4 py-3 bg-white/70 backdrop-blur-md rounded-2xl border-2 border-white/50 focus:outline-none focus:border-primary text-text placeholder:text-gray-400"
            />
          </div>
          {projects.length === 0 ? (
            <EmptyState onCreate={handleNewProject} />
          ) : filteredProjects.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-xl text-white/80">No projects found matching "{searchQuery}"</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {filteredProjects.map((project) => (
                <ProjectCard
                  key={project.id}
                  project={project}
                  onDelete={() => handleDelete(project.id)}
                  onDuplicate={() => handleDuplicate(project.id)}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
