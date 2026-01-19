export function getFontFamily(fontName?: string | null): string {
  if (!fontName) return "inherit";
  
  // Map common Google Fonts to CSS-safe names
  const fontMap: Record<string, string> = {
    "League Spartan": "var(--font-league), 'League Spartan', sans-serif",
    "Montserrat": "var(--font-montserrat), 'Montserrat', sans-serif",
    "Playfair Display": "'Playfair Display', serif",
    "Lato": "'Lato', sans-serif",
    "Poppins": "'Poppins', sans-serif",
    "Open Sans": "'Open Sans', sans-serif",
    "Inter": "'Inter', sans-serif",
    "Oswald": "'Oswald', sans-serif",
    "Roboto": "'Roboto', sans-serif",
  };

  return fontMap[fontName] || `'${fontName}', sans-serif`;
}

export function loadGoogleFont(fontName: string): void {
  if (typeof window === "undefined") return;
  
  const linkId = `font-${fontName.replace(/\s+/g, "-").toLowerCase()}`;
  if (document.getElementById(linkId)) return;

  const link = document.createElement("link");
  link.id = linkId;
  link.rel = "stylesheet";
  link.href = `https://fonts.googleapis.com/css2?family=${fontName.replace(/\s+/g, "+")}:wght@400;500;600;700;800;900&display=swap`;
  document.head.appendChild(link);
}
