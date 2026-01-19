"use client";

import { useEffect } from "react";
import { useStudioStore } from "../store/useStudioStore";

export const DynamicFontHead = () => {
  const { metadata } = useStudioStore();

  useEffect(() => {
    if (!metadata.primaryFont && !metadata.secondaryFont) return;

    const fonts = [
      metadata.primaryFont,
      metadata.secondaryFont,
    ].filter(Boolean) as string[];

    fonts.forEach((fontName) => {
      const linkId = `font-${fontName.replace(/\s+/g, "-").toLowerCase()}`;
      if (document.getElementById(linkId)) return;

      const link = document.createElement("link");
      link.id = linkId;
      link.rel = "stylesheet";
      link.href = `https://fonts.googleapis.com/css2?family=${fontName.replace(/\s+/g, "+")}:wght@400;500;600;700;800;900&display=swap`;
      document.head.appendChild(link);
    });
  }, [metadata.primaryFont, metadata.secondaryFont]);

  return null;
};
