/** Security, privacy and robustness primitives for the date picker (pure). */

const ESC: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};
export const escapeText = (s: string): string =>
  s.replace(/[&<>"']/g, (c) => ESC[c]!);

/** HTML-string templates pass through a pluggable sanitizer; default strips tags and handlers. */
export function sanitizeTemplate(
  html: string,
  sanitizer?: (h: string) => string,
): string {
  return sanitizer ? sanitizer(html) : escapeText(html);
}

const FORBIDDEN_SOURCE = [
  /\beval\s*\(/,
  /\bnew\s+Function\b/,
  /\bset(?:Timeout|Interval)\s*\(\s*['"`]/,
];
/** Static scan for dynamic code evaluation (used by the CSP check). */
export function findDynamicCode(source: string): string[] {
  return FORBIDDEN_SOURCE.filter((r) => r.test(source)).map((r) => r.source);
}
/** Detects inline-style dependencies in markup. */
export function findInlineStyles(markup: string): number {
  return (markup.match(/\sstyle\s*=|<style[\s>]/g) ?? []).length;
}
/** Position the popup through CSS custom properties (set via CSSOM), never style attributes. */
export function positionVars(x: number, y: number): Record<string, string> {
  return {
    '--war-popup-x': `${Math.round(x)}px`,
    '--war-popup-y': `${Math.round(y)}px`,
  };
}

/** Records network and storage side effects; used to prove zero calls and no storage. */
export function createSideEffectProbe() {
  const network: string[] = [];
  const storage: string[] = [];
  return {
    network,
    storage,
    request: (kind: string, url: string) => {
      network.push(`${kind} ${url}`);
    },
    store: (
      kind: 'local' | 'session' | 'cookie' | 'indexeddb',
      key: string,
    ) => {
      storage.push(`${kind}:${key}`);
    },
    get clean() {
      return network.length === 0 && storage.length === 0;
    },
  };
}

export const MAX_YEAR = 9999;
/** Date.UTC maps years 0..99 to 1900..1999; this does not. */
function utc(y: number, m: number, d: number): number {
  const date = new Date(0);
  date.setUTCFullYear(y, m, d);
  return date.getTime();
}
/** Date-only arithmetic that never overflows: result is clamped to years 1..9999 or null. */
export function safeAddDays(iso: string, n: number): string | null {
  const t = utc(
    Number(iso.slice(0, 4)),
    Number(iso.slice(5, 7)) - 1,
    Number(iso.slice(8, 10)),
  );
  const next = t + n * 86_400_000;
  if (!Number.isFinite(next) || Math.abs(next) > 8.64e15) return null;
  const y = new Date(next).getUTCFullYear();
  if (y < 1 || y > MAX_YEAR) return null;
  return new Date(next)
    .toISOString()
    .slice(0, 10)
    .replace(/^\+?0*(\d{4})/, (_m, a: string) => a.padStart(4, '0'));
}
export function monthGrid(year: number, month: number): number[] | null {
  if (year < 1 || year > MAX_YEAR || month < 1 || month > 12) return null;
  const last = new Date(utc(year, month, 0)).getUTCDate();
  return Array.from({ length: last }, (_, i) => i + 1);
}

export const MAX_INPUT_LENGTH = 64;
/** Linear-time date parser with a length cap; no backtracking regular expressions. */
export function parseDateSafe(
  text: string,
  maxLength = MAX_INPUT_LENGTH,
): { ok: true; iso: string } | { ok: false; reason: 'too-long' | 'invalid' } {
  if (text.length > maxLength) return { ok: false, reason: 'too-long' };
  const parts = text.trim().split('-');
  if (parts.length !== 3) return { ok: false, reason: 'invalid' };
  const [y, m, d] = parts.map((p) =>
    /^\d{1,4}$/.test(p) ? Number(p) : NaN,
  ) as [number, number, number];
  if (![y, m, d].every(Number.isInteger) || m < 1 || m > 12 || d < 1 || y < 1)
    return { ok: false, reason: 'invalid' };
  if (d > new Date(utc(y, m, 0)).getUTCDate())
    return { ok: false, reason: 'invalid' };
  const pad = (n: number, w: number) => String(n).padStart(w, '0');
  return { ok: true, iso: `${pad(y, 4)}-${pad(m, 2)}-${pad(d, 2)}` };
}

export interface LocaleBundle {
  months: string[];
  weekdays: string[];
}
/** Untrusted locale bundle: validated for shape and length, otherwise fall back. */
export function validateLocaleBundle(
  bundle: unknown,
  fallback: LocaleBundle,
  maxLen = 40,
): { bundle: LocaleBundle; valid: boolean } {
  const b = bundle as Partial<LocaleBundle> | null;
  const okList = (l: unknown, n: number) =>
    Array.isArray(l) &&
    l.length === n &&
    l.every((s) => typeof s === 'string' && s.length > 0 && s.length <= maxLen);
  return b && okList(b.months, 12) && okList(b.weekdays, 7)
    ? {
        bundle: { months: [...b.months!], weekdays: [...b.weekdays!] },
        valid: true,
      }
    : { bundle: fallback, valid: false };
}

/** Trusted Types: route strings through the host policy when one exists; never assign raw strings. */
export function toSink(
  html: string,
  policy?: { createHTML(s: string): unknown },
): { kind: 'trusted' | 'text'; value: unknown } {
  return policy
    ? { kind: 'trusted', value: policy.createHTML(html) }
    : { kind: 'text', value: html };
}

let idCounter = 0;
/** Generated DOM ids (never from user data) and escaped attribute values. */
export const generateId = (prefix = 'war-dp'): string =>
  `${prefix}-${++idCounter}`;
export const safeAttribute = (value: string): string =>
  escapeText(value).replace(/[\u0000-\u001f]/g, '');
const SAFE_URL = /^(https?:|mailto:|\/|#)/i;
export const safePickerUrl = (url: string): string | null =>
  SAFE_URL.test(url.trim()) ? url.trim() : null;

/** Recently used dates stay in memory; persistence needs a host-provided store. */
export function createRecentDates(
  store?: { get(): string[]; set(v: string[]): void },
  limit = 5,
) {
  let items = store?.get() ?? [];
  return {
    add(iso: string) {
      items = [iso, ...items.filter((i) => i !== iso)].slice(0, limit);
      store?.set(items);
    },
    get items() {
      return [...items];
    },
  };
}

const POLLUTION_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
/** Option merge that ignores pollution keys and returns a null-prototype object. */
export function safeMerge(
  ...sources: Array<Record<string, unknown>>
): Record<string, unknown> {
  const out = Object.create(null) as Record<string, unknown>;
  for (const s of sources)
    for (const k of Object.keys(s)) if (!POLLUTION_KEYS.has(k)) out[k] = s[k];
  return out;
}
export function safeParseOptions(json: string): Record<string, unknown> {
  const parsed = JSON.parse(json, (k, v: unknown): unknown =>
    POLLUTION_KEYS.has(k) ? undefined : v,
  ) as Record<string, unknown>;
  return safeMerge(parsed);
}

/** Proleptic Gregorian: 1582-10-05 exists; an optional host hook marks historical gaps. */
export function describeCutover(
  iso: string,
  hook?: (iso: string) => string | null,
): { exists: boolean; note: string | null } {
  return {
    exists: !Number.isNaN(Date.parse(`${iso}T00:00:00Z`)),
    note: hook?.(iso) ?? null,
  };
}

export interface Environment {
  intl: boolean;
  customElements: boolean;
  constructableStyles: boolean;
  js: boolean;
}
/** Degradation: fall back to a native or plain text input with the same name and value. */
export function degradationPlan(env: Environment): {
  mode: 'full' | 'native-input' | 'text-input';
  reasons: string[];
} {
  const reasons = [
    !env.intl && 'Intl missing',
    !env.customElements && 'custom elements missing',
    !env.constructableStyles && 'constructable stylesheets missing',
    !env.js && 'JavaScript off',
  ].filter(Boolean) as string[];
  if (!reasons.length) return { mode: 'full', reasons };
  return { mode: env.js && !env.intl ? 'text-input' : 'native-input', reasons };
}

/** Injectable clock: today, default focus and two-digit year pivots derive from it. */
export function createClock(now: () => number, zone = 'UTC') {
  const today = () =>
    new Intl.DateTimeFormat('en-CA', {
      timeZone: zone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(new Date(now()));
  return {
    today,
    defaultFocus: () => today(),
    twoDigitYear: (yy: number) => {
      const y = Number(today().slice(0, 4));
      const cand = Math.floor(y / 100) * 100 + yy;
      return cand > y + 20 ? cand - 100 : cand;
    },
  };
}

/** Published fuzz corpus run against the live parsers; every payload must be rejected or sanitized, quickly. */
export const FUZZ_CORPUS = [
  '<script>alert(1)</script>',
  '"><img src=x onerror=alert(1)>',
  '__proto__',
  '9'.repeat(5000),
  '-'.repeat(5000),
  '2024-13-45',
  '\u0000\u0001',
  'javascript:alert(1)',
];
export function runSecurityFuzz(corpus = FUZZ_CORPUS) {
  const rows = corpus.map((payload) => {
    const t0 = Date.now();
    const parsed = parseDateSafe(payload);
    const escaped = escapeText(payload);
    const merged = safeMerge(
      JSON.parse(
        `{"${payload.includes('"') ? 'x' : payload.replace(/[\\"\u0000-\u001f]/g, '')}":1}`,
      ) as Record<string, unknown>,
    );
    const pass =
      !parsed.ok &&
      !/[<>"]/.test(escaped) &&
      Object.getPrototypeOf(merged) === null &&
      Date.now() - t0 < 100 &&
      safePickerUrl(payload) === null;
    return { payload: payload.slice(0, 20), pass };
  });
  return { rows, pass: rows.filter((r) => r.pass).length, total: rows.length };
}
