/** Returns a data value as text; anything but a string, number or boolean is empty. */
export function formatScalar(value: unknown): string {
  return typeof value === 'string' ||
    typeof value === 'number' ||
    typeof value === 'boolean'
    ? String(value)
    : '';
}
