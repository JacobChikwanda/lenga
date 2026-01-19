"use client";

import { useState, useEffect } from "react";

interface PasteHintProps {
  show: boolean;
}

export const PasteHint = ({ show }: PasteHintProps) => {
  const [shortcut, setShortcut] = useState("Ctrl+V");

  useEffect(() => {
    const isMac = navigator.platform.toUpperCase().indexOf("MAC") >= 0;
    setShortcut(isMac ? "Cmd+V" : "Ctrl+V");
  }, []);

  if (!show) return null;

  return (
    <div className="flex items-center justify-center gap-2 px-3 py-1.5 rounded-full bg-primary/10 border border-primary/20 shadow-lg">
      <span className="text-xs text-[#4B5563]">✨ Pro Tip: Just press</span>
      <kbd className="px-2 py-0.5 rounded-md bg-white border border-gray-300 text-[#4B5563] text-xs font-mono shadow-sm">
        {shortcut}
      </kbd>
      <span className="text-xs text-[#4B5563]">to paste images anywhere!</span>
    </div>
  );
};
