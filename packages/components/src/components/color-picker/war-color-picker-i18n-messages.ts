import { type Msgs, lc, str, rec } from './war-color-picker-i18n-internals.js';
import { CATALOGS } from './war-color-picker-i18n-catalogs.js';
import { formatNumber } from './war-color-picker-i18n-numbers.js';

/** Adds (or merges into) the global catalog of a locale. */
export function registerLocale(locale: string, messages: Msgs): void {
  const key = lc(locale);
  CATALOGS.set(key, { ...CATALOGS.get(key), ...messages });
}

export function unregisterLocale(locale: string): void {
  if (lc(locale) !== 'en') CATALOGS.delete(lc(locale));
}

export const hasLocale = (locale: string): boolean => CATALOGS.has(lc(locale));


const chain = (tag: string): string[] => {
  const l = lc(tag);
  const lang = l.split('-')[0]!;
  return l === lang ? [l] : [l, lang];
};

export const localeOf = (host: object): string => str(rec(host).locale, 'en');

function catalogFor(host: object, tag: string): Msgs | undefined {
  const own = rec(host).catalogs as Record<string, Msgs> | undefined;
  let mine: Msgs | undefined;
  if (own) for (const k of Object.keys(own)) if (lc(k) === tag) mine = own[k];
  const global = CATALOGS.get(tag);
  return mine || global ? { ...global, ...mine } : undefined;
}

function find(host: object, tags: string[], key: string): string | undefined {
  for (const tag of tags) {
    const text = catalogFor(host, tag)?.[key];
    if (text !== undefined) return text;
  }
  return undefined;
}

const seen = new WeakMap<object, { sig: unknown[]; keys: Set<string> }>();

function reportMissing(host: object, key: string): void {
  const r = rec(host);
  if (r.localeLoading) return;
  const sig = [r.locale, r.catalogs, r.messages, r.fallbackLocale];
  let s = seen.get(host);
  if (!s || s.sig.some((x, i) => x !== sig[i]))
    seen.set(host, (s = { sig, keys: new Set() }));
  if (s.keys.has(key)) return;
  s.keys.add(key);
  const detail = { key, locale: localeOf(host) };
  (host as unknown as { event(n: string, d: unknown): void }).event(
    'missingMessage',
    detail,
  );
  (r.onMissingMessage as ((d: unknown) => void) | undefined)?.(detail);
}


/** Resolves a key through overrides, the locale chain, the fallback and the strategy. */
export function getMessage(
  host: object,
  key: string,
  vars: Record<string, string | number> = {},
): string {
  const r = rec(host);
  if (r.showMessageKeys) return key;
  const over = (r.messages as Msgs | undefined)?.[key];
  let text = over ?? find(host, chain(localeOf(host)), key);
  if (text === undefined) {
    reportMissing(host, key);
    const strategy = str(r.missingMessageStrategy, 'fallback');
    if (strategy === 'empty') return '';
    const fb = find(host, [...chain(str(r.fallbackLocale, 'en')), 'en'], key);
    text = strategy === 'key' || fb === undefined ? key : fb;
  }
  return formatMessage(host, text, vars);
}


/* ---- plural and parameterized messages (COLO-A09-F19) ---- */
function close(text: string, open: number): number {
  let depth = 0;
  for (let i = open; i < text.length; i++) {
    if (text[i] === '{') depth++;
    else if (text[i] === '}' && --depth === 0) return i;
  }
  return -1;
}

function options(body: string): Map<string, string> {
  const out = new Map<string, string>();
  let i = 0;
  while (i < body.length) {
    const open = body.indexOf('{', i);
    if (open < 0) break;
    const end = close(body, open);
    if (end < 0) break;
    out.set(body.slice(i, open).trim(), body.slice(open + 1, end));
    i = end + 1;
  }
  return out;
}

/** Formats {name} placeholders and {n, plural, ...} / {x, select, ...} blocks. */
export function formatMessage(
  host: object,
  text: string,
  vars: Record<string, string | number> = {},
): string {
  let out = '';
  let i = 0;
  while (i < text.length) {
    const open = text.indexOf('{', i);
    if (open < 0) break;
    const end = close(text, open);
    if (end < 0) break;
    out += text.slice(i, open);
    const inner = text.slice(open + 1, end);
    const m = /^\s*(\w+)\s*,\s*(plural|select)\s*,([\s\S]*)$/.exec(inner);
    if (m) {
      const opts = options(m[3]!);
      const value = vars[m[1]!];
      let pick: string | undefined;
      if (m[2] === 'plural') {
        const n = Number(value ?? 0);
        let cat = 'other';
        try {
          cat = new Intl.PluralRules(localeOf(host)).select(n);
        } catch {
          /* unknown locale: other */
        }
        pick = opts.get(`=${n}`) ?? opts.get(cat) ?? opts.get('other');
        if (pick !== undefined)
          pick = pick.replaceAll('#', formatNumber(host, n));
      } else pick = opts.get(String(value)) ?? opts.get('other');
      out += formatMessage(host, pick ?? '', vars);
    } else out += String(vars[inner.trim()] ?? `{${inner}}`);
    i = end + 1;
  }
  return out + text.slice(i);
}
