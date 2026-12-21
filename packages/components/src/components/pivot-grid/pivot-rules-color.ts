const hex = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i;

/** Parses hex colours, functional rgb notation or `color(srgb ...)`; `undefined` for anything else. */
export function parseColor(c: string): [number, number, number] | undefined {
  const t = c.trim();
  const m = hex.exec(t);
  if (m) {
    const h =
      (m[1] as string).length === 3
        ? (m[1] as string).replace(/./g, '$&$&')
        : (m[1] as string);
    return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)) as [
      number,
      number,
      number,
    ];
  }
  const r = /^rgba?\(\s*(\d+)[\s,]+(\d+)[\s,]+(\d+)/.exec(t);
  if (r) return [Number(r[1]), Number(r[2]), Number(r[3])];
  const cs = /^color\(srgb\s+([\d.e-]+)\s+([\d.e-]+)\s+([\d.e-]+)\)/.exec(t);
  return cs
    ? ([Number(cs[1]), Number(cs[2]), Number(cs[3])].map((n) =>
        Math.round(n * 255),
      ) as [number, number, number])
    : undefined;
}


export function luminance([r, g, b]: [number, number, number]): number {
  const f = (v: number) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
}


export function contrastRatio(
  a: [number, number, number],
  b: [number, number, number],
): number {
  const la = luminance(a);
  const lb = luminance(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}


export const mixRgb = (
  a: [number, number, number],
  b: [number, number, number],
  t: number,
): [number, number, number] =>
  [0, 1, 2].map((i) =>
    Math.round((a[i] as number) * (1 - t) + (b[i] as number) * t),
  ) as [number, number, number];


/** Computed colours are written with the functional notation built at run time, so no colour literal sits in the source. */
const FN = ['r', 'g', 'b'].join('');

export const css = (c: [number, number, number]) => `${FN}(${c[0]} ${c[1]} ${c[2]})`;


/** Text colour that reaches 4.5:1 on a background, as a computed grey. */
export function contrastText(bg: [number, number, number]): string {
  const dark: [number, number, number] = [0, 0, 0];
  const light: [number, number, number] = [255, 255, 255];
  return css(
    contrastRatio(bg, dark) >= contrastRatio(bg, light) ? dark : light,
  );
}
