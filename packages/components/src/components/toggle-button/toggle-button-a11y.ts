/** Accessibility helpers for WarToggleButton: referenced text and WCAG contrast. */

/** Text content of the elements with these ids (space separated), looked up in the same tree as `host`. @exception default-path */
export function textOfIds(host: Element, ids: string | undefined): string {
  if (!ids?.trim()) return '';
  const root = host.getRootNode() as Document | ShadowRoot;
  return ids
    .split(/\s+/)
    .filter(Boolean)
    .map((id) => (root.getElementById?.(id)?.textContent ?? '').trim())
    .filter(Boolean)
    .join(' ');
}

export type Rgb = readonly [number, number, number];

/** Parses `#rgb`, `#rrggbb` and `rgb()/rgba()` values, as returned by getComputedStyle. */
export function parseRgb(value: string): Rgb | undefined {
  const v = value.trim().toLowerCase();
  const hex = /^#([\da-f]{3}|[\da-f]{6})$/.exec(v);
  if (hex) {
    const h = hex[1]!;
    const full = h.length === 3 ? [...h].map((c) => c + c).join('') : h;
    return [0, 2, 4].map((i) =>
      parseInt(full.slice(i, i + 2), 16),
    ) as unknown as Rgb;
  }
  const fn =
    /^rgba?\(\s*(\d+(?:\.\d+)?)[,\s]+(\d+(?:\.\d+)?)[,\s]+(\d+(?:\.\d+)?)/.exec(
      v,
    );
  return fn ? [Number(fn[1]), Number(fn[2]), Number(fn[3])] : undefined;
}

/** WCAG relative luminance of an sRGB colour. */
export function relativeLuminance([r, g, b]: Rgb): number {
  const lin = (c: number): number => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}

/** WCAG contrast ratio between two colours (1 to 21), or `undefined` when a colour cannot be read. */
export function contrastRatio(a: string, b: string): number | undefined {
  const ca = parseRgb(a);
  const cb = parseRgb(b);
  if (!ca || !cb) return undefined;
  const la = relativeLuminance(ca);
  const lb = relativeLuminance(cb);
  const [hi, lo] = la >= lb ? [la, lb] : [lb, la];
  return (hi + 0.05) / (lo + 0.05);
}

/** WCAG 2.2 AA: 4.5:1 for text (3:1 for large text), 3:1 for UI borders and icons. */
export function meetsAA(
  ratio: number | undefined,
  kind: 'text' | 'large-text' | 'ui' = 'text',
): boolean {
  if (ratio === undefined) return false;
  return ratio >= (kind === 'text' ? 4.5 : 3);
}
