"use client";

import { useState, useEffect } from "react";
import { usePlaceholderGeneration } from "../../hooks/usePlaceholderGeneration";
import { ThinkingStream } from "../ThinkingStream";
import { Play, RefreshCcw } from "lucide-react";
import { toast } from "sonner";

interface MergeStudioProps {
  projectId: string;
  onComplete: () => void;
  onNext: () => void;
  onPrevious: () => void;
}

export const MergeStudio = ({
  projectId,
  onComplete,
  onNext,
  onPrevious,
}: MergeStudioProps) => {
  const { placeholders, blueprintPath, loadPlaceholders } = usePlaceholderGeneration();
  const [isMerging, setIsMerging] = useState(false);
  const [thinking, setThinking] = useState<string[]>([]);
  const [mergedResults, setMergedResults] = useState<Array<{ placeholderId: string; filePath: string }>>([]);

  // Auto-load placeholders on mount and when projectId changes
  useEffect(() => {
    if (projectId) {
      // Load immediately
      loadPlaceholders(projectId);
      
      // Retry after delays to ensure data is loaded from database
      const retryTimers = [
        setTimeout(() => loadPlaceholders(projectId), 500),
        setTimeout(() => loadPlaceholders(projectId), 1500),
        setTimeout(() => loadPlaceholders(projectId), 3000),
      ];
      
      // Set up periodic auto-load to keep state fresh
      const intervalId = setInterval(() => {
        loadPlaceholders(projectId);
      }, 5000); // Auto-load every 5 seconds
      
      // Reload when page becomes visible (user switches tabs/windows)
      const handleVisibilityChange = () => {
        if (document.visibilityState === 'visible') {
          loadPlaceholders(projectId);
        }
      };
      document.addEventListener('visibilitychange', handleVisibilityChange);
      
      return () => {
        retryTimers.forEach(timer => clearTimeout(timer));
        clearInterval(intervalId);
        document.removeEventListener('visibilitychange', handleVisibilityChange);
      };
    }
  }, [projectId, loadPlaceholders]);

  // Debug logging
  useEffect(() => {
    console.log("MergeStudio - Placeholders:", placeholders.length, placeholders);
    console.log("MergeStudio - Blueprint:", blueprintPath);
  }, [placeholders, blueprintPath]);

  const handleMerge = async () => {
    setIsMerging(true);
    setThinking([]);
    setMergedResults([]);
    try {
      setThinking(["Lining up your subject with the 'Reserved' sign... perfectly! 🎯"]);
      await new Promise((r) => setTimeout(r, 500));
      setThinking((prev) => [...prev, "Turning on the stage lights to make sure the shadows match! 💡"]);
      await new Promise((r) => setTimeout(r, 500));
      setThinking((prev) => [...prev, "Using magic glue to blend everything together... stay still! 🧪"]);
      const response = await fetch(`/api/projects/${projectId}/merge`, { method: "POST" });
      const result = await response.json();
      if (!result.success) throw new Error(result.error || "Merge failed");
      setThinking((prev) => [...prev, "Polishing the edges for a professional look. It's alive! 🎉"]);
      setMergedResults(result.results || []);
      toast.success(`Merged ${result.mergedCount || 0} placeholders successfully`);
    } catch (error: any) {
      toast.error(error.message || "Merge failed");
      setThinking((prev) => [...prev, `Error: ${error.message || "Merge failed"}`]);
    } finally {
      setIsMerging(false);
    }
  };

  return (
    <div className="w-full space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-text mb-3">Merge Studio</h2>
          <p className="text-base text-text/70">Merge subjects into placeholders with spatial inpainting.</p>
        </div>
        {!isMerging && (
          <div className="flex items-center gap-3">
            {mergedResults.length === 0 ? (
              <button 
                onClick={handleMerge} 
                disabled={placeholders.length === 0}
                className="flex items-center gap-3 px-6 py-3 rounded-xl bg-primary text-white font-semibold hover:bg-primary/90 transition-all shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
                title={placeholders.length === 0 ? "Please generate placeholders first" : "Start merging subjects into placeholders"}
              >
                <Play className="w-5 h-5" />
                <span>Start Merge</span>
              </button>
            ) : (
              <button 
                onClick={handleMerge} 
                disabled={placeholders.length === 0}
                className="flex items-center gap-3 px-6 py-3 rounded-xl bg-gray-200 text-text font-semibold hover:bg-gray-300 transition-all shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
                title={placeholders.length === 0 ? "Please generate placeholders first" : "Re-merge subjects into placeholders"}
              >
                <RefreshCcw className="w-5 h-5" />
                <span>Re-merge</span>
              </button>
            )}
          </div>
        )}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-white/90 backdrop-blur-md rounded-3xl p-6 border-2 border-gray-200 shadow-lg">
            <h3 className="text-lg font-bold text-text mb-4">Blueprint Preview</h3>
            {blueprintPath ? (
              <div className="flex items-center justify-center w-full">
                <div className="relative rounded-2xl overflow-hidden border-2 border-gray-200 max-w-full">
                  <img src={blueprintPath} alt="Blueprint" className="block w-full h-auto max-w-full object-contain" />
                  {isMerging && (
                    <div className="absolute inset-0 pointer-events-none">
                      <div className="scanline-animation h-full w-full bg-gradient-to-b from-transparent via-primary/20 to-transparent" />
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-center py-12 text-text/60">No blueprint available. Generate placeholders first.</div>
            )}
          </div>
          {(isMerging || thinking.length > 0) && (
            <div className="bg-white/90 backdrop-blur-md rounded-3xl p-6 border-2 border-gray-200 shadow-lg">
              <h3 className="text-lg font-bold text-text mb-4">AI Thinking Process</h3>
              <div className="h-64"><ThinkingStream thoughts={thinking} isProcessing={isMerging} expanded={true} /></div>
            </div>
          )}
          {mergedResults.length > 0 && (
            <div className="bg-white/90 backdrop-blur-md rounded-3xl p-6 border-2 border-gray-200 shadow-lg">
              <h3 className="text-lg font-bold text-text mb-4">Merged Results</h3>
              <div className="grid grid-cols-2 gap-4">
                {mergedResults.map((r) => (
                  <div key={r.placeholderId} className="rounded-xl overflow-hidden border border-gray-200">
                    <img src={r.filePath} alt="Merged" className="w-full h-auto" />
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
        <div className="space-y-4">
          <div className="bg-white/90 backdrop-blur-md rounded-3xl p-6 border-2 border-gray-200 shadow-lg">
            <h3 className="text-lg font-bold text-text mb-4">Placeholders</h3>
            {placeholders.length === 0 ? (
              <div className="text-center py-8 text-text/60">No placeholders found. Generate placeholders first.</div>
            ) : (
              <div className="space-y-2">
                {placeholders.map((p, idx) => (
                  <div key={p.id} className="p-3 bg-gray-50 rounded-xl text-sm">
                    <div className="font-semibold">Placeholder {idx + 1}</div>
                    <div className="text-xs text-text/60">z-index: {p.zIndex}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
      <div className="flex justify-between pt-6 border-t border-gray-200">
        <button onClick={onPrevious} className="px-8 py-3 rounded-xl border-2 border-gray-300 text-text font-semibold hover:bg-gray-50 transition-all">Previous</button>
        <button 
          onClick={() => { onComplete(); onNext(); }} 
          disabled={placeholders.length > 0 && mergedResults.length === 0}
          className="px-8 py-3 rounded-xl bg-primary text-white font-semibold hover:bg-primary/90 transition-all shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
          title={placeholders.length > 0 && mergedResults.length === 0 ? "Please complete merge first" : placeholders.length === 0 ? "No placeholders to merge - you can continue" : ""}
        >
          Continue
        </button>
      </div>
    </div>
  );
};
