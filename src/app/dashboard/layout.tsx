"use client";

import { useState, createContext, useContext } from "react";
import { Search, Plus } from "lucide-react";
import { usePathname } from "next/navigation";
import { DashboardBackground } from "@/components/DashboardBackground";
import { NewProjectModal } from "@/features/dashboard/components/NewProjectModal";

const SearchContext = createContext<{
  searchQuery: string;
  setSearchQuery: (query: string) => void;
}>({ searchQuery: "", setSearchQuery: () => {} });

const NewProjectContext = createContext<{
  openNewProject: () => void;
}>({ openNewProject: () => {} });

export const useSearch = () => useContext(SearchContext);
export const useNewProject = () => useContext(NewProjectContext);

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [searchQuery, setSearchQuery] = useState("");
  const [showNewProjectModal, setShowNewProjectModal] = useState(false);

  const isProjectDetail = pathname?.includes("/projects/") && pathname !== "/dashboard/projects";

  const handleNewProject = () => {
    setShowNewProjectModal(true);
  };

  return (
    <div className="relative min-h-screen">
      <DashboardBackground />
      {isProjectDetail ? (
        <div className="relative z-10 h-screen w-full overflow-hidden p-0">
          <SearchContext.Provider value={{ searchQuery, setSearchQuery }}>
            <NewProjectContext.Provider value={{ openNewProject: handleNewProject }}>
              {children}
            </NewProjectContext.Provider>
          </SearchContext.Provider>
        </div>
      ) : (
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
            <SearchContext.Provider value={{ searchQuery, setSearchQuery }}>
              <NewProjectContext.Provider value={{ openNewProject: handleNewProject }}>
                {children}
              </NewProjectContext.Provider>
            </SearchContext.Provider>
          </div>
        </div>
      )}
      <NewProjectModal
        isOpen={showNewProjectModal}
        onClose={() => setShowNewProjectModal(false)}
      />
    </div>
  );
}
