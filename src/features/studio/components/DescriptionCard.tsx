"use client";

import { useState, useEffect } from "react";
import { X, ArrowLeft, ArrowRight } from "lucide-react";
import { motion } from "framer-motion";

interface DescriptionCardProps {
  description: string;
  onDescriptionChange: (description: string) => void;
  onClose: () => void;
  onContinue: () => void;
}

export const DescriptionCard = ({
  description,
  onDescriptionChange,
  onClose,
  onContinue,
}: DescriptionCardProps) => {
  const [localDescription, setLocalDescription] = useState(description);

  useEffect(() => {
    setLocalDescription(description);
  }, [description]);

  const handleSave = () => {
    onDescriptionChange(localDescription);
    onContinue();
  };

  const canContinue = localDescription.trim().length > 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 20 }}
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.95 }}
        animate={{ scale: 1 }}
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-3xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-hidden flex flex-col"
      >
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <button
            onClick={onClose}
            className="flex items-center gap-2 text-text hover:text-primary transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            <span className="font-medium">Back</span>
          </button>
          <h2 className="text-2xl font-bold text-text">Project Description</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
          >
            <X className="w-5 h-5 text-text" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-text mb-3">
                What are you building?
              </label>
              <textarea
                value={localDescription}
                onChange={(e) => setLocalDescription(e.target.value)}
                placeholder="Describe your project... e.g., A social media post for a coffee shop launch, A poster for a music festival, A product photo for an e-commerce site..."
                className="w-full min-h-[200px] px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-primary focus:outline-none transition-colors text-base resize-y"
              />
              <p className="text-xs text-text/50 mt-2">
                Provide a clear description of what you want to create
              </p>
            </div>

            {description && (
              <div className="bg-gray-50 rounded-xl p-4">
                <p className="text-xs font-semibold text-text/60 mb-2">Current Description:</p>
                <p className="text-sm text-text">{description}</p>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between p-6 border-t border-gray-200 bg-white">
          <div className="text-sm text-text/60">
            {localDescription.trim().length > 0
              ? `${localDescription.trim().length} characters`
              : "Enter a description to continue"}
          </div>
          <button
            onClick={canContinue ? handleSave : undefined}
            disabled={!canContinue}
            className={`flex items-center gap-2 px-6 py-3 rounded-full font-semibold transition-all ${
              canContinue
                ? "bg-primary text-white hover:bg-primary/90 shadow-lg hover:shadow-xl"
                : "bg-gray-200 text-gray-400 cursor-not-allowed"
            }`}
          >
            Continue
            <ArrowRight className="w-5 h-5" />
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
};
