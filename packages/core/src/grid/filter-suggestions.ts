/** Autocomplete suggestions for filter inputs with a minimum length and a debounce helper. */
export function suggestGridFilterValues(
  values: readonly string[],
  typed: string,
  options: { minChars?: number; limit?: number } = {},
): string[] {
  if (typed.length < (options.minChars ?? 2)) return [];
  const q = typed.toLowerCase();
  const starts = values.filter((v) => v.toLowerCase().startsWith(q));
  const contains = values.filter(
    (v) => !v.toLowerCase().startsWith(q) && v.toLowerCase().includes(q),
  );
  return [...new Set([...starts, ...contains])].slice(0, options.limit ?? 8);
}

export function createGridSuggestionDebounce<A extends unknown[]>(
  fn: (...args: A) => void,
  ms: number,
  schedule: (cb: () => void, ms: number) => unknown = setTimeout,
  cancel: (h: unknown) => void = (h) =>
    clearTimeout(h as ReturnType<typeof setTimeout>),
) {
  let handle: unknown;
  return (...args: A) => {
    if (handle !== undefined) cancel(handle);
    handle = schedule(() => fn(...args), ms);
  };
}
