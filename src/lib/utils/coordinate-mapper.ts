/**
 * Coordinate Mapper
 * Converts normalized coordinates (0-1000) to actual pixel coordinates
 * Handles two-step conversion: normalized → AI resolution → actual canvas
 */

import { Resolution } from './aspect-ratio-mapper';

export interface PixelCoordinates {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface Box2D {
  ymin: number;
  xmin: number;
  ymax: number;
  xmax: number;
}

export interface ShadowMetadata {
  shadow_angle: number;
  light_intensity: string;
}

/**
 * Convert normalized box_2d coordinates to pixel coordinates
 * @param box_2d - Array [ymin, xmin, ymax, xmax] normalized to 1000
 * @param aiResolution - The resolution used by AI (optimal for Gemini)
 * @param actualCanvasDimensions - The actual canvas dimensions in pixels
 * @returns Pixel coordinates in actual canvas space
 */
export function normalizeToPixels(
  box_2d: [number, number, number, number],
  aiResolution: Resolution,
  actualCanvasDimensions: { width: number; height: number }
): PixelCoordinates {
  const [ymin, xmin, ymax, xmax] = box_2d;
  
  // Validate normalized coordinates (should be 0-1000)
  const clampedYmin = Math.max(0, Math.min(1000, ymin));
  const clampedXmin = Math.max(0, Math.min(1000, xmin));
  const clampedYmax = Math.max(clampedYmin, Math.min(1000, ymax));
  const clampedXmax = Math.max(clampedXmin, Math.min(1000, xmax));
  
  // Step 1: Convert normalized (0-1000) to AI resolution
  const aiX = (clampedXmin / 1000) * aiResolution.width;
  const aiY = (clampedYmin / 1000) * aiResolution.height;
  const aiWidth = ((clampedXmax - clampedXmin) / 1000) * aiResolution.width;
  const aiHeight = ((clampedYmax - clampedYmin) / 1000) * aiResolution.height;
  
  // Step 2: Scale from AI resolution to actual canvas dimensions
  // Use direct scaling - AI resolution represents the design space, scale to actual canvas
  const scaleX = actualCanvasDimensions.width / aiResolution.width;
  const scaleY = actualCanvasDimensions.height / aiResolution.height;
  
  // Apply scaling directly
  const x = aiX * scaleX;
  const y = aiY * scaleY;
  const width = aiWidth * scaleX;
  const height = aiHeight * scaleY;
  
  // Clamp to canvas bounds
  return {
    x: Math.max(0, Math.min(actualCanvasDimensions.width, x)),
    y: Math.max(0, Math.min(actualCanvasDimensions.height, y)),
    width: Math.max(0, Math.min(actualCanvasDimensions.width - x, width)),
    height: Math.max(0, Math.min(actualCanvasDimensions.height - y, height)),
  };
}

/**
 * Convert pixel coordinates back to normalized box_2d format
 * Useful for editing or re-scaling
 */
export function pixelsToNormalized(
  coords: PixelCoordinates,
  aiResolution: Resolution,
  actualCanvasDimensions: { width: number; height: number }
): [number, number, number, number] {
  // Step 1: Convert from actual canvas to AI resolution
  const scaleX = aiResolution.width / actualCanvasDimensions.width;
  const scaleY = aiResolution.height / actualCanvasDimensions.height;
  
  const aiX = coords.x * scaleX;
  const aiY = coords.y * scaleY;
  const aiWidth = coords.width * scaleX;
  const aiHeight = coords.height * scaleY;
  
  // Step 2: Convert from AI resolution to normalized (0-1000)
  const xmin = (aiX / aiResolution.width) * 1000;
  const ymin = (aiY / aiResolution.height) * 1000;
  const xmax = ((aiX + aiWidth) / aiResolution.width) * 1000;
  const ymax = ((aiY + aiHeight) / aiResolution.height) * 1000;
  
  return [
    Math.max(0, Math.min(1000, ymin)),
    Math.max(0, Math.min(1000, xmin)),
    Math.max(ymin, Math.min(1000, ymax)),
    Math.max(xmin, Math.min(1000, xmax)),
  ];
}

/**
 * Calculate shadow metadata based on placeholder position and blueprint composition
 * Analyzes placeholder position relative to blueprint center to infer shadow direction
 * @param placeholder - Placeholder with box_2d coordinates
 * @param blueprintDimensions - Dimensions of the blueprint image
 * @param providedShadowAngle - Optional shadow angle from AI response
 * @param providedLightIntensity - Optional light intensity from AI response
 * @returns Shadow metadata for realistic merging
 */
export function calculateShadowMetadata(
  placeholder: { box_2d: [number, number, number, number] },
  blueprintDimensions: Resolution,
  providedShadowAngle?: number,
  providedLightIntensity?: string
): ShadowMetadata {
  // If AI provided shadow metadata, use it
  if (providedShadowAngle !== undefined && providedLightIntensity) {
    return {
      shadow_angle: providedShadowAngle,
      light_intensity: providedLightIntensity,
    };
  }

  // Calculate placeholder center in normalized coordinates (0-1000)
  const [ymin, xmin, ymax, xmax] = placeholder.box_2d;
  const placeholderCenterX = (xmin + xmax) / 2;
  const placeholderCenterY = (ymin + ymax) / 2;

  // Calculate blueprint center (500, 500 in normalized space)
  const blueprintCenterX = 500;
  const blueprintCenterY = 500;

  // Calculate offset from center
  const offsetX = placeholderCenterX - blueprintCenterX;
  const offsetY = placeholderCenterY - blueprintCenterY;

  // Calculate shadow angle based on position
  // If placeholder is to the right of center, shadow goes left (180-270 degrees)
  // If placeholder is to the left of center, shadow goes right (0-90 degrees)
  // If placeholder is below center, shadow goes up (270-360 or 0-90)
  // If placeholder is above center, shadow goes down (90-180)
  
  let shadowAngle = 0;
  
  if (Math.abs(offsetX) > Math.abs(offsetY)) {
    // Horizontal positioning dominates
    if (offsetX > 0) {
      // Right side - shadow to left
      shadowAngle = 225; // Bottom-left
    } else {
      // Left side - shadow to right
      shadowAngle = 45; // Top-right
    }
  } else {
    // Vertical positioning dominates
    if (offsetY > 0) {
      // Bottom - shadow up
      shadowAngle = 315; // Top-left
    } else {
      // Top - shadow down
      shadowAngle = 135; // Bottom-right
    }
  }

  // Calculate distance from center to determine intensity
  const distanceFromCenter = Math.sqrt(offsetX * offsetX + offsetY * offsetY);
  const maxDistance = Math.sqrt(500 * 500 + 500 * 500); // Diagonal distance
  const normalizedDistance = distanceFromCenter / maxDistance;

  // Closer to center = softer light, further = harder light
  let lightIntensity: string;
  if (normalizedDistance < 0.3) {
    lightIntensity = "soft";
  } else if (normalizedDistance < 0.7) {
    lightIntensity = "medium";
  } else {
    lightIntensity = "hard";
  }

  return {
    shadow_angle: shadowAngle,
    light_intensity: lightIntensity,
  };
}
