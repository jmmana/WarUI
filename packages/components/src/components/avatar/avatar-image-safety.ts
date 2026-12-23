import { clamp, enumOr } from '../../base/variants.js';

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
export function parseSrcsetUrls(srcset: string): string[] {
  const urls: string[] = [];
  const pattern = /\s*([^\s,]+)(?:\s+[^\s,]+)?\s*(?:,|$)/gu;
  for (const match of srcset.matchAll(pattern)) urls.push(match[1] as string);
  return urls;
}


/** True when every candidate in `srcset` is a safe image source. */
export function isSafeSrcset(value: unknown): value is string {
  if (typeof value !== 'string' || !value.trim()) return false;
  const urls = parseSrcsetUrls(value);
  return urls.length > 0 && urls.every(isSafeImageSource);
}


/** How long a failed URL is remembered, in milliseconds. */
export const FAILURE_TTL_MS = 60_000;


const failures = new Map<string, number>();
/** Remembers that an image key failed to load until the failure time-to-live expires. */
export function setFailure(key: string, now = Date.now()): void {
  failures.set(key, now + FAILURE_TTL_MS);
}
/** True when the image key failed to load and the failure has not expired yet. */
export function hasRecentFailure(key: string, now = Date.now()): boolean {
  const expires = failures.get(key);
  if (expires === undefined) return false;
  if (expires <= now) {
    failures.delete(key);
    return false;
  }
  return true;
}
/** Forgets the remembered load failure of one image key. */
export function applyFailureReset(key: string): void {
  failures.delete(key);
}
/** Forgets every remembered image load failure. */
export function applyAllFailuresReset(): void {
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
/** Drops the cached resolver result of one identity. */
export function applyResolvedReset(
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
/** Resolves a referrer policy value, falling back to the default policy when it is not allowed. */
export function resolveReferrerPolicy(value: unknown): WarAvatarReferrerPolicy {
  return enumOr(value, REFERRER_POLICIES, DEFAULT_REFERRER_POLICY);
}


/** Valid `crossorigin` value or `undefined` (attribute omitted, the safe default). */
export function resolveCrossOrigin(
  value: unknown,
): WarAvatarCrossOrigin | undefined {
  return enumOr(value, CROSS_ORIGINS, undefined);
}
