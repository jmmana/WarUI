/**
 * Tree-shakeable `ring` core module for `@warlockcode/warui-core/spinner`.
 * Contains zero browser runtime globals and zero secondary decorative variant modules.
 */

export const SPINNER_SIZE_TOKENS = {
  xs: { rem: '1rem', px: 16 },
  sm: { rem: '1.5rem', px: 24 },
  md: { rem: '2rem', px: 32 },
  lg: { rem: '3rem', px: 48 },
  xl: { rem: '4rem', px: 64 },
} as const;

export type SpinnerPresetSize = keyof typeof SPINNER_SIZE_TOKENS;

export interface RingProgressMetrics {
  readonly fraction: number;
  readonly percent: number;
  readonly dasharray: string;
  readonly ariaValuenow: string;
}

/** Resolves a size preset (`xs`–`xl`) or numeric/px string into pixel dimensions for zero-CLS SSR. */
export function resolveSpinnerSizePx(size: string | undefined): number {
  const key = (size ?? 'md').trim().toLowerCase();
  if (key in SPINNER_SIZE_TOKENS) {
    return SPINNER_SIZE_TOKENS[key as SpinnerPresetSize].px;
  }
  const pxMatch = /^(\d+(?:\.\d+)?)\s*(?:px)?$/i.exec(key);
  if (pxMatch) {
    const parsed = Number(pxMatch[1]);
    if (Number.isFinite(parsed) && parsed > 0) return parsed;
  }
  const remMatch = /^(\d+(?:\.\d+)?)\s*r?em$/i.exec(key);
  if (remMatch) {
    const parsed = Number(remMatch[1]);
    if (Number.isFinite(parsed) && parsed > 0) return Math.round(parsed * 16);
  }
  return SPINNER_SIZE_TOKENS.md.px;
}

/** Computes determinate ring progress metrics without DOM dependencies. */
export function computeRingProgress(
  value: number,
  min = 0,
  max = 100,
): RingProgressMetrics {
  const safeMin = Number.isFinite(min) ? min : 0;
  const safeMax = Number.isFinite(max) && max > safeMin ? max : safeMin + 100;
  const safeVal = Number.isFinite(value)
    ? Math.min(safeMax, Math.max(safeMin, value))
    : safeMin;
  const fraction = (safeVal - safeMin) / (safeMax - safeMin);
  const percent = Math.round(fraction * 100);
  const arc = Number((fraction * 100).toFixed(4));
  return {
    fraction,
    percent,
    dasharray: `${arc} 100`,
    ariaValuenow: String(safeVal),
  };
}

/** Resolves the accessible role for the spinner core. */
export function resolveSpinnerAriaRole(options: {
  determinate?: boolean;
  decorative?: boolean;
  role?: 'auto' | 'progressbar' | 'status' | 'none';
}): 'progressbar' | 'status' | undefined {
  if (options.decorative || options.role === 'none') return undefined;
  if (options.role === 'progressbar' || options.role === 'status') {
    return options.role;
  }
  return options.determinate ? 'progressbar' : 'status';
}

/** Minimal ring CSS including `prefers-reduced-motion` support for zero-dependency SSR. */
export const RING_CORE_CSS = `
@media (prefers-reduced-motion: reduce) {
  :host(:not([data-keep-motion])) * { animation: none !important; transition: none !important; }
}
:host {
  position: relative;
  display: inline-flex;
  align-items: center;
  vertical-align: middle;
  box-sizing: border-box;
}
.ring {
  inline-size: var(--war-spinner-size, 2rem);
  block-size: var(--war-spinner-size, 2rem);
  aspect-ratio: 1;
  flex: none;
  overflow: visible;
  fill: none;
  transform: rotate(-90deg);
}
`.trim();
