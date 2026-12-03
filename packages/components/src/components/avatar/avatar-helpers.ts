import { clamp, enumOr } from '../../base/variants.js';

/* ------------------------------------------------------------------ */
/* Initials (AVAT-A01-F02)                                             */
/* ------------------------------------------------------------------ */

interface Segmenter {
  segment(input: string): Iterable<{ segment: string }>;
}

function graphemes(text: string): string[] {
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
function leadingLetter(word: string): string {
  for (const grapheme of graphemes(word)) {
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
  return pickInitials(name.split(/[\s\u200b]+/u), max, false);
}

/** First letter of the first and last word, upper-cased; `reverse` swaps their order. */
function pickInitials(words: readonly string[], max: unknown, reverse: boolean): string {
  const limit = clamp(Math.trunc(Number(max)), 1, 2, 2);
  const letters = words.map(leadingLetter).filter(Boolean);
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

function wordList(value: unknown, fallback: readonly string[]): ReadonlySet<string> {
  if (!Array.isArray(value)) return new Set(fallback);
  return new Set(
    value
      .filter((entry): entry is string => typeof entry === 'string')
      .map((entry) => entry.trim().replace(/\.$/u, '').toLocaleLowerCase())
      .filter(Boolean),
  );
}

/** Language subtag of a BCP 47 tag, or `undefined` when the tag is invalid or empty. */
export function localeLanguage(locale: unknown): string | undefined {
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
  const language = localeLanguage(locale);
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
  const prefixes = wordList(source.prefixes, DEFAULT_NAME_PREFIXES);
  const particles = wordList(source.particles, DEFAULT_NAME_PARTICLES);
  const bare = (word: string): string => word.replace(/\.$/u, '').toLocaleLowerCase();
  let words = name.split(/[\s\u200b]+/u).filter(Boolean);
  while (words.length > 1 && prefixes.has(bare(words[0] as string))) words.shift();
  if (source.splitHyphens === true) {
    words = words.flatMap((word) => word.split(/[-\u2010\u2011]+/u)).filter(Boolean);
  }
  const last = words.length - 1;
  words = words.filter((word, index) => index === 0 || index === last || !particles.has(bare(word)));
  return pickInitials(words, source.max ?? 2, isFamilyNameFirst(locale));
}

/** Explicit initials override: trimmed and limited to two graphemes. */
export function normalizeInitials(value: unknown): string {
  if (typeof value !== 'string') return '';
  return graphemes(value.trim()).slice(0, 2).join('');
}

/* ------------------------------------------------------------------ */
/* Colour from name (AVAT-A01-F08)                                     */
/* ------------------------------------------------------------------ */

/**
 * Default palette. Entries are token names: `primary` maps to the pair
 * `--war-color-primary` / `--war-color-on-primary`, which the theme keeps readable.
 */
export const DEFAULT_AVATAR_PALETTE: readonly string[] = Object.freeze([
  'primary',
  'secondary',
  'success',
  'warning',
  'danger',
  'info',
]);

export interface AvatarColor {
  background: string;
  foreground: string;
}

const TOKEN_NAME = /^[a-z][a-z0-9-]*$/;

/** FNV-1a hash over UTF-16 code units. */
export function hashName(text: string): number {
  let hash = 0x811c9dc5;
  for (let index = 0; index < text.length; index += 1) {
    hash ^= text.charCodeAt(index);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}

/**
 * Stable token pair for a name, or `undefined` for an empty name. The same
 * name always yields the same colour; case and surrounding space are ignored.
 * Invalid palette entries are dropped; an empty palette uses the default one.
 */
export function colorFromName(
  name: unknown,
  palette: unknown = DEFAULT_AVATAR_PALETTE,
): AvatarColor | undefined {
  if (typeof name !== 'string') return undefined;
  const key = name.trim().replace(/\s+/gu, ' ').normalize('NFC').toLowerCase();
  if (!key) return undefined;
  const valid = Array.isArray(palette)
    ? palette.filter(
        (entry): entry is string =>
          typeof entry === 'string' && TOKEN_NAME.test(entry),
      )
    : [];
  const entries = valid.length ? valid : DEFAULT_AVATAR_PALETTE;
  const token = entries[hashName(key) % entries.length] as string;
  return {
    background: `var(--war-color-${token})`,
    foreground: `var(--war-color-on-${token})`,
  };
}

/* ------------------------------------------------------------------ */
/* Focal point (AVAT-A01-F10)                                          */
/* ------------------------------------------------------------------ */

/**
 * Parses `"x% y%"`, `"x y"` or a single `"x"` (percentages, y defaults to 50)
 * into a CSS `object-position`. Values are clamped to 0–100. Returns
 * `undefined` for anything that is not numeric.
 */
export function parseFocalPoint(value: unknown): string | undefined {
  if (typeof value !== 'string') return undefined;
  const parts = value.trim().split(/[\s,]+/u);
  if (parts.length < 1 || parts.length > 2 || parts[0] === '') return undefined;
  const numbers: number[] = [];
  for (const part of parts) {
    const match = /^(-?\d+(?:\.\d+)?)%?$/.exec(part);
    if (!match) return undefined;
    numbers.push(clamp(Number(match[1]), 0, 100));
  }
  return `${numbers[0]}% ${numbers[1] ?? 50}%`;
}

/* ------------------------------------------------------------------ */
/* Image source safety and failure cache (F01, F04)                    */
/* ------------------------------------------------------------------ */

const SAFE_PROTOCOLS = ['http:', 'https:', 'blob:'] as const;

/** True for relative, http(s), blob and `data:image/` URLs; never for script or other schemes. */
export function isSafeImageSource(value: unknown): value is string {
  if (typeof value !== 'string') return false;
  const text = value.trim();
  if (!text) return false;
  if (/^data:/i.test(text)) return /^data:image\//i.test(text);
  try {
    const url = new URL(text, 'https://war.invalid/');
    return (SAFE_PROTOCOLS as readonly string[]).includes(url.protocol);
  } catch {
    return false;
  }
}

/** Candidate URLs of a `srcset` value. */
export function srcsetUrls(srcset: string): string[] {
  const urls: string[] = [];
  const pattern = /\s*([^\s,]+)(?:\s+[^\s,]+)?\s*(?:,|$)/gu;
  for (const match of srcset.matchAll(pattern)) urls.push(match[1] as string);
  return urls;
}

/** True when every candidate in `srcset` is a safe image source. */
export function isSafeSrcset(value: unknown): value is string {
  if (typeof value !== 'string' || !value.trim()) return false;
  const urls = srcsetUrls(value);
  return urls.length > 0 && urls.every(isSafeImageSource);
}

/** How long a failed URL is remembered, in milliseconds. */
export const FAILURE_TTL_MS = 60_000;

const failures = new Map<string, number>();

export function recordFailure(key: string, now = Date.now()): void {
  failures.set(key, now + FAILURE_TTL_MS);
}

export function hasRecentFailure(key: string, now = Date.now()): boolean {
  const expires = failures.get(key);
  if (expires === undefined) return false;
  if (expires <= now) {
    failures.delete(key);
    return false;
  }
  return true;
}

export function clearFailure(key: string): void {
  failures.delete(key);
}

export function clearAllFailures(): void {
  failures.clear();
}

/* ------------------------------------------------------------------ */
/* Resolver hook with cache (AVAT-A01-F09)                             */
/* ------------------------------------------------------------------ */

export type WarAvatarResolver = (
  identity: string,
) => string | null | undefined | Promise<string | null | undefined>;

/** How long a resolved URL is cached, in milliseconds. */
export const RESOLVER_TTL_MS = 5 * 60_000;

interface CacheEntry {
  expires: number;
  value: Promise<string | null>;
}

const resolverCaches = new WeakMap<WarAvatarResolver, Map<string, CacheEntry>>();

/**
 * Calls the host resolver once per identity within `ttl`. Concurrent calls
 * share one promise. Rejections and non-string results are not cached as
 * values: a rejection is dropped from the cache so the next call retries.
 */
export function resolveCached(
  resolver: WarAvatarResolver,
  identity: string,
  options: { ttl?: number; now?: number } = {},
): Promise<string | null> {
  const now = options.now ?? Date.now();
  const ttl = options.ttl ?? RESOLVER_TTL_MS;
  let cache = resolverCaches.get(resolver);
  if (!cache) {
    cache = new Map();
    resolverCaches.set(resolver, cache);
  }
  const hit = cache.get(identity);
  if (hit && hit.expires > now) return hit.value;
  const value = Promise.resolve()
    .then(() => resolver(identity))
    .then((result) =>
      typeof result === 'string' && result.trim() ? result : null,
    );
  const entry: CacheEntry = { expires: now + ttl, value };
  cache.set(identity, entry);
  value.catch(() => {
    if (cache.get(identity) === entry) cache.delete(identity);
  });
  return value;
}

export function clearResolved(
  resolver: WarAvatarResolver,
  identity: string,
): void {
  resolverCaches.get(resolver)?.delete(identity);
}

/* ------------------------------------------------------------------ */
/* Sprite sheets (AVAT-A04-F11)                                        */
/* ------------------------------------------------------------------ */

/** A sheet of equally sized tiles, read row by row. Layout is data. */
export interface WarAvatarSprite {
  src: string;
  columns: number;
  rows: number;
}

export interface ResolvedSprite {
  src: string;
  columns: number;
  rows: number;
  column: number;
  row: number;
}

const MAX_SPRITE_TILES = 100;

/**
 * Position of tile `index` in `sprite`, or `undefined` when the sheet is
 * missing or malformed, or the index is not an integer inside the sheet.
 */
export function resolveSprite(sprite: unknown, index: unknown): ResolvedSprite | undefined {
  if (sprite === null || typeof sprite !== 'object') return undefined;
  const { src, columns, rows } = sprite as Partial<WarAvatarSprite>;
  if (typeof src !== 'string' || !src.trim()) return undefined;
  if (
    !Number.isInteger(columns) ||
    !Number.isInteger(rows) ||
    (columns as number) < 1 ||
    (rows as number) < 1 ||
    (columns as number) > MAX_SPRITE_TILES ||
    (rows as number) > MAX_SPRITE_TILES
  ) {
    return undefined;
  }
  const count = (columns as number) * (rows as number);
  const position = typeof index === 'number' ? index : Number.NaN;
  if (!Number.isInteger(position) || position < 0 || position >= count) return undefined;
  return {
    src: src.trim(),
    columns: columns as number,
    rows: rows as number,
    column: position % (columns as number),
    row: Math.floor(position / (columns as number)),
  };
}

/* ------------------------------------------------------------------ */
/* Account kinds (AVAT-A04-F04)                                        */
/* ------------------------------------------------------------------ */

export const AVATAR_KINDS = ['person', 'bot', 'system'] as const;
export type WarAvatarKind = (typeof AVATAR_KINDS)[number];

/** Valid kind; unknown values fall back to `person`. */
export function resolveKind(value: unknown): WarAvatarKind {
  return enumOr(value, AVATAR_KINDS, 'person');
}

/* ------------------------------------------------------------------ */
/* Team members (AVAT-A04-F05)                                         */
/* ------------------------------------------------------------------ */

export interface WarAvatarMember {
  name?: string;
  src?: string;
}

export interface TeamTile {
  src?: string;
  /** Single-letter fallback, or `+N` for the overflow tile. */
  text: string;
  overflow: boolean;
  name: string;
}

export const MAX_TEAM_TILES = 4;

/**
 * Tiles of a team avatar: up to four. With more than four members the fourth
 * tile shows `+N`. Entries that are not objects or have neither name nor
 * picture are dropped; unsafe picture URLs are ignored (the initial shows).
 */
export function teamTiles(members: unknown): TeamTile[] {
  if (!Array.isArray(members)) return [];
  const valid: TeamTile[] = [];
  for (const entry of members) {
    if (entry === null || typeof entry !== 'object') continue;
    const { name, src } = entry as WarAvatarMember;
    const label = typeof name === 'string' ? name.trim() : '';
    const safe = isSafeImageSource(src) ? src.trim() : undefined;
    if (!label && !safe) continue;
    valid.push({
      src: safe,
      text: getInitials(label, 1),
      overflow: false,
      name: label,
    });
  }
  if (valid.length <= MAX_TEAM_TILES) return valid;
  const shown = valid.slice(0, MAX_TEAM_TILES - 1);
  shown.push({
    text: `+${valid.length - shown.length}`,
    overflow: true,
    name: '',
  });
  return shown;
}

export const REFERRER_POLICIES = [
  'no-referrer',
  'no-referrer-when-downgrade',
  'origin',
  'origin-when-cross-origin',
  'same-origin',
  'strict-origin',
  'strict-origin-when-cross-origin',
  'unsafe-url',
] as const;

export const CROSS_ORIGINS = ['anonymous', 'use-credentials'] as const;

export type WarAvatarReferrerPolicy = (typeof REFERRER_POLICIES)[number];
export type WarAvatarCrossOrigin = (typeof CROSS_ORIGINS)[number];

export const DEFAULT_REFERRER_POLICY: WarAvatarReferrerPolicy =
  'strict-origin-when-cross-origin';

export function resolveReferrerPolicy(value: unknown): WarAvatarReferrerPolicy {
  return enumOr(value, REFERRER_POLICIES, DEFAULT_REFERRER_POLICY);
}

/** Valid `crossorigin` value or `undefined` (attribute omitted, the safe default). */
export function resolveCrossOrigin(
  value: unknown,
): WarAvatarCrossOrigin | undefined {
  return enumOr(value, CROSS_ORIGINS, undefined);
}
