/** Rarely used feature, loaded on first use: turns a state snapshot into text. */
export function exportState(
  state: Readonly<Record<string, unknown>>,
  format: 'json' | 'csv' = 'json',
): string {
  if (format === 'csv') {
    const quote = (value: unknown): string => {
      const text =
        typeof value === 'string' ? value : JSON.stringify(value ?? '');
      return `"${text.replace(/"/g, '""')}"`;
    };
    const keys = Object.keys(state);
    return `${keys.map(quote).join(',')}\n${keys.map((key) => quote(state[key])).join(',')}`;
  }
  return JSON.stringify(state, null, 2);
}
