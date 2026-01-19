export const ProjectCardSkeleton = () => {
  return (
    <div className="relative bg-white/70 backdrop-blur-md rounded-3xl p-6 shadow-2xl animate-pulse">
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <div className="h-6 bg-gray-200 rounded-lg w-3/4 mb-2"></div>
          <div className="h-4 bg-gray-200 rounded-lg w-1/2"></div>
        </div>
        <div className="w-8 h-8 bg-gray-200 rounded-lg"></div>
      </div>
      <div className="h-4 bg-gray-200 rounded-lg w-1/3"></div>
    </div>
  );
};
