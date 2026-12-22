/**
 * Colours a sheet stores as data: the starting values of the colour fields and
 * the text colour that reads on a fill. They belong to the content, not to the
 * theme.
 */
export const DEFAULT_TEXT_COLOR = '#c00000';
export const DEFAULT_FILL_COLOR = '#fff2a8';
export const RULE_TEXT_COLOR = '#1a1a1a';
export const RULE_FILL_COLOR = '#ffe08a';

/** Returns black or white, whichever reads on a `#rrggbb` fill. */
export function getReadableColor(fill: string): string | undefined {
  const m = /^#([0-9a-f]{6})$/i.exec(fill);
  if (!m) return undefined;
  const n = Number.parseInt(m[1]!, 16);
  const light =
    0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255);
  return light > 140 ? '#111111' : '#ffffff';
}
