import { clamp } from '../../base/variants.js';

/* ------------------------------------------------------------------ */
/* Initials (AVAT-A01-F02)                                             */
/* ------------------------------------------------------------------ */

interface Segmenter {
  segment(input: string): Iterable<{ segment: string }>;
}


function parseGraphemes(text: string): string[] {
  const Segmenter = (
    Intl as unknown as { Segmenter?: new (...args: unknown[]) => Segmenter }
  ).Segmenter;
  if (Segmenter) {
    return [...new Segmenter(undefined, { granularity: 'grapheme' }).segment(text)].map(
      (entry) => entry.segment,
    );
  }
  return Array.from(text);
}


const LETTER_OR_NUMBER = /^[\p{L}\p{N}]/u;


/** First grapheme of `word` that starts with a letter or number; emoji and symbols are skipped. */
function getLeadingLetter(word: string): string {
  for (const grapheme of parseGraphemes(word)) {
    if (LETTER_OR_NUMBER.test(grapheme)) return grapheme;
  }
  return '';
}


/**
 * Initials of a name, at most `max` (1 or 2) graphemes. One word yields one
 * letter; several words yield the first letter of the first and last word.
 * Works on graphemes, so names in any script and combining marks stay intact.
 * Emoji, symbols and punctuation are skipped. Never throws; returns `''` when
 * the input has no usable letter.
 */
export function getInitials(name: unknown, max = 2): string {
  if (typeof name !== 'string') return '';
  return computeInitials(name.split(/[\s\u200b]+/u), max, false);
}


/** First letter of the first and last word, upper-cased; `reverse` swaps their order. */
function computeInitials(words: readonly string[], max: unknown, reverse: boolean): string {
  const limit = clamp(Math.trunc(Number(max)), 1, 2, 2);
  const letters = words.map(getLeadingLetter).filter(Boolean);
  if (!letters.length) return '';
  let picked =
    limit === 1 || letters.length === 1
      ? [letters[0] as string]
      : [letters[0] as string, letters[letters.length - 1] as string];
  if (reverse && picked.length === 2 && limit === 2) picked = picked.reverse();
  return picked.join('').toLocaleUpperCase();
}


/* ------------------------------------------------------------------ */
/* Name parsing rules (AVAT-A04-F01) and locale order (AVAT-A04-F02)   */
/* ------------------------------------------------------------------ */

/** Configurable rules for turning a name into initials. */
export interface WarAvatarNameRules {
  /** Words skipped when they sit between the first and the last word, such as `van` or `de`. */
  particles?: readonly string[];
  /** Titles dropped from the start of a name, such as `Dr` or `Prof`. */
  prefixes?: readonly string[];
  /** When true, `Anne-Marie` counts as two words. Default false. */
  splitHyphens?: boolean;
  /** One or two initials. Default 2. */
  max?: number;
}


export const DEFAULT_NAME_PARTICLES: readonly string[] = Object.freeze([
  'van', 'von', 'der', 'den', 'de', 'del', 'della', 'di', 'da', 'du', 'dos', 'das',
  'la', 'le', 'bin', 'ibn', 'al', 'el', 'af', 'zu', 'ter', 'ten',
]);


export const DEFAULT_NAME_PREFIXES: readonly string[] = Object.freeze([
  'dr', 'prof', 'mr', 'mrs', 'ms', 'mx', 'sir', 'dame', 'herr', 'frau', 'sr', 'sra', 'drs',
]);


/** Language subtags whose convention puts the family name first. Behaviour is data: extend or replace as needed. */
export const FAMILY_NAME_FIRST_LOCALES: readonly string[] = Object.freeze([
  'zh', 'ja', 'ko', 'vi', 'hu',
]);


function parseWordList(value: unknown, fallback: readonly string[]): ReadonlySet<string> {
  if (!Array.isArray(value)) return new Set(fallback);
  return new Set(
    value
      .filter((entry): entry is string => typeof entry === 'string')
      .map((entry) => entry.trim().replace(/\.$/u, '').toLocaleLowerCase())
      .filter(Boolean),
  );
}


/** Language subtag of a BCP 47 tag, or `undefined` when the tag is invalid or empty. */
export function getLocaleLanguage(locale: unknown): string | undefined {
  if (typeof locale !== 'string' || !locale.trim()) return undefined;
  try {
    const [canonical] = Intl.getCanonicalLocales(locale.trim());
    return canonical?.split('-')[0]?.toLowerCase();
  } catch {
    return undefined;
  }
}


/** True when the locale writes the family name first. Unknown or invalid locales return false. */
export function isFamilyNameFirst(locale: unknown): boolean {
  const language = getLocaleLanguage(locale);
  return language !== undefined && FAMILY_NAME_FIRST_LOCALES.includes(language);
}


/**
 * Initials with configurable rules and an optional locale. The name is read as
 * "given family". Prefixes (`Dr.`) are dropped, particles between the first and
 * last word are skipped, hyphenated names may count as several words, and a
 * family-name-first locale puts the family initial first. Never throws.
 * Missing or invalid rule lists fall back to the default prefixes and particles.
 */
export function getInitialsWithRules(
  name: unknown,
  rules: unknown = undefined,
  locale: unknown = undefined,
): string {
  if (typeof name !== 'string') return '';
  const source: WarAvatarNameRules =
    rules !== null && typeof rules === 'object' ? rules : {};
  const prefixes = parseWordList(source.prefixes, DEFAULT_NAME_PREFIXES);
  const particles = parseWordList(source.particles, DEFAULT_NAME_PARTICLES);
  const bare = (word: string): string => word.replace(/\.$/u, '').toLocaleLowerCase();
  let words = name.split(/[\s\u200b]+/u).filter(Boolean);
  while (words.length > 1 && prefixes.has(bare(words[0] as string))) words.shift();
  if (source.splitHyphens === true) {
    words = words.flatMap((word) => word.split(/[-\u2010\u2011]+/u)).filter(Boolean);
  }
  const last = words.length - 1;
  words = words.filter((word, index) => index === 0 || index === last || !particles.has(bare(word)));
  return computeInitials(words, source.max ?? 2, isFamilyNameFirst(locale));
}


/** Explicit initials override: trimmed and limited to two graphemes. */
export function parseInitials(value: unknown): string {
  if (typeof value !== 'string') return '';
  return parseGraphemes(value.trim()).slice(0, 2).join('');
}
