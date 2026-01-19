export type AssetIntent = "style" | "subject" | "layout" | "extract_pixel_direct";

export interface AssetRoleConfig {
  value: AssetIntent;
  label: string;
  emoji: string;
  description: string;
  color: string;
  badgeColor: string;
}

export const ASSET_ROLES: Record<AssetIntent, AssetRoleConfig> = {
  style: {
    value: "style",
    label: "Colors & Style",
    emoji: "🎨",
    description: "How it looks",
    color: "bg-pink-50/80",
    badgeColor: "bg-pink-500",
  },
  subject: {
    value: "subject",
    label: "Main Thing",
    emoji: "🎯",
    description: "What's in it",
    color: "bg-blue-50/80",
    badgeColor: "bg-blue-500",
  },
  layout: {
    value: "layout",
    label: "Arrangement",
    emoji: "📐",
    description: "How it's arranged",
    color: "bg-green-50/80",
    badgeColor: "bg-green-500",
  },
  extract_pixel_direct: {
    value: "extract_pixel_direct",
    label: "Use Image (Extract)",
    emoji: "✂️",
    description: "Extract & use directly",
    color: "bg-emerald-50/80",
    badgeColor: "bg-emerald-500",
  },
};

export const ASSET_ROLE_OPTIONS: AssetRoleConfig[] = [
  ASSET_ROLES.style,
  ASSET_ROLES.subject,
  ASSET_ROLES.layout,
  ASSET_ROLES.extract_pixel_direct,
];
