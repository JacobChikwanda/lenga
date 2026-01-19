"use client";

interface PromptInputProps {
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
}

export const PromptInput = ({ value, onChange, disabled = false }: PromptInputProps) => {
  return (
    <textarea
      value={value}
      onChange={(e) => onChange(e.target.value)}
      disabled={disabled}
      placeholder="Tell Lenga your idea... (e.g., 'A poster for my honey stall')"
      className="w-full min-h-[120px] p-4 rounded-2xl border-2 border-gray-200 bg-white/80 focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 resize-none text-lg font-sans disabled:opacity-50 disabled:cursor-not-allowed"
    />
  );
};
