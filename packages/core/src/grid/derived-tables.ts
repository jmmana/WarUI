export interface WarGridDerivedTable<T> {
  readonly name: string;
  readonly rows: readonly T[];
  readonly source: string;
}

/** Promotes a view result to a named live table and tracks the derivation chain. */
export function createGridDerivedTables() {
  const parents = new Map<string, string>();
  return {
    promoteView<T>(
      source: string,
      name: string,
      view: () => readonly T[],
    ): WarGridDerivedTable<T> & { refresh: () => readonly T[] } {
      parents.set(name, source);
      let rows = view();
      return {
        name,
        source,
        get rows() {
          return rows;
        },
        refresh: () => (rows = view()),
      };
    },
    getDerivationChain(table: string): string[] {
      const chain = [table];
      for (
        let p = parents.get(table);
        p && chain.length < 50;
        p = parents.get(p)
      )
        chain.push(p);
      return chain.reverse();
    },
  };
}
