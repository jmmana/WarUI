
/** Converts a string, number or boolean to text, and anything else to an empty string. @exception default-path */
export const getText = (value: unknown): string =>
  typeof value === 'string'
    ? value
    : typeof value === 'number' || typeof value === 'boolean'
      ? String(value)
      : '';

/** Strings pass through; anything else is shown as indented JSON. @exception default-path */
export function formatDetails(value: unknown): string {
  if (typeof value !== 'object' || value === null) return getText(value);
  if (value instanceof Error) return value.stack ?? value.message;
  try {
    return JSON.stringify(value, null, 2);
  } catch {
    return '[unserializable]';
  }
}
