"use client";

import { useState, useEffect, useRef } from "react";
import { MoreVertical, Trash2, Copy, Image as ImageIcon } from "lucide-react";
import { getFontFamily, loadGoogleFont } from "@/lib/fontUtils";
import { getProjectMetadata } from "@/lib/metadata-helpers";

interface ProjectCardProps {
  project: any;
  onDelete: (e: React.MouseEvent) => void;
  onDuplicate: (e: React.MouseEvent) => void;
  isSelectMode?: boolean;
  isSelected?: boolean;
  onSelect?: (id: string, selected: boolean) => void;
  onClick?: (id: string) => void;
}

export const ProjectCard = ({ 
  project, 
  onDelete, 
  onDuplicate, 
  isSelectMode = false,
  isSelected = false,
  onSelect,
  onClick
}: ProjectCardProps) => {
  const [showMenu, setShowMenu] = useState(false);
  const [imageError, setImageError] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setShowMenu(false);
      }
    };
    if (showMenu) {
      document.addEventListener("mousedown", handleClickOutside);
      return () => document.removeEventListener("mousedown", handleClickOutside);
    }
  }, [showMenu]);

  // Extract metadata from project
  const projectMetadata = getProjectMetadata(project);

  // Load project font if available
  useEffect(() => {
    if (projectMetadata.primaryFont) {
      loadGoogleFont(projectMetadata.primaryFont);
    }
  }, [projectMetadata.primaryFont]);

  // Note: generatedImageUri is no longer in schema, but keeping for backward compatibility
  const hasGeneratedImage = false; // No longer supported
  const imageUrl = undefined;

  const handleCardClick = (e: React.MouseEvent) => {
    if (isSelectMode && onSelect) {
      e.stopPropagation();
      onSelect(project.id, !isSelected);
    } else if (!isSelectMode && onClick) {
      onClick(project.id);
    }
  };

  const handleCheckboxChange = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (onSelect) {
      onSelect(project.id, !isSelected);
    }
  };

  return (
    <div 
      className={`relative bg-white/70 backdrop-blur-md rounded-3xl p-6 shadow-2xl transition-transform overflow-hidden ${
        isSelectMode ? "cursor-default" : "cursor-pointer hover:scale-105"
      } ${isSelected ? "ring-4 ring-primary ring-offset-2" : ""}`}
      onClick={handleCardClick}
    >
      {/* Selection Checkbox */}
      {isSelectMode && (
        <div className="absolute top-4 left-4 z-10">
          <button
            onClick={handleCheckboxChange}
            className={`w-6 h-6 rounded-lg border-2 flex items-center justify-center transition-all ${
              isSelected
                ? "bg-primary border-primary text-white"
                : "bg-white border-gray-300 hover:border-primary"
            }`}
          >
            {isSelected && (
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
              </svg>
            )}
          </button>
        </div>
      )}

      {/* Generated Image Preview */}
      {hasGeneratedImage && (
        <div className="relative w-full h-48 mb-4 rounded-2xl overflow-hidden bg-gray-100 border-2 border-gray-200">
          <img
            src={imageUrl}
            alt={`${project.name} generated design`}
            className="w-full h-full object-cover"
            onError={() => setImageError(true)}
          />
          <div className="absolute top-2 right-2 px-2 py-1 bg-primary/90 backdrop-blur-sm text-white text-xs font-semibold rounded-full">
            ✨ Generated
          </div>
        </div>
      )}

      {/* Placeholder for projects without generated images */}
      {!hasGeneratedImage && project.wizardComplete && (
        <div className="relative w-full h-48 mb-4 rounded-2xl overflow-hidden bg-gradient-to-br from-primary/10 to-primary/5 border-2 border-dashed border-primary/30 flex items-center justify-center">
          <div className="text-center">
            <ImageIcon className="w-12 h-12 text-primary/40 mx-auto mb-2" />
            <p className="text-xs text-primary/60 font-medium">Ready to generate</p>
          </div>
        </div>
      )}

      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <h3
            className="text-lg font-bold text-text mb-1"
            style={{ fontFamily: getFontFamily(projectMetadata.primaryFont) }}
          >
            {project.name}
          </h3>
          <p className="text-sm text-text/60">
            {projectMetadata.category} {projectMetadata.platform && `• ${projectMetadata.platform}`}
          </p>
        </div>
        {!isSelectMode && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              setShowMenu(!showMenu);
            }}
            className="p-2 hover:bg-white/50 rounded-lg transition-colors"
          >
            <MoreVertical className="w-5 h-5 text-text" />
          </button>
        )}
      </div>
      <div className="flex items-center gap-2 mb-2">
        {projectMetadata.width && projectMetadata.height && (
          <p className="text-xs text-text/50">
            {projectMetadata.width} × {projectMetadata.height}px
          </p>
        )}
        {!projectMetadata.wizardComplete && (
          <span className="px-2 py-0.5 bg-yellow-100 text-yellow-700 text-xs rounded-full font-semibold">
            Setup Incomplete
          </span>
        )}
      </div>
      {showMenu && (
        <div ref={menuRef} className="absolute top-12 right-4 bg-white rounded-2xl shadow-xl p-2 z-10 border border-gray-200">
          <button
            onClick={(e) => {
              e.stopPropagation();
              onDuplicate(e);
              setShowMenu(false);
            }}
            className="w-full flex items-center gap-2 px-4 py-2 hover:bg-gray-100 rounded-lg transition-colors text-sm text-text"
          >
            <Copy className="w-4 h-4" />
            Duplicate
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onDelete(e);
              setShowMenu(false);
            }}
            className="w-full flex items-center gap-2 px-4 py-2 hover:bg-red-50 rounded-lg transition-colors text-sm text-red-600"
          >
            <Trash2 className="w-4 h-4" />
            Delete
          </button>
        </div>
      )}
    </div>
  );
};
