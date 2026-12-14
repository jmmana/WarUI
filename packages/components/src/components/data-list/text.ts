/** Converts any value to display text without producing "[object Object]". */
export function toText(value: unknown): string {
  if (value === null || value === undefined) return '';
  if (typeof value === 'string') return value;
  if (typeof value === 'object') {
    try {
      return JSON.stringify(value);
    } catch {
      return '';
    }
  }
  if (typeof value === 'function' || typeof value === 'symbol') return '';
  // eslint-disable-next-line @typescript-eslint/no-base-to-string
  return String(value);
}
