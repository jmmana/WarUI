/** Stable category colours: the same key always maps to the same palette slot within a scope. */
export function createGridCategoryPalette(palette: readonly string[]) {
  const scopes = new Map<string, Map<string, number>>();
  return {
    getColor(key: string, scope = 'grid'): string {
      let m = scopes.get(scope);
      if (!m) scopes.set(scope, (m = new Map<string, number>()));
      if (!m.has(key)) m.set(key, m.size % palette.length);
      return palette[m.get(key) ?? 0] ?? '';
    },
    resetPalette(scope?: string) {
      if (scope) scopes.delete(scope);
      else scopes.clear();
    },
  };
}
