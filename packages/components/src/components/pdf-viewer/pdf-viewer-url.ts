/** Link safety: documents are untrusted. */
const ALLOWED = new Set(['http:', 'https:', 'mailto:']);

/** The address to open, or an empty string when its protocol is not allowed. */
export function getSafeUrl(url: unknown): string {
  if (typeof url !== 'string') return '';
  try {
    // No base: a relative address in a document must not point into the app.
    const parsed = new URL(url);
    return ALLOWED.has(parsed.protocol) ? parsed.href : '';
  } catch {
    return '';
  }
}
