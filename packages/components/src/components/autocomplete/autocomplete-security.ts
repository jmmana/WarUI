/** Pure security helpers: paste sanitising, PII detection, spoofing flags, range and URL checks. */

const CONTROL = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F-\u009F]/g;
const INVISIBLE = /[​-‏⁠-⁤﻿­]/g;
const BIDI = /[‪-‮⁦-⁩]/g;

export type AutoCompletePasteStep = (text: string) => string | null;

export interface AutoCompletePasteOptions {
  maxLength?: number;
  /** `truncate` at a grapheme boundary (default) or `reject` the whole paste. */
  overflow?: 'truncate' | 'reject';
  /** Extra steps after the built-in ones; return `null` to cancel the paste. */
  steps?: readonly AutoCompletePasteStep[];
  normalize?: 'NFC' | 'NFKC' | false;
  singleLine?: boolean;
}

export interface AutoCompletePasteResult {
  text: string | null;
  /** What the pipeline changed or why it refused. */
  notes: string[];
}

/** Cuts at a grapheme boundary so an emoji or accent is never split. */
export function autoCompleteTruncateGraphemes(
  text: string,
  max: number,
): string {
  let out = '';
  let len = 0;
  const seg = new Intl.Segmenter(undefined, { granularity: 'grapheme' });
  for (const s of seg.segment(text)) {
    if (len + s.segment.length > max) break;
    out += s.segment;
    len += s.segment.length;
  }
  return out;
}

/** Removes control, zero-width and bidi override characters; normalises; limits length. */
export function autoCompleteSanitizePaste(
  input: string,
  options: AutoCompletePasteOptions = {},
): AutoCompletePasteResult {
  const notes: string[] = [];
  let text = input;
  const strip = (re: RegExp, note: string): void => {
    const next = text.replace(re, '');
    if (next !== text) notes.push(note);
    text = next;
  };
  if (options.singleLine !== false) {
    const next = text.replace(/[\r\n]+/g, ' ');
    if (next !== text) notes.push('newlines');
    text = next;
  }
  strip(CONTROL, 'control');
  strip(INVISIBLE, 'zero-width');
  strip(BIDI, 'bidi');
  if (options.normalize !== false)
    text = text.normalize(options.normalize ?? 'NFC');
  for (const step of options.steps ?? []) {
    const out = step(text);
    if (out === null) return { text: null, notes: [...notes, 'cancelled'] };
    text = out;
  }
  if (options.maxLength !== undefined && text.length > options.maxLength) {
    if (options.overflow === 'reject')
      return { text: null, notes: [...notes, 'too-long'] };
    text = autoCompleteTruncateGraphemes(text, options.maxLength);
    notes.push('truncated');
  }
  return { text, notes };
}

function luhn(digits: string): boolean {
  let sum = 0;
  let alt = false;
  for (let i = digits.length - 1; i >= 0; i--) {
    let n = Number(digits[i]);
    if (alt) {
      n *= 2;
      if (n > 9) n -= 9;
    }
    sum += n;
    alt = !alt;
  }
  return sum % 10 === 0;
}

function ibanValid(raw: string): boolean {
  const s = raw.replace(/\s+/g, '').toUpperCase();
  if (!/^[A-Z]{2}\d{2}[A-Z0-9]{11,30}$/.test(s)) return false;
  const moved = s.slice(4) + s.slice(0, 4);
  let rem = 0;
  for (const ch of moved) {
    const v = ch >= 'A' ? String(ch.charCodeAt(0) - 55) : ch;
    for (const d of v) rem = (rem * 10 + Number(d)) % 97;
  }
  return rem === 1;
}

export type AutoCompletePiiKind = 'email' | 'phone' | 'card' | 'iban';

