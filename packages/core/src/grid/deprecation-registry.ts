export interface WarGridDeprecation {
  readonly code: string;
  readonly symbol: string;
  readonly since: string;
  readonly removeIn: string;
  readonly replacement: string;
}

/** Deprecation registry that warns once per symbol at runtime. */
export function createGridDeprecationRegistry(
  entries: readonly WarGridDeprecation[],
  onDeprecation: (d: WarGridDeprecation) => void,
) {
  const bySymbol = new Map(entries.map((e) => [e.symbol, e]));
  const warned = new Set<string>();
  return {
    use(symbol: string): boolean {
      const d = bySymbol.get(symbol);
      if (!d) return false;
      if (!warned.has(symbol)) {
        warned.add(symbol);
        onDeprecation(d);
      }
      return true;
    },
    message: (d: WarGridDeprecation) =>
      `${d.code}: ${d.symbol} is deprecated since ${d.since} and will be removed in ${d.removeIn}. Use ${d.replacement}.`,
  };
}
