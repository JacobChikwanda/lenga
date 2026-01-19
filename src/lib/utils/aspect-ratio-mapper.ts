/**
 * Aspect Ratio Mapper
 * Maps aspect ratios to optimal resolutions for Gemini AI (1290 tokens each)
 */

export interface Resolution {
  width: number;
  height: number;
}

const ASPECT_RATIO_MAP: Record<string, Resolution> = {
  '1:1': { width: 1024, height: 1024 },
  '2:3': { width: 832, height: 1248 },
  '3:2': { width: 1248, height: 832 },
  '3:4': { width: 864, height: 1184 },
  '4:3': { width: 1184, height: 864 },
  '4:5': { width: 896, height: 1152 },
  '5:4': { width: 1152, height: 896 },
  '9:16': { width: 768, height: 1344 },
  '16:9': { width: 1344, height: 768 },
  '21:9': { width: 1536, height: 672 },
};

/**
 * Calculate aspect ratio string from width and height
 */
export function calculateAspectRatio(width: number, height: number): string {
  if (width === 0 || height === 0) return '1:1';
  
  // Calculate GCD to simplify ratio
  const gcd = (a: number, b: number): number => b === 0 ? a : gcd(b, a % b);
  const divisor = gcd(width, height);
  const simplifiedWidth = width / divisor;
  const simplifiedHeight = height / divisor;
  
  // Round to nearest common ratio
  const ratio = width / height;
  
  // Check against known ratios with tolerance
  const knownRatios: Array<{ ratio: number; key: string }> = [
    { ratio: 1 / 1, key: '1:1' },
    { ratio: 2 / 3, key: '2:3' },
    { ratio: 3 / 2, key: '3:2' },
    { ratio: 3 / 4, key: '3:4' },
    { ratio: 4 / 3, key: '4:3' },
    { ratio: 4 / 5, key: '4:5' },
    { ratio: 5 / 4, key: '5:4' },
    { ratio: 9 / 16, key: '9:16' },
    { ratio: 16 / 9, key: '16:9' },
    { ratio: 21 / 9, key: '21:9' },
  ];
  
  // Find closest match
  let closest = knownRatios[0];
  let minDiff = Math.abs(ratio - closest.ratio);
  
  for (const known of knownRatios) {
    const diff = Math.abs(ratio - known.ratio);
    if (diff < minDiff) {
      minDiff = diff;
      closest = known;
    }
  }
  
  // If very close match (within 5%), use it
  if (minDiff < 0.05) {
    return closest.key;
  }
  
  // Otherwise return simplified ratio
  return `${simplifiedWidth}:${simplifiedHeight}`;
}

/**
 * Get optimal resolution for a given aspect ratio
 * Returns the resolution that uses 1290 tokens for Gemini AI
 */
export function getOptimalResolution(aspectRatio: string): Resolution {
  // Normalize aspect ratio string (handle spaces, case)
  const normalized = aspectRatio.trim().toLowerCase();
  
  // Direct lookup
  if (ASPECT_RATIO_MAP[normalized]) {
    return ASPECT_RATIO_MAP[normalized];
  }
  
  // Try to find closest match
  const [widthStr, heightStr] = normalized.split(':');
  if (widthStr && heightStr) {
    const width = parseFloat(widthStr);
    const height = parseFloat(heightStr);
    if (!isNaN(width) && !isNaN(height) && width > 0 && height > 0) {
      return findClosestAspectRatio(width, height);
    }
  }
  
  // Default to 1:1 if no match found
  return ASPECT_RATIO_MAP['1:1'];
}

/**
 * Find the closest matching aspect ratio from the predefined table
 */
export function findClosestAspectRatio(width: number, height: number): Resolution {
  if (width === 0 || height === 0) {
    return ASPECT_RATIO_MAP['1:1'];
  }
  
  const targetRatio = width / height;
  let closest: Resolution = ASPECT_RATIO_MAP['1:1'];
  let minDiff = Infinity;
  
  for (const [key, resolution] of Object.entries(ASPECT_RATIO_MAP)) {
    const ratio = resolution.width / resolution.height;
    const diff = Math.abs(ratio - targetRatio);
    
    if (diff < minDiff) {
      minDiff = diff;
      closest = resolution;
    }
  }
  
  return closest;
}

/**
 * Get all available aspect ratios
 */
export function getAvailableAspectRatios(): string[] {
  return Object.keys(ASPECT_RATIO_MAP);
}
