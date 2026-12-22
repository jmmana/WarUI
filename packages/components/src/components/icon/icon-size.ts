/** A named size, or a number of CSS pixels (as a number or numeric text). */
export type WarIconSize = 'sm' | 'md' | 'lg' | 'xl' | number | `${number}` | '';

const NAMED_SIZES: Readonly<Record<string, readonly [number, string]>> = {
  sm: [16, '1rem'],
  md: [20, '1.25rem'],
  lg: [24, '1.5rem'],
  xl: [48, '3rem'],
};

/** Gets the pixel fallback and the token-driven CSS length of a size. */
export function getIconSize(size: WarIconSize | undefined): {
  pixels: number;
  css: string;
} {
  const key = String(size ?? '');
  if (Object.hasOwn(NAMED_SIZES, key)) {
    const [pixels, length] = NAMED_SIZES[key]!;
    return { pixels, css: `var(--war-icon-size-${key},${length})` };
  }
  const pixels = Number(key);
  return Number.isFinite(pixels) && pixels > 0
    ? { pixels, css: `${pixels}px` }
    : { pixels: 24, css: 'var(--war-icon-size,1.5rem)' };
}
