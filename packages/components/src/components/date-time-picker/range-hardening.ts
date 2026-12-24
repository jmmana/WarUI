/** Security and robustness helpers for the range picker (DATE-A27). */
import { getNetworkCalls } from './range-migration-audits.js';
import { orderRange, parseIso, type IsoRange } from './range-tools-core.js';

/** F01: counts requests made through a wrapped fetch. */
export function createRequestCounter(
  real: (url: string) => unknown = () => undefined,
) {
  let count = 0;
  return {
    fetch: (url: string) => {
      count++;
      return real(url);
    },
    get count() {
      return count;
    },
  };
}

/** F02: telemetry patterns in source text. */
export function getTelemetryFindings(source: string): string[] {
  const extra = ['analytics', 'gtag', 'dataLayer', 'sentry', 'segment'].filter(
    (w) => new RegExp(`\\b${w}\\b`, 'i').test(source),
  );
  return [...getNetworkCalls(source), ...extra];
}

/** F03: which locales the runtime formats without downloading anything. */
export const offlineLocales = (wanted: readonly string[]): string[] =>
  Intl.DateTimeFormat.supportedLocalesOf(wanted as string[]);

/** F04/F05: a CSP header the picker works under, and the style strategy it picks. */
export function cspHeader(nonce?: string): string {
  const style = nonce ? `'self' 'nonce-${nonce}'` : "'self'";
  return `default-src 'self'; script-src 'self'; style-src ${style}; object-src 'none'`;
}
export function styleStrategy(env: {
  adoptedStyleSheets: boolean;
  nonce?: string;
}): 'adopted' | 'nonce' | 'external' {
  if (env.adoptedStyleSheets) return 'adopted';
  return env.nonce ? 'nonce' : 'external';
}

/** F06/F07: labels are text, never markup. */
export const escapeLabel = (s: string): string =>
  s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
export const stripTags = (s: string): string => s.replace(/<[^>]*>/g, '');

/** F08: template sanitizer that keeps only allowed tags, without attributes. */
export function sanitizeTemplate(
  html: string,
  allowed: readonly string[] = ['b', 'i', 'span', 'em', 'strong'],
): string {
  return html
    .replace(/<(script|style)\b[\s\S]*?<\/\1>/gi, '')
    .replace(/<\/?([a-z][a-z0-9]*)\b[^>]*>/gi, (m, tag: string) =>
      allowed.includes(tag.toLowerCase())
        ? m.startsWith('</')
          ? `</${tag.toLowerCase()}>`
          : `<${tag.toLowerCase()}>`
        : '',
    );
}

/** F09: rich content only passes through an adopter-supplied sanitizer. */
export const renderRich = (
  html: string,
  sanitizer?: (h: string) => string,
): string => (sanitizer ? sanitizer(html) : escapeLabel(html));

/** F10: invalid bounds become empty plus one deduplicated issue each. */
export function sanitizeBounds(
  input: Record<string, unknown>,
  mode: 'lenient' | 'strict' = 'lenient',
) {
  const issues = new Set<string>();
  const value: Record<string, string | undefined> = {};
  for (const [k, v] of Object.entries(input)) {
    if (v === undefined) continue;
    if (typeof v === 'string' && parseIso(v)) value[k] = v;
    else issues.add(`${k}: invalid date`);
  }
  if (mode === 'strict' && issues.size)
    throw new RangeError([...issues].join('; '));
  return { value, issues: [...issues] };
}

/** F11: reversed ranges are reordered and flagged. */
export function normalizeRange(
  a: string,
  b: string,
): { range: IsoRange; reversed: boolean } {
  return { range: orderRange(a, b), reversed: a > b };
}

/** F12: conflicting constraints resolve to a clear status instead of a crash. */
export function resolveConstraints(
  min: string | undefined,
  max: string | undefined,
  disabled: readonly string[] = [],
) {
  if (min && max && min > max)
    return { status: 'conflict' as const, min: undefined, max: undefined };
  if (min && max && disabled.length) {
    const span = (Date.parse(max) - Date.parse(min)) / 86400000 + 1;
    if (disabled.filter((d) => d >= min && d <= max).length >= span)
      return { status: 'nothing-selectable' as const, min, max };
  }
  return { status: 'ok' as const, min, max };
}

