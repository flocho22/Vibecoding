export type EnvironmentFeature = "plain" | "water" | "forest" | "stone";

export const ENVIRONMENT_FEATURES: EnvironmentFeature[] = [
  "plain",
  "water",
  "forest",
  "stone",
];

export const FEATURE_SYMBOLS: Record<EnvironmentFeature, string> = {
  plain: ".",
  water: "~",
  forest: "F",
  stone: "S",
};
