/**
 * Theming helpers of WarDiagram (A25): colour parsing and contrast, data-driven
 * style rules, colour scales built from tokens, theme CSS generation and
 * design-token JSON import/export. No DOM access.
 */

export interface DiagramRgb {
  r: number;
  g: number;
  b: number;
}

/** Parses #rgb, #rrggbb and rgb()/rgba() text; anything else is undefined. */
export function parseDiagramColor(text: string): DiagramRgb | undefined {
  const t = text.trim().toLowerCase();
  const hex = /^#([0-9a-f]{3}|[0-9a-f]{6})$/.exec(t);
  if (hex) {
    const h = hex[1]!.length === 3 ? [...hex[1]!].map((c) => c + c).join('') : hex[1]!;
    return { r: parseInt(h.slice(0, 2), 16), g: parseInt(h.slice(2, 4), 16), b: parseInt(h.slice(4, 6), 16) };
  }
  const rgb = /^rgba?\(\s*(\d{1,3})[\s,]+(\d{1,3})[\s,]+(\d{1,3})/.exec(t);
  if (rgb) return { r: Math.min(255, +rgb[1]!), g: Math.min(255, +rgb[2]!), b: Math.min(255, +rgb[3]!) };
  return undefined;
}

function luminance({ r, g, b }: DiagramRgb): number {
  const f = (v: number) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
}

/** WCAG contrast ratio of two colour strings, or undefined when either cannot be parsed. */
export function diagramContrastRatio(a: string, b: string): number | undefined {
  const ca = parseDiagramColor(a);
  const cb = parseDiagramColor(b);
  if (!ca || !cb) return undefined;
  const [hi, lo] = [luminance(ca), luminance(cb)].sort((x, y) => y - x) as [number, number];
  return (hi + 0.05) / (lo + 0.05);
}

export type DiagramContrastGrade = 'AAA' | 'AA' | 'AA-large' | 'fail';

export function gradeContrast(ratio: number): DiagramContrastGrade {
  return ratio >= 7 ? 'AAA' : ratio >= 4.5 ? 'AA' : ratio >= 3 ? 'AA-large' : 'fail';
}

export type DiagramRuleOp = 'eq' | 'ne' | 'gt' | 'gte' | 'lt' | 'lte' | 'in' | 'contains';

export interface DiagramStyleRule {
  field: string;
  op: DiagramRuleOp;
  value: unknown;
  /** Style class added when the rule matches. */
  className: string;
}

function readPath(data: unknown, path: string): unknown {
  let v = data;
  for (const k of path.split('.')) {
    if (v === null || typeof v !== 'object') return undefined;
    v = (v as Record<string, unknown>)[k];
  }
  return v;
}

export function ruleMatches(rule: DiagramStyleRule, data: unknown): boolean {
  const v = readPath(data, rule.field);
  const w = rule.value;
  switch (rule.op) {
    case 'eq': return v === w;
    case 'ne': return v !== w;
    case 'gt': return Number(v) > Number(w);
    case 'gte': return Number(v) >= Number(w);
    case 'lt': return Number(v) < Number(w);
    case 'lte': return Number(v) <= Number(w);
    case 'in': return Array.isArray(w) && w.includes(v);
    case 'contains': return typeof v === 'string' && typeof w === 'string' && v.includes(w);
  }
}

/** Class names for data, in rule order and without duplicates. */
export function evaluateStyleRules(rules: readonly DiagramStyleRule[], data: unknown): string[] {
  return [...new Set(rules.filter((r) => ruleMatches(r, data)).map((r) => r.className))];
}

/** A callback style resolver; a throwing callback yields no classes instead of breaking rendering. */
export function safeStyleCallback<T>(fn: (item: T) => string | string[] | undefined, item: T): string[] {
  try {
    const out = fn(item);
    return out === undefined ? [] : Array.isArray(out) ? out : [out];
  } catch {
    return [];
  }
}

/** A CSS colour mixed from two token references; `t` in [0, 1] goes from `from` to `to`. */
export function tokenColorScale(from: string, to: string, t: number): string {
  const p = Math.round(Math.min(1, Math.max(0, t)) * 100);
  return `color-mix(in srgb, var(${to}) ${p}%, var(${from}))`;
}

export function scaleStops(values: readonly number[], from: string, to: string): Array<{ value: number; color: string }> {
  const min = Math.min(...values);
  const max = Math.max(...values);
  return values.map((value) => ({ value, color: tokenColorScale(from, to, max === min ? 0 : (value - min) / (max - min)) }));
}

const UNSAFE_VALUE = /[;{}<>]|url\s*\(|expression\s*\(|@import|\/\*/i;

/** True when a token value is safe to put in a stylesheet or style property (no injection vectors). */
export function isSafeTokenValue(value: string): boolean {
  return value.length <= 200 && !UNSAFE_VALUE.test(value);
}

export function sanitizeTokens(tokens: Readonly<Record<string, string>>): { tokens: Record<string, string>; rejected: string[] } {
  const out: Record<string, string> = {};
  const rejected: string[] = [];
  for (const [name, value] of Object.entries(tokens)) {
    const key = name.replace(/^--war-diagram-/, '');
    if (/^[a-z][a-z0-9-]*$/.test(key) && isSafeTokenValue(value)) out[key] = value.trim();
    else rejected.push(name);
  }
  return { tokens: out, rejected };
}

/** Plain CSS for a set of token overrides scoped to `selector`. */
export function generateThemeCss(tokens: Readonly<Record<string, string>>, selector = 'war-diagram'): string {
  const { tokens: safe } = sanitizeTokens(tokens);
  const body = Object.entries(safe).map(([k, v]) => `  --war-diagram-${k}: ${v};`).join('\n');
  return `${selector} {\n${body}\n}\n`;
}

export interface DiagramDesignTokenFile {
  [name: string]: { $value: string; $type: string };
}

export function exportDesignTokens(tokens: Readonly<Record<string, string>>): string {
  const out: DiagramDesignTokenFile = {};
  for (const [name, value] of Object.entries(sanitizeTokens(tokens).tokens))
    out[name] = { $value: value, $type: /^(#|rgb|color-mix|var\(--war-color)/.test(value) ? 'color' : /(px|rem|em|ms|s)$/.test(value) ? 'dimension' : 'other' };
  return JSON.stringify(out, null, 2);
}

export function importDesignTokens(json: string): { tokens: Record<string, string>; errors: string[] } {
  const errors: string[] = [];
  let parsed: unknown;
  try {
    parsed = JSON.parse(json);
  } catch {
    return { tokens: {}, errors: ['invalid-json'] };
  }
  if (parsed === null || typeof parsed !== 'object' || Array.isArray(parsed)) return { tokens: {}, errors: ['not-an-object'] };
  const raw: Record<string, string> = {};
  for (const [name, entry] of Object.entries(parsed as Record<string, unknown>)) {
    const value = entry !== null && typeof entry === 'object' ? (entry as { $value?: unknown }).$value : undefined;
    if (typeof value === 'string') raw[name] = value;
    else errors.push(`bad-entry:${name}`);
  }
  const { tokens, rejected } = sanitizeTokens(raw);
  return { tokens, errors: [...errors, ...rejected.map((r) => `rejected:${r}`)] };
}
