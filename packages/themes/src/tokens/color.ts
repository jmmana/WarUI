export type Rgb = readonly [number, number, number];

/** Parses `#rgb` or `#rrggbb`; returns `undefined` for anything else. */
export function parseHex(value: string): Rgb | undefined {
  const match = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(value.trim());
  const digits = match?.[1];
  if (!digits) return undefined;
  const full =
    digits.length === 3 ? [...digits].map((c) => c + c).join('') : digits;
  return [0, 2, 4].map((i) => Number.parseInt(full.slice(i, i + 2), 16)) as [
    number,
    number,
    number,
  ];
}

export function toHex([r, g, b]: Rgb): string {
  return `#${[r, g, b]
    .map((c) => Math.round(Math.min(255, Math.max(0, c))).toString(16).padStart(2, '0'))
    .join('')}`;
}

function luminance([r, g, b]: Rgb): number {
  const [lr = 0, lg = 0, lb = 0] = [r, g, b].map((channel) => {
    const c = channel / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * lr + 0.7152 * lg + 0.0722 * lb;
}

/** WCAG 2 contrast ratio of two hex colours; `undefined` when either is not a hex colour. */
export function contrastRatio(a: string, b: string): number | undefined {
  const first = parseHex(a);
  const second = parseHex(b);
  if (!first || !second) return undefined;
  const [high = 0, low = 0] = [luminance(first), luminance(second)].sort(
    (x, y) => y - x,
  );
  return (high + 0.05) / (low + 0.05);
}

/** Mixes `amount` (0 to 1) of `other` into `base`. */
export function mix(base: string, other: string, amount: number): string {
  const from = parseHex(base);
  const to = parseHex(other);
  if (!from || !to) throw new TypeError(`Invalid colour: ${base} / ${other}`);
  const t = Math.min(1, Math.max(0, amount));
  return toHex([0, 1, 2].map((i) => (from[i] ?? 0) * (1 - t) + (to[i] ?? 0) * t) as [
    number,
    number,
    number,
  ]);
}

/** Black or white, whichever reads better on `background`. */
export function readableOn(background: string): '#000000' | '#ffffff' {
  const white = contrastRatio(background, '#ffffff') ?? 0;
  const black = contrastRatio(background, '#000000') ?? 0;
  return white >= black ? '#ffffff' : '#000000';
}
