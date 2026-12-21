/* ----------------------------- F15 contrast ------------------------- */

/** Parses a CSS colour into red, green and blue channels. */
export function parseColor(c: string): [number, number, number] | undefined {
  const s = c.trim().toLowerCase();
  let m = /^#([0-9a-f]{3})$/.exec(s);
  if (m) {
    const h = m[1] as string;
    return [0, 1, 2].map((i) => parseInt((h[i] as string).repeat(2), 16)) as [
      number,
      number,
      number,
    ];
  }
  m = /^#([0-9a-f]{6})/.exec(s);
  if (m) {
    const h = m[1] as string;
    return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)) as [
      number,
      number,
      number,
    ];
  }
  const r = /^rgba?\(\s*(\d+)[\s,]+(\d+)[\s,]+(\d+)/.exec(s);
  if (r) return [Number(r[1]), Number(r[2]), Number(r[3])];
  return undefined;
}


/** Computes the relative luminance of a colour. */
export function computeLuminance([r, g, b]: [number, number, number]): number {
  const f = (v: number): number => {
    const x = v / 255;
    return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
}


/** Computes the WCAG contrast ratio between two colours. */
export function computeContrastRatio(a: string, b: string): number | undefined {
  const ca = parseColor(a);
  const cb = parseColor(b);
  if (!ca || !cb) return undefined;
  const la = computeLuminance(ca);
  const lb = computeLuminance(cb);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}


export interface WarPivotGridContrastPair {
  id: string;
  foreground: string;
  background: string;
  /** Large text or UI component boundary uses 3:1. */
  threshold?: 3 | 4.5;
}


export interface WarPivotGridContrastIssue {
  id: string;
  ratio: number;
  required: number;
}


/** Lists the colour pairs that fall below the required contrast ratio. */
export function getContrastIssues(
  pairs: readonly WarPivotGridContrastPair[],
): WarPivotGridContrastIssue[] {
  const out: WarPivotGridContrastIssue[] = [];
  for (const p of pairs) {
    const ratio = computeContrastRatio(p.foreground, p.background);
    const required = p.threshold ?? 4.5;
    if (ratio !== undefined && ratio < required)
      out.push({ id: p.id, ratio: Math.round(ratio * 100) / 100, required });
  }
  return out;
}


/** Foreground and background of the rendered theme, read from computed style. */
export function getThemeContrastPairs(
  host: Element,
  view: Window | null = host.ownerDocument.defaultView,
): WarPivotGridContrastPair[] {
  const cs = view?.getComputedStyle(host);
  if (!cs) return [];
  const fg = cs.color;
  const bg = cs.backgroundColor;
  const ring = cs.getPropertyValue('--war-focus-ring-color').trim();
  const pairs: WarPivotGridContrastPair[] = [
    { id: 'theme:text', foreground: fg, background: bg },
  ];
  if (ring)
    pairs.push({
      id: 'theme:focus-ring',
      foreground: ring,
      background: bg,
      threshold: 3,
    });
  return pairs;
}


/** Non-colour cue for each built-in conditional format preset. */
export const CONDITIONAL_PRESET_CUES: Record<
  string,
  { icon: string; ariaText: string }
> = {
  positive: { icon: '▲', ariaText: 'above target' },
  negative: { icon: '▼', ariaText: 'below target' },
  warning: { icon: '!', ariaText: 'warning' },
  neutral: { icon: '●', ariaText: 'on target' },
};
