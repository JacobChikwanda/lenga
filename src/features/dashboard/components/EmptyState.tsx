"use client";

interface EmptyStateProps {
  onCreate: () => void;
}

export const EmptyState = ({ onCreate }: EmptyStateProps) => {
  return (
    <div className="flex flex-col items-center justify-center min-h-[400px] text-center">
      <div className="bg-white/70 backdrop-blur-md rounded-3xl p-12 shadow-2xl max-w-md">
        <p className="text-2xl font-bold text-text mb-4">
          Lenga is waiting for your ideas
        </p>
        <p className="text-sm text-text/60 mb-6">
          Start creating your first project
        </p>
        <button
          onClick={onCreate}
          className="px-8 py-4 bg-primary text-white rounded-full text-lg font-semibold shadow-xl hover:shadow-2xl transition-all hover:scale-105 active:scale-95"
        >
          Create Now ✨
        </button>
      </div>
    </div>
  );
};
