import { registerDataViewFeatures } from './features.js';
import { DEFAULT_PACK, listPacks } from './i18n.js';
import type { WarDataViewA11y } from './a11ynames.js';

interface PseudoHost extends HTMLElement {
  a11y?: WarDataViewA11y;
}

export const DATA_START = '';
export const DATA_END = '';

const ACCENTS: Record<string, string> = {
  a: 'à',
  b: 'ƀ',
  c: 'ç',
  d: 'ð',
  e: 'é',
  f: 'ƒ',
  g: 'ĝ',
  h: 'ĥ',
  i: 'î',
  j: 'ĵ',
  k: 'ķ',
  l: 'ļ',
  m: 'ɱ',
  n: 'ñ',
  o: 'ö',
  p: 'þ',
  q: 'ǫ',
  r: 'ŕ',
  s: 'š',
  t: 'ţ',
  u: 'û',
  v: 'ṽ',
  w: 'ŵ',
  x: 'ẋ',
  y: 'ý',
  z: 'ž',
  A: 'À',
  B: 'Ɓ',
  C: 'Ç',
  D: 'Ð',
  E: 'É',
  F: 'Ƒ',
  G: 'Ĝ',
  H: 'Ĥ',
  I: 'Î',
  J: 'Ĵ',
  K: 'Ķ',
  L: 'Ļ',
  M: 'Ṁ',
  N: 'Ñ',
  O: 'Ö',
  P: 'Þ',
  Q: 'Ǫ',
  R: 'Ŕ',
  S: 'Š',
  T: 'Ţ',
  U: 'Û',
  V: 'Ṽ',
  W: 'Ŵ',
  X: 'Ẋ',
  Y: 'Ý',
  Z: 'Ž',
};

/** Accents catalog text only; data between the sentinels is left alone. */
export function pseudoize(
  text: string,
  mode: 'accented' | 'expanded' | 'rtl',
  expansion = 30,
): string {
  let out = '';
  let inData = false;
  let letters = 0;
  for (const char of text) {
    if (char === DATA_START) inData = true;
    else if (char === DATA_END) inData = false;
    else if (inData) out += char;
    else {
      out += ACCENTS[char] ?? char;
      if (/\p{L}/u.test(char)) letters++;
    }
  }
  if (mode === 'expanded' || mode === 'rtl')
    out += '~'.repeat(Math.ceil((letters * expansion) / 100));
  if (mode === 'rtl') out = `‏${out}`;
  return `[${out}]`;
}

/** Applies the configured pseudo mode to a formatted message. */
export function applyPseudo(host: PseudoHost, text: string): string {
  const mode = host.a11y?.pseudoLocale;
  if (!mode || mode === 'off') return text.replace(/[]/g, '');
  return pseudoize(text, mode, host.a11y?.pseudoExpansion ?? 30);
}

export interface LocaleCoverage {
  locale: string;
  total: number;
  translated: number;
  missing: string[];
  extra: string[];
}

/** Local-only report: which catalog keys each registered pack covers. No telemetry. */
export function getLocaleCoverage(tag?: string): LocaleCoverage[] {
  const keys = Object.keys(DEFAULT_PACK);
  return listPacks()
    .filter(([locale]) => !tag || locale === tag)
    .map(([locale, pack]) => {
      const have = Object.keys(pack.messages);
      return {
        locale,
        total: keys.length,
        translated: keys.filter((k) => k in pack.messages).length,
        missing: keys.filter((k) => !(k in pack.messages)),
        extra: have.filter((k) => !(k in DEFAULT_PACK)),
      };
    });
}

registerDataViewFeatures({
  applyPseudo: applyPseudo,
  getLocaleCoverage: getLocaleCoverage,
});
