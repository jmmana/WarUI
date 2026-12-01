import {
  currentViewport,
  isDevelopment,
  isValidLength,
  parseLengthPx,
  type LengthEnv,
} from './length.js';

export type PresentationMode =
  'modal' | 'inline' | 'popover' | 'drawer' | 'sheet';

/** Documented width token values. Override a token to retheme a preset. */
export const WIDTH_PRESETS = {
  sm: '24rem',
  md: '32rem',
  lg: '40rem',
  xl: '48rem',
} as const;
export type WidthPreset = keyof typeof WIDTH_PRESETS;

export const WIDTH_TOKENS: Record<WidthPreset, string> = {
  sm: '--war-command-palette-width-sm',
  md: '--war-command-palette-width-md',
  lg: '--war-command-palette-width-lg',
  xl: '--war-command-palette-width-xl',
};

export const DEFAULT_WIDTH_PRESET: WidthPreset = 'md';
/** Total gutter kept free in modal mode (8px per side). */
export const VIEWPORT_GUTTER_PX = 16;

export interface WidthOptions {
  mode: PresentationMode;
  /** A preset name or a CSS length. Invalid values fall back to 'md'. */
  width?: string;
  minWidth?: string;
  maxWidth?: string;
  /** Popover only. Used when `width` is not set explicitly. */
  matchAnchorWidth?: boolean;
  /** Measured anchor width in pixels, for `matchAnchorWidth`. */
  anchorWidth?: number;
  /** Receives the development warning. Defaults to console.warn. */
  warn?: (message: string) => void;
}

export interface ResolvedWidth {
  /** CSS value for `width`. Undefined when the mode ignores width. */
  css: string | undefined;
  /** True in sheet mode, which always spans the viewport width. */
  ignored: boolean;
  preset?: WidthPreset;
}

interface WidthPlan {
  ignored: boolean;
  preset?: WidthPreset;
  base: string;
  min?: string;
  max?: string;
  modal: boolean;
}

function isPreset(value: string): value is WidthPreset {
  return Object.keys(WIDTH_PRESETS).includes(value);
}

function clean(value: string | undefined): string | undefined {
  return isValidLength(value) ? value.trim() : undefined;
}

function planWidth(options: WidthOptions): WidthPlan {
  const modal = options.mode === 'modal';
  if (options.mode === 'sheet') return { ignored: true, base: '100%', modal };
  const min = clean(options.minWidth);
  const max = clean(options.maxWidth);
  const bounds = { ...(min && { min }), ...(max && { max }) };
  const fromPreset = (preset: WidthPreset): WidthPlan => ({
    ignored: false,
    preset,
    base: WIDTH_PRESETS[preset],
    modal,
    ...bounds,
  });
  const fromLength = (base: string): WidthPlan => ({
    ignored: false,
    base,
    modal,
    ...bounds,
  });

  const raw = options.width?.trim();
  if (!raw) {
    const anchor = options.anchorWidth;
    if (
      options.mode === 'popover' &&
      options.matchAnchorWidth &&
      anchor !== undefined &&
      Number.isFinite(anchor) &&
      anchor > 0
    ) {
      return fromLength(`${anchor}px`);
    }
    if (options.mode === 'inline') return fromLength('100%');
    return fromPreset(DEFAULT_WIDTH_PRESET);
  }
  if (isPreset(raw)) return fromPreset(raw);
  if (isValidLength(raw)) return fromLength(raw);
  return fromPreset(DEFAULT_WIDTH_PRESET);
}

/**
 * Resolves the CSS width. The bounds are applied as
 * `min(max(width, minWidth), maxWidth)`, so maxWidth wins when the bounds
 * conflict, and modal mode additionally stays within the viewport minus the
 * gutter.
 */
export function resolveWidth(
  options: WidthOptions,
  env: LengthEnv = currentViewport(),
): ResolvedWidth {
  const plan = planWidth(options);
  if (plan.ignored) return { css: undefined, ignored: true };

  if (plan.min !== undefined && plan.max !== undefined && isDevelopment()) {
    const lo = parseLengthPx(plan.min, env);
    const hi = parseLengthPx(plan.max, env);
    if (lo !== undefined && hi !== undefined && lo > hi) {
      (options.warn ?? console.warn)(
        `[war-command-palette] minWidth (${plan.min}) is greater than maxWidth (${plan.max}); maxWidth wins.`,
      );
    }
  }

  let css = plan.preset
    ? `var(${WIDTH_TOKENS[plan.preset]}, ${plan.base})`
    : plan.base;
  if (plan.min !== undefined) css = `max(${css}, ${plan.min})`;
  if (plan.max !== undefined) css = `min(${css}, ${plan.max})`;
  if (plan.modal) css = `min(${css}, calc(100vw - ${VIEWPORT_GUTTER_PX}px))`;
  return { css, ignored: false, ...(plan.preset && { preset: plan.preset }) };
}

/**
 * Numeric twin of resolveWidth. Returns undefined when the mode ignores width
 * or a length needs layout information (percentages, math functions).
 */
export function resolveWidthPx(
  options: WidthOptions,
  env: LengthEnv,
): number | undefined {
  const plan = planWidth(options);
  if (plan.ignored) return undefined;
  let px = parseLengthPx(plan.base, env);
  if (px === undefined) return undefined;
  if (plan.min !== undefined) {
    const lo = parseLengthPx(plan.min, env);
    if (lo === undefined) return undefined;
    px = Math.max(px, lo);
  }
  if (plan.max !== undefined) {
    const hi = parseLengthPx(plan.max, env);
    if (hi === undefined) return undefined;
    px = Math.min(px, hi);
  }
  if (plan.modal) px = Math.min(px, env.viewportWidth - VIEWPORT_GUTTER_PX);
  return Math.max(0, px);
}