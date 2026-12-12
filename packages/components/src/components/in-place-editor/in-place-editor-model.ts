/** Pure helpers of WarInPlaceEditor: no DOM, no element state. */

export type WarInPlaceEditorType =
  | 'text'
  | 'textarea'
  | 'number'
  | 'date'
  | 'time'
  | 'datetime'
  | 'range'
  | 'select'
  | 'boolean'
  | 'switch'
  | 'rating'
  | 'richtext'
  | 'tags'
  | 'autocomplete'
  | 'color'
  | 'file'
  | 'compound'
  | 'address'
  | 'url'
  | 'email'
  | 'tel'
  | 'secret'
  | 'keyvalue'
  | 'list'
  | 'duration'
  | 'location'
  | 'custom';

export interface WarInPlaceEditorOption {
  value: string;
  label?: string;
  disabled?: boolean;
}

export type WarInPlaceEditorValidator = (
  value: unknown,
  context: { values?: Record<string, unknown> },
) => string | null | undefined | false;

export interface WarInPlaceEditorRules {
  required?: boolean;
  pattern?: string;
  min?: number;
  max?: number;
  minLength?: number;
  maxLength?: number;
}

export function inPlaceEditorIsEmpty(value: unknown): boolean {
  if (value === null || value === undefined) return true;
  if (typeof value === 'string') return value.trim() === '';
  if (Array.isArray(value)) return value.length === 0;
  return false;
}

/** Built-in rules; returns message keys of the failed rules. */
export function inPlaceEditorCheckRules(
  value: unknown,
  rules: WarInPlaceEditorRules,
): string[] {
  const failed: string[] = [];
  const empty = inPlaceEditorIsEmpty(value);
  if (rules.required && empty) return ['required'];
  if (empty) return failed;
  const text = Array.isArray(value) ? '' : String(value);
  if (rules.pattern && !new RegExp(`^(?:${rules.pattern})$`).test(text))
    failed.push('pattern');
  if (rules.minLength !== undefined && text.length < rules.minLength)
    failed.push('minLength');
  if (rules.maxLength !== undefined && text.length > rules.maxLength)
    failed.push('maxLength');
  const number = Number(value);
  if (!Number.isNaN(number) && typeof value !== 'boolean') {
    if (rules.min !== undefined && number < rules.min) failed.push('min');
    if (rules.max !== undefined && number > rules.max) failed.push('max');
  }
  return failed;
}

export function inPlaceEditorCount(
  text: string,
  by: 'chars' | 'words' = 'chars',
): number {
  if (by === 'words') return text.trim() ? text.trim().split(/\s+/u).length : 0;
  return [...text].length;
}

/** Applies a mask where `#` is a digit, `A` a letter and `*` any char. */
export function inPlaceEditorMask(raw: string, mask: string): string {
  const source = [...raw.replace(/[^\p{L}\p{N}]/gu, '')];
  let out = '';
  for (const slot of mask) {
    if (!source.length) break;
    if (slot === '#' || slot === 'A' || slot === '*') {
      const test =
        slot === '#' ? /\p{N}/u : slot === 'A' ? /\p{L}/u : /[\p{L}\p{N}]/u;
      while (source.length && !test.test(source[0]!)) source.shift();
      if (!source.length) break;
      out += source.shift();
    } else out += slot;
  }
  return out;
}

export function inPlaceEditorUnmask(masked: string): string {
  return masked.replace(/[^\p{L}\p{N}]/gu, '');
}

export function inPlaceEditorFilterChars(
  text: string,
  allowed: string,
): string {
  const re = new RegExp(`[^${allowed}]`, 'gu');
  return text.replace(re, '');
}

const SAFE_TAGS = new Set([
  'B',
  'I',
  'EM',
  'STRONG',
  'U',
  'P',
  'BR',
  'UL',
  'OL',
  'LI',
  'A',
  'CODE',
]);

/** Removes every element and attribute that is not on the allow list. */
export function inPlaceEditorSanitize(html: string, doc: Document): string {
  const template = doc.createElement('template');
  template.innerHTML = html;
  const walk = (node: Element): void => {
    for (const child of [...node.children]) {
      if (!SAFE_TAGS.has(child.tagName)) {
        child.replaceWith(...child.childNodes);
        continue;
      }
      for (const attr of [...child.attributes]) {
        const safeHref =
          attr.name === 'href' && /^(https?:|mailto:|\/)/iu.test(attr.value);
        if (!safeHref) child.removeAttribute(attr.name);
      }
      walk(child);
    }
  };
  // Elements are unwrapped repeatedly until nothing unsafe is left.
  for (let pass = 0; pass < 5; pass++)
    walk(template.content as unknown as Element);
  return template.innerHTML;
}

