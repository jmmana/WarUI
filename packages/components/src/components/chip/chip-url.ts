import { LINK_PROTOCOLS } from './chip-constants.js';

/** Resolves a URL against the document base, falling back to localhost. */
export function resolveChipUrl(value: string, doc: Document): URL | undefined {
  for (const base of [doc.baseURI, 'http://localhost/']) {
    try {
      return new URL(value, base);
    } catch {
      /* try the next base */
    }
  }
  return undefined;
}

/**
 * Returns `value` when it is a safe URL (relative, or one of the allowed
 * protocols); `javascript:`, `data:` and malformed values return undefined.
 */
export function getChipSafeUrl(
  value: unknown,
  doc: Document = document,
  protocols: readonly string[] = LINK_PROTOCOLS,
): string | undefined {
  if (typeof value !== 'string') return undefined;
  const text = value.trim();
  if (!text) return undefined;
  const url = resolveChipUrl(text, doc);
  return url && protocols.includes(url.protocol) ? text : undefined;
}
