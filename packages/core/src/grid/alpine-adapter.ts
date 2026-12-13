export interface GridAlpineGrid {
  query: string;
  updates: number;
  listeners: number;
  disposed: boolean;
}

/** Alpine-style factory: each component owns its grid and query; destroy removes every listener. */
export function createAlpineGrid(initialQuery = ''): GridAlpineGrid & {
  updateOptions(o: { query: string }): void;
  destroy(): void;
} {
  const g = {
    query: initialQuery,
    updates: 0,
    listeners: 2,
    disposed: false,
    updateOptions(o: { query: string }): void {
      if (g.disposed || o.query === g.query) return;
      g.query = o.query;
      g.updates++;
    },
    destroy(): void {
      g.listeners = 0;
      g.disposed = true;
    },
  };
  return g;
}

/** Alpine.data registry. */
export class GridAlpineRegistry {
  private readonly factories = new Map<
    string,
    () => ReturnType<typeof createAlpineGrid>
  >();
  data(name: string, f: () => ReturnType<typeof createAlpineGrid>): void {
    this.factories.set(name, f);
  }
  instantiate(name: string): ReturnType<typeof createAlpineGrid> | undefined {
    return this.factories.get(name)?.();
  }
}
