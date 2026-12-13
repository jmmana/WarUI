/** Normalises a CSS hex colour to lowercase #rrggbb; returns undefined when invalid. */
export function normalizeGridColor(value: string): string | undefined {
  const m = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(value.trim());
  if (!m) return undefined;
  const h = m[1]!.toLowerCase();
  return `#${h.length === 3 ? [...h].map((c) => c + c).join('') : h}`;
}

/** Validates a colour against the palette; custom colours need allowCustom. */
export function validateGridColor(
  value: string,
  palette: readonly string[],
  allowCustom = false,
): { valid: boolean; color?: string } {
  const color = normalizeGridColor(value);
  if (!color) return { valid: false };
  const inPalette = palette.map((p) => normalizeGridColor(p)).includes(color);
  return inPalette || allowCustom
    ? { valid: true, color }
    : { valid: false, color };
}
