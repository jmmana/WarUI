export interface GridDevtoolsSnapshot {
  readonly sort: { column: string; dir: 'asc' | 'desc' } | undefined;
  readonly rowCount: number;
}

/** Local-only devtools bridge with an active subscription counter; nothing leaves the page. */
export class GridDevtoolsBridge {
  static active = 0;
  private listeners = new Set<(s: GridDevtoolsSnapshot) => void>();
  private enabled = false;
  snapshot: GridDevtoolsSnapshot = { sort: undefined, rowCount: 0 };
  enableGridDevtools(on = true): void {
    this.enabled = on;
    if (!on) {
      GridDevtoolsBridge.active -= this.listeners.size;
      this.listeners.clear();
    }
  }
  inspect(fn: (s: GridDevtoolsSnapshot) => void): () => void {
    if (!this.enabled) return () => undefined;
    this.listeners.add(fn);
    GridDevtoolsBridge.active++;
    fn(this.snapshot);
    return () => {
      if (this.listeners.delete(fn)) GridDevtoolsBridge.active--;
    };
  }
  publish(s: GridDevtoolsSnapshot): void {
    this.snapshot = s;
    this.listeners.forEach((l) => l(s));
  }
}

/** Preact-style grid hook state: sorting updates rows and publishes to the bridge. */
export function usePreactGrid(
  rows: readonly { id: string; name: string }[],
  bridge: GridDevtoolsBridge,
) {
  let current = [...rows];
  return {
    sort(dir: 'asc' | 'desc'): string[] {
      current = [...current].sort((a, b) =>
        dir === 'asc'
          ? a.name.localeCompare(b.name)
          : b.name.localeCompare(a.name),
      );
      bridge.publish({
        sort: { column: 'name', dir },
        rowCount: current.length,
      });
      return current.map((r) => r.id);
    },
  };
}
