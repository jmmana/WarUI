import { toLinear, rgbUnit } from './spaces.js';
import type { SwatchesHost } from './features.js';
import { type Full, rec, priv } from './war-color-picker-a11y-internals.js';

/* ---- contrast audit (COLO-A08-F20) ---- */
export interface ContrastEntry {
  pair: string;
  foreground: string;
  background: string;
  ratio: number;
  required: number;
  pass: boolean;
  element: string;
}

const luminance = (rgb: number[]) => {
  const [r, g, b] = rgb.map(toLinear) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

/** WCAG 2 contrast ratio of two opaque sRGB colours in 0..1. */
export function wcagRatio(a: number[], b: number[]): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [
    number,
    number,
  ];
  return (hi + 0.05) / (lo + 0.05);
}

const PAIRS: [string, string, string, 'text' | 'ui'][] = [
  ['text on surface', '--war-color-on-surface', '--war-color-surface', 'text'],
  ['border on surface', '--war-color-border', '--war-color-surface', 'ui'],
  [
    'focus outer ring on surface',
    '--war-focus-ring-outer',
    '--war-color-surface',
    'ui',
  ],
];

function token(host: SwatchesHost, name: string): number[] | undefined {
  const raw = host.ownerDocument.defaultView
    ?.getComputedStyle(host)
    .getPropertyValue(name)
    .trim();
  const fallback =
    name === '--war-focus-ring-outer' ? '--war-color-on-surface' : '';
  if (!raw) return fallback ? token(host, fallback) : undefined;
  const c = (
    host as unknown as { parseAny(v: string): Full | undefined }
  ).parseAny(raw);
  return c ? rgbUnit(c) : undefined;
}

/** Measures the chrome token pairs against the minimums of the active contrast mode. */
export function contrastReport(host: SwatchesHost): ContrastEntry[] {
  const high =
    host.getAttribute('data-contrast') === 'high' ||
    rec(host).contrast === 'high';
  const out: ContrastEntry[] = [];
  for (const [pair, fg, bg, kind] of PAIRS) {
    const a = token(host, fg);
    const b = token(host, bg);
    if (!a || !b) continue;
    const required = kind === 'text' ? (high ? 7 : 4.5) : high ? 4.5 : 3;
    const ratio = Math.round(wcagRatio(a, b) * 100) / 100;
    out.push({
      pair,
      foreground: fg,
      background: bg,
      ratio,
      required,
      pass: ratio >= required,
      element: 'war-color-picker',
    });
  }
  const against = rec(host).showContrastAgainst as string | undefined;
  const ref = against
    ? (host as unknown as { parseAny(v: string): Full | undefined }).parseAny(
        against,
      )
    : undefined;
  if (ref) {
    const ratio =
      Math.round(wcagRatio(rgbUnit(priv(host).color), rgbUnit(ref)) * 100) /
      100;
    out.push({
      pair: 'current color on reference',
      foreground: 'value',
      background: String(against),
      ratio,
      required: 3,
      pass: ratio >= 3,
      element: 'value',
    });
  }
  return out;
}

const lastAudit = new WeakMap<object, string>();

export function runAudit(host: SwatchesHost): void {
  if (rec(host).auditContrast !== true) return;
  const report = contrastReport(host);
  if (!report.length) return;
  const key = JSON.stringify(report);
  if (lastAudit.get(host) === key) return;
  lastAudit.set(host, key);
  host.event('contrastAudit', { report });
  (rec(host).onContrastAudit as ((r: ContrastEntry[]) => void) | undefined)?.(
    report,
  );
}
