/** Locale packs, fallback chains and pseudo-localization. */
export type TransferMessageBundle = Record<string, string>;

const packs = new Map<string, TransferMessageBundle>();
const norm = (l: string): string => l.toLowerCase();

/** Adds (or extends) the messages of one locale. */
export function transferRegisterLocale(
  locale: string,
  messages: TransferMessageBundle,
): void {
  packs.set(norm(locale), { ...packs.get(norm(locale)), ...messages });
}
export const transferLocalePack = (
  locale: string,
): TransferMessageBundle | undefined => packs.get(norm(locale));
export const transferLocaleLoaded = (locale: string): boolean =>
  packs.has(norm(locale));

/** Packs that ship as separate chunks, loaded on demand. */
export const transferBuiltinLoaders: Record<
  string,
  () => Promise<{ default: TransferMessageBundle }>
> = {
  es: () => import('./locales/transfer-es.js'),
  de: () => import('./locales/transfer-de.js'),
  fr: () => import('./locales/transfer-fr.js'),
};

/** `de-AT` becomes `de-AT`, `de`, then the configured fallbacks. */
export function transferLocaleChain(
  locale: string | undefined,
  fallbacks: readonly string[] = ['en'],
): string[] {
  const out: string[] = [];
  const add = (l: string): void => {
    if (!out.some((o) => norm(o) === norm(l))) out.push(l);
  };
  if (locale) {
    const parts = locale.split('-');
    for (let n = parts.length; n > 0; n--) add(parts.slice(0, n).join('-'));
  }
  for (const f of fallbacks) add(f);
  return out;
}

export const transferRtlLanguages = new Set([
  'ar',
  'he',
  'fa',
  'ur',
  'ps',
  'sd',
  'yi',
  'dv',
  'ug',
]);
export const transferIsRtlLocale = (locale: string | undefined): boolean =>
  Boolean(locale && transferRtlLanguages.has(locale.split('-')[0] ?? ''));

const ACCENTS: Record<string, string> = {
  a: 'à',
  b: 'ƀ',
  c: 'ç',
  d: 'ď',
  e: 'é',
  f: 'ƒ',
  g: 'ğ',
  h: 'ĥ',
  i: 'î',
  j: 'ĵ',
  k: 'ķ',
  l: 'ļ',
  m: 'ɱ',
  n: 'ñ',
  o: 'ö',
  p: 'ƥ',
  q: 'ɋ',
  r: 'ŕ',
  s: 'š',
  t: 'ţ',
  u: 'ü',
  v: 'ṽ',
  w: 'ŵ',
  x: 'ẋ',
  y: 'ý',
  z: 'ž',
};
function pseudoText(s: string): string {
  let out = '';
  for (const ch of s) {
    const low = ch.toLowerCase();
    const m = ACCENTS[low];
    out += m ? (ch === low ? m : m.toUpperCase()) : ch;
  }
  return out;
}
function pseudoWalk(s: string): string {
  let out = '';
  let i = 0;
  let buf = '';
  const flush = (): void => {
    out += pseudoText(buf);
    buf = '';
  };
  while (i < s.length) {
    const ch = s.charAt(i);
    if (ch === '{') {
      let depth = 1;
      let j = i + 1;
      while (j < s.length && depth > 0) {
        if (s[j] === '{') depth++;
        else if (s[j] === '}') depth--;
        j++;
      }
      const inner = s.slice(i + 1, j - 1);
      flush();
      const head = /^(\w+,\s*plural,\s*)/.exec(inner);
      if (head) {
        const rest = inner
          .slice(head[1]?.length ?? 0)
          .replace(
            /(\w+)(\s*)\{([^{}]*)\}/g,
            (_m, c: string, sp: string, t: string) =>
              `${c}${sp}{${pseudoWalk(t)}}`,
          );
        out += `{${head[1] ?? ''}${rest}}`;
      } else out += `{${inner}}`;
      i = j;
    } else if (ch === '#') {
      flush();
      out += '#';
      i++;
    } else {
      buf += ch;
      i++;
    }
  }
  flush();
  return out;
}
/** Accents every letter, pads by `expansion` and brackets the text. */
export function transferPseudo(text: string, expansion = 0.3): string {
  const plain = text.replace(/\{[^{}]*\}/g, '');
  const pad = '·'.repeat(Math.ceil(plain.length * expansion));
  return `[${pseudoWalk(text)}${pad}]`;
}

const BIDI = /[‪-‮⁦-⁩‎‏؜]/g;
export const transferStripBidi = (text: string): string =>
  text.replace(BIDI, '');
const RTL = /[֐-ࣿיִ-﷿ﹰ-﻿]/;
const LTR = /[A-Za-zÀ-ɏͰ-ϿЀԀ-ԯ]/;
/** The direction of the first strong character, when there is one. */
export function transferFirstStrong(text: string): 'ltr' | 'rtl' | undefined {
  for (const ch of transferStripBidi(text)) {
    if (RTL.test(ch)) return 'rtl';
    if (LTR.test(ch)) return 'ltr';
  }
  return undefined;
}
