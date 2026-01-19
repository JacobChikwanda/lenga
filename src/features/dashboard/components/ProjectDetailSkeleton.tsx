export const ProjectDetailSkeleton = () => {
  return (
    <div className="h-full w-full animate-pulse">
      <div className="flex h-full bg-gradient-to-br from-primary/5 via-white to-primary/5 rounded-2xl sm:rounded-3xl overflow-hidden shadow-2xl">
        {/* Sidebar Skeleton */}
        <div className="hidden sm:flex w-64 bg-white/80 backdrop-blur-md border-r border-gray-200 flex-col">
          <div className="p-4 border-b border-gray-200">
            <div className="h-6 bg-gray-200 rounded w-20"></div>
          </div>
          <div className="flex-1 p-4 space-y-2">
            {[1, 2, 3, 4, 5, 6, 7].map((i) => (
              <div key={i} className="h-12 bg-gray-200 rounded-xl"></div>
            ))}
          </div>
        </div>

        {/* Main Content Skeleton */}
        <div className="flex-1 flex flex-col">
          <div className="bg-white/80 backdrop-blur-md border-b border-gray-200 px-4 sm:px-6 py-3 sm:py-4">
            <div className="h-6 bg-gray-200 rounded w-32 mb-2"></div>
            <div className="h-4 bg-gray-200 rounded w-24"></div>
          </div>
          <div className="flex-1 p-4 sm:p-6">
            <div className="max-w-4xl mx-auto space-y-6">
              <div className="h-8 bg-gray-200 rounded w-48"></div>
              <div className="h-4 bg-gray-200 rounded w-64"></div>
              <div className="bg-white/70 backdrop-blur-md rounded-2xl p-6 space-y-4">
                <div className="h-32 bg-gray-200 rounded-xl"></div>
                <div className="h-32 bg-gray-200 rounded-xl"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