export function inPlaceEditorMarkdown(source: string): string {
  const escape = (s: string) =>
    s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  return escape(source)
    .replace(/\*\*(.+?)\*\*/gu, '<strong>$1</strong>')
    .replace(/\*(.+?)\*/gu, '<em>$1</em>')
    .replace(/`(.+?)`/gu, '<code>$1</code>');
}

export function inPlaceEditorNormalizeUrl(
  raw: string,
  protocols: readonly string[] = ['https', 'http'],
): string | null {
  const text = raw.trim();
  if (!text) return '';
  const withScheme = /^[a-z][a-z0-9+.-]*:/iu.test(text)
    ? text
    : `https://${text}`;
  try {
    const url = new URL(withScheme);
    return protocols.includes(url.protocol.slice(0, -1)) ? url.href : null;
  } catch {
    return null;
  }
}

export function inPlaceEditorIsEmail(text: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/u.test(text);
}

export function inPlaceEditorMaskSecret(text: string): string {
  return '•'.repeat(Math.min(text.length, 12));
}

/** "1h 30m", "90m", "1:30" or "5400" to seconds; null when not understood. */
export function inPlaceEditorParseDuration(text: string): number | null {
  const t = text.trim().toLowerCase();
  if (/^\d+$/u.test(t)) return Number(t);
  const clock = /^(\d+):(\d{1,2})(?::(\d{1,2}))?$/u.exec(t);
  if (clock)
    return clock[3] === undefined
      ? Number(clock[1]) * 3600 + Number(clock[2]) * 60
      : Number(clock[1]) * 3600 + Number(clock[2]) * 60 + Number(clock[3]);
  const parts = [...t.matchAll(/(\d+)\s*(h|m|s)/gu)];
  if (
    !parts.length ||
    parts
      .map((p) => p[0])
      .join(' ')
      .replace(/\s/gu, '') !== t.replace(/\s/gu, '')
  )
    return null;
  const unit = { h: 3600, m: 60, s: 1 } as const;
  return parts.reduce((sum, p) => sum + Number(p[1]) * unit[p[2] as 'h'], 0);
}

export function inPlaceEditorFormatDuration(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  return [h && `${h}h`, m && `${m}m`, (s || (!h && !m)) && `${s}s`]
    .filter(Boolean)
    .join(' ');
}

export function inPlaceEditorParseLocation(
  text: string,
): { lat: number; lng: number } | null {
  const m = /^\s*(-?\d+(?:\.\d+)?)\s*[,;\s]\s*(-?\d+(?:\.\d+)?)\s*$/u.exec(
    text,
  );
  if (!m) return null;
  const lat = Number(m[1]);
  const lng = Number(m[2]);
  return Math.abs(lat) <= 90 && Math.abs(lng) <= 180 ? { lat, lng } : null;
}

export function inPlaceEditorConvertUnit(
  value: number,
  from: string,
  to: string,
  table: Record<string, number>,
): number {
  const a = table[from];
  const b = table[to];
  if (a === undefined || b === undefined) return value;
  return (value * a) / b;
}

/** Parses "key=value" lines into an object. */
export function inPlaceEditorParsePairs(text: string): Record<string, string> {
  const out: Record<string, string> = {};
  for (const line of text.split('\n')) {
    const at = line.indexOf('=');
    if (at > 0) out[line.slice(0, at).trim()] = line.slice(at + 1).trim();
  }
  return out;
}

export function inPlaceEditorFormatPairs(
  value: Record<string, unknown>,
): string {
  return Object.entries(value)
    .map(([k, v]) => `${k}=${String(v)}`)
    .join('\n');
}

export function inPlaceEditorEquals(a: unknown, b: unknown): boolean {
  return JSON.stringify(a) === JSON.stringify(b);
}

/** Pseudo-translation used to test layouts. */
export function inPlaceEditorPseudo(text: string): string {
  const map: Record<string, string> = {
    a: 'á',
    e: 'é',
    i: 'í',
    o: 'ó',
    u: 'ú',
  };
  return `[${text.replace(/[aeiou]/gu, (c) => map[c]!)}~~]`;
}

/** Any value as text, without `[object Object]`. */
export function inPlaceEditorText(value: unknown): string {
  if (value === null || value === undefined) return '';
  if (typeof value === 'string') return value;
  if (typeof value === 'object') return JSON.stringify(value);
  if (
    typeof value === 'number' ||
    typeof value === 'boolean' ||
    typeof value === 'bigint'
  )
    return String(value);
  return '';
}
