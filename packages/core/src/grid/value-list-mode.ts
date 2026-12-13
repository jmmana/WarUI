/** Include or exclude value-list model: persisted as one of the two lists, never both. */
export function createGridValueListFilter(
  mode: 'include' | 'exclude' = 'include',
) {
  let included = new Set<string>();
  let excluded = new Set<string>();
  return {
    setMode(next: 'include' | 'exclude') {
      mode = next;
    },
    toggle(value: string) {
      const target = mode === 'include' ? included : excluded;
      if (target.has(value)) target.delete(value);
      else target.add(value);
    },
    test: (value: string) =>
      mode === 'include'
        ? included.size === 0 || included.has(value)
        : !excluded.has(value),
    serialize: () =>
      JSON.stringify(
        mode === 'include'
          ? { valueListMode: 'include', includedValues: [...included] }
          : { valueListMode: 'exclude', excludedValues: [...excluded] },
      ),
    restore(json: string) {
      const s = JSON.parse(json) as {
        valueListMode: 'include' | 'exclude';
        includedValues?: string[];
        excludedValues?: string[];
      };
      mode = s.valueListMode;
      included = new Set(s.includedValues ?? []);
      excluded = new Set(s.excludedValues ?? []);
    },
  };
}
