
/** Detail of the `war-change` event. */
export interface WarRatingChangeDetail {
  value: number;
  previousValue: number;
}

/** Built-in icon presets for `<war-rating>`. */
export type RatingIconPreset = 'star' | 'heart' | 'circle' | 'thumb';

export const THEMES = ['auto', 'light', 'dark', 'high-contrast'] as const;

export const DENSITIES = ['compact', 'comfortable', 'spacious'] as const;

export type WarRatingTheme = (typeof THEMES)[number];

export type WarRatingDensity = (typeof DENSITIES)[number];
