export type WarGridDirection = 'ltr' | 'rtl' | 'auto';

const RTL_LANGS = new Set([
  'ar',
  'he',
  'fa',
  'ur',
  'ps',
  'sd',
  'yi',
  'dv',
  'ug',
]);

/** Resolves the effective direction from the option, an ancestor dir attribute and the locale. */
export function resolveGridDirection(
  direction: WarGridDirection,
  hints: {
    readonly ancestorDir?: string | null;
    readonly locale?: string;
  } = {},
): 'ltr' | 'rtl' {
  if (direction !== 'auto') return direction;
  const dir = hints.ancestorDir?.toLowerCase();
  if (dir === 'rtl' || dir === 'ltr') return dir;
  const lang = hints.locale?.split(/[-_]/)[0]?.toLowerCase();
  return lang && RTL_LANGS.has(lang) ? 'rtl' : 'ltr';
}

/**
 * Logical scroll offset from the start edge. In rtl, browsers report scrollLeft as
 * zero or negative from the right edge; this returns the same positive value everywhere.
 */
export function getScrollStart(
  scrollLeft: number,
  dir: 'ltr' | 'rtl',
  scrollWidth: number,
  clientWidth: number,
): number {
  if (dir === 'ltr') return scrollLeft;
  const max = Math.max(0, scrollWidth - clientWidth);
  // Chromium/Firefox: 0 (start) down to -max. Legacy WebKit: max (start) down to 0.
  return scrollLeft <= 0 ? -scrollLeft : max - scrollLeft;
}

/** Converts a logical start offset to the scrollLeft value for the browser model in use. */
export function setScrollStart(
  start: number,
  dir: 'ltr' | 'rtl',
  scrollWidth: number,
  clientWidth: number,
  legacy = false,
): number {
  const max = Math.max(0, scrollWidth - clientWidth);
  const s = Math.min(Math.max(start, 0), max);
  if (dir === 'ltr') return s;
  return legacy ? max - s : -s;
}

/** Mirrors a column order for rtl: the first column sits at the right. */
export function mirrorColumnOrder<T>(
  columns: readonly T[],
  dir: 'ltr' | 'rtl',
): readonly T[] {
  return dir === 'rtl' ? [...columns].reverse() : columns;
}
