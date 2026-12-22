/** Theme, density, padding, radius and divider style helpers of WarStack. */

import { oneOf } from './stack-alignment.js';
import { GAP_PRESETS, normalizeGap, type WarStackGapPreset } from './stack-layout-values.js';

export const THEMES = ['auto', 'light', 'dark', 'high-contrast'] as const;
export const DENSITIES = ['compact', 'comfortable', 'spacious'] as const;
export const PADDING_PRESETS = ['none', 'xs', 'sm', 'md', 'lg', 'xl'] as const;
export const ROUNDED_PRESETS = [
  'none',
  'sm',
  'md',
  'lg',
  'xl',
  'full',
] as const;
export const DIVIDER_STYLES = ['solid', 'dashed', 'dotted'] as const;

export type WarStackTheme = (typeof THEMES)[number];
export type WarStackDensity = (typeof DENSITIES)[number];
export type WarStackPaddingPreset = (typeof PADDING_PRESETS)[number];
export type WarStackRounded = (typeof ROUNDED_PRESETS)[number];
export type WarStackDividerStyle = (typeof DIVIDER_STYLES)[number];

/** Default gap and box padding of each density; `comfortable` equals the historic default `md`. */
export const DENSITY_GAP: Record<WarStackDensity, WarStackGapPreset> = {
  compact: 'sm',
  comfortable: 'md',
  spacious: 'lg',
};
export const DENSITY_PADDING: Record<WarStackDensity, WarStackPaddingPreset> = {
  compact: 'sm',
  comfortable: 'md',
  spacious: 'lg',
};

const PADDING_VALUES: Record<WarStackPaddingPreset, string> = {
  none: '0',
  xs: '0.25rem',
  sm: '0.5rem',
  md: '0.75rem',
  lg: '1rem',
  xl: '1.5rem',
};
const RADIUS_VALUES: Record<WarStackRounded, string> = {
  none: '0',
  sm: 'var(--war-radius-sm, 0.25rem)',
  md: 'var(--war-radius-md, 0.5rem)',
  lg: 'var(--war-radius-lg, 0.75rem)',
  xl: 'calc(var(--war-radius-lg, 0.75rem) * 1.5)',
  full: 'var(--war-radius-full, 9999px)',
};

/** Normalize theme, run by the default mount. @exception default-path */
export function normalizeTheme(value: unknown): WarStackTheme | undefined {
  return oneOf(THEMES, value);
}

/** Normalize density, run by the default mount. @exception default-path */
export function normalizeDensity(value: unknown): WarStackDensity | undefined {
  return oneOf(DENSITIES, value);
}

/** Normalize rounded, run by the default mount. @exception default-path */
export function normalizeRounded(value: unknown): WarStackRounded | undefined {
  return oneOf(ROUNDED_PRESETS, value);
}

/** Normalize divider style, run by the default mount. @exception default-path */
export function normalizeDividerStyle(
  value: unknown,
): WarStackDividerStyle | undefined {
  return oneOf(DIVIDER_STYLES, value);
}

/** A padding preset (`none` to `xl`) or a safe CSS length; anything else is `undefined`. @exception default-path */
export function normalizePadding(value: unknown): string | undefined {
  const text = normalizeGap(value);
  if (text === undefined) return undefined;
  if ((GAP_PRESETS as readonly string[]).includes(text))
    return (PADDING_PRESETS as readonly string[]).includes(text)
      ? text
      : undefined;
  return text;
}

/** CSS value of a normalised padding. */
export function paddingCss(padding: string): string {
  if (padding === 'none') return '0';
  return padding in PADDING_VALUES
    ? `var(--war-space-${padding}, ${PADDING_VALUES[padding as WarStackPaddingPreset]})`
    : padding;
}

/** CSS value of a border radius preset. */
export function radiusCss(rounded: WarStackRounded): string {
  return RADIUS_VALUES[rounded];
}
