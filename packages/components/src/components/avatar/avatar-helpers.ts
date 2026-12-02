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
  const limit = clamp(Math.trunc(Number(max)), 1, 2, 2);
  const letters = name
    .split(/[\s\u200b]+/u)
    .map(leadingLetter)
    .filter(Boolean);
  if (!letters.length) return '';
  const picked =
    limit === 1 || letters.length === 1
      ? [letters[0] as string]
      : [letters[0] as string, letters[letters.length - 1] as string];
  return picked.join('').toLocaleUpperCase();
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
