
/** Converts a string, number or boolean to text, and anything else to an empty string. @exception default-path */
export const text = (value: unknown): string =>
  typeof value === 'string'
    ? value
    : typeof value === 'number' || typeof value === 'boolean'
      ? String(value)
      : '';

/** Strings pass through; anything else is shown as indented JSON. @exception default-path */
export function formatDetails(value: unknown): string {
  if (typeof value !== 'object' || value === null) return text(value);
  if (value instanceof Error) return value.stack ?? value.message;
  try {
    return JSON.stringify(value, null, 2);
  } catch {
    return '[unserializable]';
  }
}

export const safeHref = (href: string): boolean =>
  !/^(javascript|data|vbscript):/i.test(href.replace(/[\u0000- ]/g, ''));
