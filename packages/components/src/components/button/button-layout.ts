

export { parseCssLength } from '../../functions/layout/parse-css-length.js';
export { parseLengthApproxPx } from '../../functions/layout/parse-length-approx-px.js';
export { isPlainObject } from '../../functions/layout/is-plain-object.js';
export { isBreakpointMap } from '../../functions/layout/is-breakpoint-map.js';
export { isCustomSizeObject } from '../../functions/layout/is-custom-size-object.js';
export { getUnknownBreakpointKeys } from '../../functions/layout/get-unknown-breakpoint-keys.js';
export { resolveBreakpointSeries } from '../../functions/layout/resolve-breakpoint-series.js';
export { resolveHitAreaLength } from '../../functions/layout/resolve-hit-area-length.js';
export { renderResponsiveCss } from '../../functions/layout/render-responsive-css.js';
export { getContainerAncestor } from '../../functions/layout/get-container-ancestor.js';
export const BUTTON_SIZES = ['xs', 'sm', 'md', 'lg', 'xl'] as const;
export const BUTTON_DENSITIES = ['compact', 'comfortable', 'spacious'] as const;
export const BUTTON_SHAPES = [
  'default',
  'square',
  'rounded',
  'pill',
  'circle',
] as const;
export const BUTTON_CONTENT_ALIGNS = [
  'start',
  'center',
  'end',
  'space-between',
] as const;
export const BUTTON_OVERFLOWS = ['visible', 'ellipsis', 'wrap', 'clip'] as const;
export const BUTTON_ICON_ALIGNS = ['center', 'top'] as const;
export const BUTTON_TEXT_ALIGNS = ['start', 'center', 'end'] as const;
export const BUTTON_SELF_ALIGNS = ['stretch', 'start', 'center', 'end'] as const;
export const BUTTON_RESPONSIVE_MODES = ['viewport', 'container'] as const;
export const BUTTON_HIT_AREAS = ['none', 'aa', 'aaa'] as const;
export const BUTTON_HIT_AREA_POINTERS = ['coarse', 'always'] as const;
export const BUTTON_BREAKPOINT_KEYS = ['base', 'sm', 'md', 'lg', 'xl'] as const;

export type WarButtonNamedSize = (typeof BUTTON_SIZES)[number];
export type WarButtonDensity = (typeof BUTTON_DENSITIES)[number];
export type WarButtonShape = (typeof BUTTON_SHAPES)[number];
export type WarButtonContentAlign = (typeof BUTTON_CONTENT_ALIGNS)[number];
export type WarButtonOverflow = (typeof BUTTON_OVERFLOWS)[number];
export type WarButtonIconAlign = (typeof BUTTON_ICON_ALIGNS)[number];
export type WarButtonTextAlign = (typeof BUTTON_TEXT_ALIGNS)[number];
export type WarButtonSelfAlign = (typeof BUTTON_SELF_ALIGNS)[number];
export type WarButtonResponsiveMode = (typeof BUTTON_RESPONSIVE_MODES)[number];
export type WarButtonHitArea = (typeof BUTTON_HIT_AREAS)[number] | (string & {}) | number;
export type WarButtonHitAreaPointer = (typeof BUTTON_HIT_AREA_POINTERS)[number];
export type WarButtonStableWidth = boolean | 'lock' | readonly string[];
export type WarButtonBreakpointKey = (typeof BUTTON_BREAKPOINT_KEYS)[number];
export type WarButtonBreakpointMap<T> = Partial<Record<WarButtonBreakpointKey, T>>;

export interface WarButtonCustomSize {
  height?: string | number;
  paddingInline?: string | number;
  fontSize?: string | number;
  iconSize?: string | number;
  gap?: string | number;
}

export type WarButtonSize =
  | WarButtonNamedSize
  | WarButtonCustomSize
  | WarButtonBreakpointMap<WarButtonNamedSize | WarButtonCustomSize>;

export interface WarButtonBreakpoints {
  sm?: number;
  md?: number;
  lg?: number;
  xl?: number;
}

export const DEFAULT_BUTTON_BREAKPOINTS: Readonly<Required<WarButtonBreakpoints>> = {
  sm: 640,
  md: 768,
  lg: 1024,
  xl: 1280,
};

export interface WarButtonSizeTokenEntry {
  readonly height: string;
  readonly heightPx: number;
  readonly paddingInline: string;
  readonly paddingInlinePx: number;
  readonly fontSize: string;
  readonly fontSizePx: number;
  readonly iconSize: string;
  readonly iconSizePx: number;
  readonly gap: string;
  readonly gapPx: number;
}

