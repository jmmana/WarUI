/**
 * Formats the visible readout. `format` is a template with `{value}` and `{max}`
 * placeholders or a function; an empty result or a throwing function gives `''`.
 */
export function formatReadout(
  format: unknown,
  value: number,
  max: number,
): string {
  try {
    const text =
      typeof format === 'function'
        ? (format as (value: number, max: number) => unknown)(value, max)
        : typeof format === 'string'
          ? format
              .replaceAll('{value}', String(value))
              .replaceAll('{max}', String(max))
          : '';
    return typeof text === 'string' ? text.trim() : '';
  } catch {
    return '';
  }
}