/** The kinds of personal data a text looks like (card numbers need a valid Luhn check). */
export function autoCompleteDetectPii(text: string): AutoCompletePiiKind[] {
  const out: AutoCompletePiiKind[] = [];
  if (/[^\s@]+@[^\s@]+\.[^\s@]+/.test(text)) out.push('email');
  const digits = text.replace(/[\s-]/g, '');
  if (/^\d{13,19}$/.test(digits) && luhn(digits)) out.push('card');
  if (ibanValid(text)) out.push('iban');
  if (
    !out.includes('card') &&
    /^\+?[\d\s().-]{9,}$/.test(text) &&
    text.replace(/\D/g, '').length >= 9 &&
    text.replace(/\D/g, '').length <= 15
  )
    out.push('phone');
  return out;
}

export interface AutoCompleteSpoofReport {
  mixedScripts: boolean;
  bidiControls: boolean;
  /** The label with bidi controls made visible as `<U+XXXX>`. */
  visible: string;
}

/** Flags labels that mix Latin with Cyrillic/Greek lookalikes or hide bidi controls. */
export function autoCompleteSpoofCheck(label: string): AutoCompleteSpoofReport {
  const latin = /\p{Script=Latin}/u.test(label);
  const other = /[\p{Script=Cyrillic}\p{Script=Greek}]/u.test(label);
  const bidi = new RegExp(BIDI.source).test(label);
  return {
    mixedScripts: latin && other,
    bidiControls: bidi,
    visible: label.replace(
      BIDI,
      (c) => `<U+${c.codePointAt(0)!.toString(16).toUpperCase()}>`,
    ),
  };
}

/** Clamps server-sent `[start, end)` ranges to the text and merges overlaps. */
export function autoCompleteValidateRanges(
  ranges: readonly (readonly [number, number])[],
  length: number,
): [number, number][] {
  const clean: [number, number][] = [];
  for (const [a, b] of ranges) {
    if (!Number.isFinite(a) || !Number.isFinite(b)) continue;
    const s = Math.max(0, Math.min(length, Math.floor(a)));
    const e = Math.max(0, Math.min(length, Math.floor(b)));
    if (e > s) clean.push([s, e]);
  }
  clean.sort((x, y) => x[0] - y[0]);
  const merged: [number, number][] = [];
  for (const r of clean) {
    const last = merged.at(-1);
    if (last && r[0] <= last[1]) last[1] = Math.max(last[1], r[1]);
    else merged.push([...r]);
  }
  return merged;
}