/** F13: simple prop type check against a schema. */
export function checkPropTypes(
  props: Record<string, unknown>,
  schema: Record<string, 'string' | 'number' | 'boolean'>,
) {
  return Object.entries(props).flatMap(([k, v]) => {
    if (!(k in schema)) return [`${k}: unknown prop`];
    return typeof v === schema[k]
      ? []
      : [`${k}: expected ${schema[k]}, got ${typeof v}`];
  });
}

/** F14: merging options never touches the prototype chain. */
export function safeMerge(
  target: Record<string, unknown>,
  source: Record<string, unknown>,
): Record<string, unknown> {
  const out: Record<string, unknown> = { ...target };
  for (const k of Object.keys(source)) {
    if (k === '__proto__' || k === 'constructor' || k === 'prototype') continue;
    const s = source[k];
    const t = out[k];
    out[k] =
      s &&
      typeof s === 'object' &&
      !Array.isArray(s) &&
      t &&
      typeof t === 'object'
        ? safeMerge(t as Record<string, unknown>, s as Record<string, unknown>)
        : s;
  }
  return out;
}

/** F15: typed input parsing with a length cap and a strict alphabet. */
export function parseTypedDate(text: string): string | undefined {
  if (text.length > 32 || !/^[\d\-/.\s]+$/.test(text)) return undefined;
  const m = /^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})$/.exec(text.trim());
  if (!m) return undefined;
  const iso = `${m[1]}-${m[2]!.padStart(2, '0')}-${m[3]!.padStart(2, '0')}`;
  return parseIso(iso) ? iso : undefined;
}

/** F16: pasted text loses control characters and is truncated. */
export const sanitizePaste = (text: string, max = 64): string =>
  text.replace(/[\u0000-\u001f\u007f​-‏‪-‮]/g, '').slice(0, max);

/** F17: initialisation that survives double invocation. */
export function createOnce<T>(init: () => T): () => T {
  let done = false;
  let value: T;
  return () => {
    if (!done) {
      value = init();
      done = true;
    }
    return value;
  };
}

/** F19: contained render failures show a fallback. */
export function safeRender(
  render: () => string,
  fallback: (e: unknown) => string,
): string {
  try {
    return render();
  } catch (e) {
    return fallback(e);
  }
}

/** F20: forwards contained errors to an app-level handler. */
export function createErrorChannel(
  onError: (e: unknown, source: string) => void,
) {
  return {
    capture<T>(source: string, fn: () => T): T | undefined {
      try {
        return fn();
      } catch (e) {
        onError(e, source);
        return undefined;
      }
    },
  };
}

/** F21: a throwing consumer callback never breaks the picker. */
export function callIsolated<A>(
  cb: ((a: A) => void) | undefined,
  arg: A,
  onError: (e: unknown) => void,
): boolean {
  try {
    cb?.(arg);
    return true;
  } catch (e) {
    onError(e);
    return false;
  }
}

/** F22: dates are copied, never mutated. */
export const copyDate = (d: Date): Date => new Date(d.getTime());

/** F23: form values are valid ISO or empty, never raw input. */
export const serializeRangeField = (r: IsoRange): [string, string] => [
  r.start && parseIso(r.start) ? r.start : '',
  r.end && parseIso(r.end) ? r.end : '',
];

/** F24: caps on configurations that could exhaust memory or time. */
export function clampConfig(c: {
  months?: number;
  presets?: number;
  maxRangeDays?: number;
}) {
  return {
    months: Math.min(Math.max(c.months ?? 1, 1), 12),
    presets: Math.min(Math.max(c.presets ?? 0, 0), 50),
    maxRangeDays: Math.min(Math.max(c.maxRangeDays ?? 366, 1), 3660),
  };
}

/** F25: runs the self-audit checks and summarises them. */
export function runSelfAudit(checks: Record<string, () => boolean>) {
  const results = Object.entries(checks).map(([name, fn]) => {
    let passed = false;
    try {
      passed = fn();
    } catch {
      passed = false;
    }
    return { name, passed };
  });
  return {
    passed: results.filter((r) => r.passed).length,
    total: results.length,
    failed: results.filter((r) => !r.passed).map((r) => r.name),
  };
}

// Names published in 2.0.0.
export { getTelemetryFindings as telemetryFindings };