export const BUTTON_SIZE_TOKENS: Readonly<
  Record<WarButtonNamedSize, WarButtonSizeTokenEntry>
> = {
  xs: {
    height: '1.75rem',
    heightPx: 28,
    paddingInline: '0.5rem',
    paddingInlinePx: 8,
    fontSize: '0.75rem',
    fontSizePx: 12,
    iconSize: '0.875rem',
    iconSizePx: 14,
    gap: '0.25rem',
    gapPx: 4,
  },
  sm: {
    height: '2rem',
    heightPx: 32,
    paddingInline: '0.625rem',
    paddingInlinePx: 10,
    fontSize: '0.875rem',
    fontSizePx: 14,
    iconSize: '1rem',
    iconSizePx: 16,
    gap: '0.375rem',
    gapPx: 6,
  },
  md: {
    height: '2.25rem',
    heightPx: 36,
    paddingInline: '0.75rem',
    paddingInlinePx: 12,
    fontSize: '1rem',
    fontSizePx: 16,
    iconSize: '1.125rem',
    iconSizePx: 18,
    gap: '0.5rem',
    gapPx: 8,
  },
  lg: {
    height: '2.75rem',
    heightPx: 44,
    paddingInline: '1rem',
    paddingInlinePx: 16,
    fontSize: '1.125rem',
    fontSizePx: 18,
    iconSize: '1.25rem',
    iconSizePx: 20,
    gap: '0.5rem',
    gapPx: 8,
  },
  xl: {
    height: '3.25rem',
    heightPx: 52,
    paddingInline: '1.25rem',
    paddingInlinePx: 20,
    fontSize: '1.25rem',
    fontSizePx: 20,
    iconSize: '1.5rem',
    iconSizePx: 24,
    gap: '0.625rem',
    gapPx: 10,
  },
};

export interface WarButtonDensityDelta {
  readonly heightDelta: string;
  readonly heightDeltaPx: number;
  readonly gapDelta: string;
  readonly gapDeltaPx: number;
  readonly paddingBlock: string;
  readonly scale: string;
}

export const BUTTON_DENSITY_DELTAS: Readonly<
  Record<WarButtonDensity, WarButtonDensityDelta>
> = {
  compact: {
    heightDelta: '-0.25rem',
    heightDeltaPx: -4,
    gapDelta: '-0.125rem',
    gapDeltaPx: -2,
    paddingBlock: '0.0625rem',
    scale: '0.88',
  },
  comfortable: {
    heightDelta: '0rem',
    heightDeltaPx: 0,
    gapDelta: '0rem',
    gapDeltaPx: 0,
    paddingBlock: 'var(--war-space-2xs)',
    scale: '1',
  },
  spacious: {
    heightDelta: '0.375rem',
    heightDeltaPx: 6,
    gapDelta: '0.125rem',
    gapDeltaPx: 2,
    paddingBlock: 'var(--war-space-xs)',
    scale: '1.15',
  },
};

export interface NormalizedCssLength {
  readonly value?: string;
  readonly isNegative: boolean;
}

export const CSS_LENGTH_PATTERN =
  /^(?:0|-?\d+(?:\.\d+)?(?:px|rem|em|ch|ex|vw|vh|vmin|vmax|cqw|cqh|cqi|cqb|%)?|calc\(.+\)|min\(.+\)|max\(.+\)|clamp\(.+\))$/i;

/** Parses a JSON object or array attribute; anything else is `undefined`. */
export { parseJsonAttribute as parseJsonAttr } from '../../base/converters.js';

export const CUSTOM_SIZE_KEYS = new Set([
  'height',
  'paddingInline',
  'fontSize',
  'iconSize',
  'gap',
]);

export const BREAKPOINT_KEY_SET = new Set<string>(BUTTON_BREAKPOINT_KEYS);

export interface ResponsiveRuleInput {
  readonly size: WarButtonNamedSize | WarButtonCustomSize;
  readonly density: WarButtonDensity;
  readonly shape: WarButtonShape;
  readonly fullWidth: boolean;
  readonly contentAlign: WarButtonContentAlign;
  readonly overflow: WarButtonOverflow;
  readonly hasEndSlot: boolean;
}

// Names published in 2.0.0.
export { parseCssLength as normalizeCssLength } from '../../functions/layout/parse-css-length.js';
export { getUnknownBreakpointKeys as collectUnknownBreakpointKeys } from '../../functions/layout/get-unknown-breakpoint-keys.js';
export { renderResponsiveCss as buildResponsiveCss } from '../../functions/layout/render-responsive-css.js';
export { getContainerAncestor as findContainerAncestor } from '../../functions/layout/get-container-ancestor.js';
