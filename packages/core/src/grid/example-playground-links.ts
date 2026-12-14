/** Encodes example state into a URL-safe shareable string. */
export function encodeGridExampleState(state: Record<string, unknown>): string {
  return btoa(unescape(encodeURIComponent(JSON.stringify(state))))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
}

/** Decodes a shareable string; returns undefined when it is not valid. */
export function decodeGridExampleState(
  text: string,
): Record<string, unknown> | undefined {
  try {
    const b64 = text.replace(/-/g, '+').replace(/_/g, '/');
    const v: unknown = JSON.parse(decodeURIComponent(escape(atob(b64))));
    return v && typeof v === 'object' && !Array.isArray(v)
      ? (v as Record<string, unknown>)
      : undefined;
  } catch {
    return undefined;
  }
}