/** Whether a URL used in a template is allowed (protocol allow-list; relative URLs pass). */
export function autoCompleteUrlAllowed(
  url: string,
  protocols: readonly string[] = ['http:', 'https:', 'mailto:'],
): boolean {
  const trimmed = url.replace(/[\u0000- ]/g, '');
  if (
    /^(\/|\.\/|\.\.\/|#|\?)/.test(trimmed) ||
    !/^[a-z][a-z0-9+.-]*:/i.test(trimmed)
  )
    return true;
  const proto = trimmed.slice(0, trimmed.indexOf(':') + 1).toLowerCase();
  return protocols.includes(proto);
}

/** Filters a list within a time budget; returns what was scanned and whether it was cut. */
export function autoCompleteBudgetedFilter<T>(
  items: readonly T[],
  predicate: (item: T) => boolean,
  budgetMs: number,
  now: () => number = () => performance.now(),
): { items: T[]; complete: boolean } {
  const start = now();
  const out: T[] = [];
  for (let i = 0; i < items.length; i++) {
    if (i % 256 === 0 && now() - start > budgetMs)
      return { items: out, complete: false };
    if (predicate(items[i]!)) out.push(items[i]!);
  }
  return { items: out, complete: true };
}

export interface AutoCompleteSecurityConfig {
  renderMode?: 'text' | 'html';
  sanitizer?: unknown;
  historyEnabled?: boolean;
  historyPersistent?: boolean;
  sensitive?: boolean;
  allowCustomValue?: boolean;
  credentials?: string;
  maxQueryLength?: number;
}

/** Risky combinations of the effective configuration. */
export function autoCompleteSecurityReport(
  c: AutoCompleteSecurityConfig,
): string[] {
  const out: string[] = [];
  if (c.renderMode === 'html' && !c.sanitizer)
    out.push('html render mode without a sanitizer');
  if (c.sensitive && c.historyEnabled)
    out.push('history enabled in sensitive mode');
  if (c.historyPersistent) out.push('history is persisted to storage');
  if (c.credentials === 'include')
    out.push('remote requests send credentials cross-site');
  if (c.maxQueryLength === undefined) out.push('no maximum query length');
  return out;
}

/** A sanitized HTML result: a string or a Trusted Types object that stringifies. */
export type AutoCompleteSanitizerOutput = string | { toString(): string };

export interface AutoCompleteHtmlRenderResult {
  /** `html` only when a sanitizer produced a string or TrustedHTML; otherwise `text`. */
  mode: 'text' | 'html';
  value: string;
  /** Set when html was requested but fell back to text. */
  warning?: 'HTML_WITHOUT_SANITIZER' | 'SANITIZER_BAD_OUTPUT';
}

/**
 * Opt-in trusted-HTML rendering. Without a sanitizer, or with a sanitizer that returns
 * something other than a string or TrustedHTML, the raw value is shown as text.
 * The sanitizer runs once per unique HTML string per cache.
 */
export function autoCompleteRenderHtml(
  raw: string,
  options: {
    renderMode?: 'text' | 'html';
    htmlSanitizer?: ((html: string) => unknown) | undefined;
    cache?: Map<string, AutoCompleteHtmlRenderResult>;
  } = {},
): AutoCompleteHtmlRenderResult {
  if (options.renderMode !== 'html') return { mode: 'text', value: raw };
  const hit = options.cache?.get(raw);
  if (hit) return hit;
  let result: AutoCompleteHtmlRenderResult;
  if (!options.htmlSanitizer) {
    result = { mode: 'text', value: raw, warning: 'HTML_WITHOUT_SANITIZER' };
  } else {
    const out = options.htmlSanitizer(raw);
    const ok =
      typeof out === 'string' ||
      (typeof out === 'object' &&
        out !== null &&
        typeof (out as { toString?: unknown }).toString === 'function' &&
        Object.prototype.toString.call(out) === '[object TrustedHTML]');
    result = ok
      ? { mode: 'html', value: `${out as string}` }
      : { mode: 'text', value: raw, warning: 'SANITIZER_BAD_OUTPUT' };
  }
  options.cache?.set(raw, result);
  return result;
}

export interface AutoCompleteTrustedPolicy {
  /** Name of the lazily created Trusted Types policy. */
  readonly name: string;
  /** True once a policy has been created. */
  readonly created: boolean;
  /** Sanitize through the policy (created on first call); `null` when unavailable. */
  createHtml(html: string): unknown;
}

/**
 * Lazy Trusted Types policy whose createHTML delegates only to `htmlSanitizer`.
 * Nothing is created in text mode because `createHtml` is never called there.
 */
export function autoCompleteTrustedPolicy(
  name: string,
  htmlSanitizer: (html: string) => string,
  factory?: {
    createPolicy(
      name: string,
      rules: { createHTML(html: string): string },
    ): { createHTML(html: string): unknown };
  } | null,
): AutoCompleteTrustedPolicy {
  let policy: { createHTML(html: string): unknown } | null | undefined;
  return {
    name,
    get created() {
      return policy != null;
    },
    createHtml(html) {
      if (policy === undefined) {
        const tt =
          factory === undefined
            ? (globalThis as { trustedTypes?: typeof factory }).trustedTypes
            : factory;
        try {
          policy = tt
            ? tt.createPolicy(name, { createHTML: (s) => htmlSanitizer(s) })
            : null;
        } catch {
          policy = null;
        }
      }
      return policy ? policy.createHTML(html) : null;
    },
  };
}

/** Creates `<style>` elements that carry the configured nonce (instance overrides global). */
export function autoCompleteCreateStyle(
  css: string,
  options: {
    cspNonce?: string | undefined;
    globalNonce?: string | undefined;
    styleInjection?: 'auto' | 'none-external-css';
    document?: Document;
  } = {},
): HTMLStyleElement | null {
  if (options.styleInjection === 'none-external-css') return null;
  const doc = options.document ?? document;
  const el = doc.createElement('style');
  const nonce = options.cspNonce ?? options.globalNonce;
  if (nonce) el.setAttribute('nonce', nonce);
  el.textContent = css;
  return el;
}

/** `sha256-...` CSP hashes of style sources, for hash-based policies. */
export async function autoCompleteStyleHashes(
  styles: readonly string[],
): Promise<string[]> {
  const out: string[] = [];
  for (const css of styles) {
    const digest = await crypto.subtle.digest(
      'SHA-256',
      new TextEncoder().encode(css),
    );
    let bin = '';
    for (const b of new Uint8Array(digest)) bin += String.fromCharCode(b);
    out.push(`'sha256-${btoa(bin)}'`);
  }
  return out;
}

export type AutoCompleteRedactMode = 'length-only' | 'hash' | 'none';

/** Redacts a query for events and logs: length only by default, salted hash or plain. */
export function autoCompleteRedactQuery(
  query: string,
  mode: AutoCompleteRedactMode = 'length-only',
  salt = '',
): string {
  if (mode === 'none') return query;
  if (mode === 'length-only') return `[${query.length} chars]`;
  let h = 2166136261;
  for (const ch of salt + '\u0000' + query) {
    h ^= ch.codePointAt(0)!;
    h = Math.imul(h, 16777619);
  }
  return `#${(h >>> 0).toString(16).padStart(8, '0')}`;
}

/** A logger that is silent unless `debug` is true and redacts the query field. */
export function autoCompleteCreateLogger(options: {
  debug?: boolean;
  redactQuery?: AutoCompleteRedactMode;
  salt?: string;
  logger?: (message: string, data: Record<string, unknown>) => void;
}) {
  const sessionSalt =
    options.salt ??
    Math.random().toString(36).slice(2) + Date.now().toString(36);
  return (message: string, data: Record<string, unknown> = {}) => {
    if (!options.debug) return;
    const safe =
      typeof data.query === 'string'
        ? {
            ...data,
            query: autoCompleteRedactQuery(
              data.query,
              options.redactQuery ?? 'length-only',
              sessionSalt,
            ),
          }
        : data;
    (options.logger ?? ((m, d) => console.debug(m, d)))(message, safe);
  };
}

export interface AutoCompleteScopedCache<V> {
  get(query: string): V | undefined;
  set(query: string, value: V): void;
  /** Hashed keys only, never raw queries. */
  readonly keys: readonly string[];
  readonly scopeKey: string;
  setScope(scopeKey: string): void;
  purge(): void;
}

/** In-memory suggestion cache scoped by `scopeKey`; a scope change purges the old scope. */
export function autoCompleteScopedCache<V>(
  options: {
    scopeKey?: string;
    ttlMs?: number;
    maxEntries?: number;
    now?: () => number;
  } = {},
): AutoCompleteScopedCache<V> {
  const now = options.now ?? Date.now;
  const max = options.maxEntries ?? 100;
  let scope = options.scopeKey ?? '';
  const entries = new Map<string, { value: V; at: number }>();
  const key = (q: string) => `${autoCompleteRedactQuery(q, 'hash', scope)}`;
  return {
    get scopeKey() {
      return scope;
    },
    get keys() {
      return [...entries.keys()];
    },
    get(q) {
      const k = key(q);
      const e = entries.get(k);
      if (!e) return undefined;
      if (options.ttlMs !== undefined && now() - e.at > options.ttlMs) {
        entries.delete(k);
        return undefined;
      }
      entries.delete(k);
      entries.set(k, e);
      return e.value;
    },
    set(q, value) {
      const k = key(q);
      entries.delete(k);
      entries.set(k, { value, at: now() });
      while (entries.size > max) entries.delete(entries.keys().next().value!);
    },
    setScope(next) {
      if (next !== scope) entries.clear();
      scope = next;
    },
    purge() {
      entries.clear();
    },
  };
}
