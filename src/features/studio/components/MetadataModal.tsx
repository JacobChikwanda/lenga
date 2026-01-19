"use client";

interface MetadataModalProps {
  isOpen: boolean;
  onSelect: (category: string) => void;
}

const categories = [
  { id: "social", label: "Social Post", icon: "📱" },
  { id: "product", label: "Product Photo", icon: "📦" },
  { id: "flyer", label: "Flyer", icon: "📄" },
  { id: "other", label: "Other", icon: "✨" },
];

export const MetadataModal = ({ isOpen, onSelect }: MetadataModalProps) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/30 backdrop-blur-sm" />
      <div className="relative bg-white/90 backdrop-blur-md rounded-3xl p-8 shadow-2xl max-w-md w-full">
        <h2 className="text-3xl font-bold text-center mb-6 text-text">
          What are we making today?
        </h2>
        <div className="grid grid-cols-2 gap-4">
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => onSelect(cat.id)}
              className="flex flex-col items-center gap-2 p-6 bg-white/70 rounded-2xl hover:bg-white/90 transition-all hover:scale-105 shadow-lg"
            >
              <span className="text-4xl">{cat.icon}</span>
              <span className="font-semibold text-text">{cat.label}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
