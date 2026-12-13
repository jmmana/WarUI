export type ContributionPoint =
  'toolbar' | 'columnMenu' | 'contextMenu' | 'statusPanel';

export interface Contribution {
  readonly id: string;
  readonly label: string;
  readonly priority?: number;
  /** Rendering may throw; the contribution is then skipped. */
  readonly render?: () => string;
}

export interface PluginContributions {
  contribute(
    pluginId: string,
    point: ContributionPoint,
    item: Contribution,
  ): { ok: boolean; reason?: 'duplicate' };
  /** Items for a point, ordered by priority (lowest first), ties by registration. */
  items(
    point: ContributionPoint,
  ): readonly { pluginId: string; item: Contribution }[];
  /** Rendered text of the items; a throwing item is skipped and reported. */
  render(point: ContributionPoint): string[];
  /** Emits a namespaced custom event. */
  emit(
    pluginId: string,
    name: string,
    payload?: unknown,
  ): { ok: boolean; reason?: 'namespace' | 'core-collision' };
  on(name: string, handler: (payload: unknown) => void): () => void;
  /** Removes everything a plugin contributed. */
  dispose(pluginId: string): void;
}

export function createPluginContributions(
  options: {
    coreEvents?: readonly string[];
    onError?: (pluginId: string, error: unknown) => void;
  } = {},
): PluginContributions {
  let seq = 0;
  const entries: {
    pluginId: string;
    point: ContributionPoint;
    item: Contribution;
    seq: number;
  }[] = [];
  const handlers = new Map<string, Set<(payload: unknown) => void>>();
  const core = new Set(options.coreEvents ?? []);
  return {
    contribute(pluginId, point, item) {
      if (entries.some((e) => e.point === point && e.item.id === item.id))
        return { ok: false, reason: 'duplicate' };
      entries.push({ pluginId, point, item, seq: seq++ });
      return { ok: true };
    },
    items: (point) =>
      entries
        .filter((e) => e.point === point)
        .sort(
          (a, b) =>
            (a.item.priority ?? 100) - (b.item.priority ?? 100) ||
            a.seq - b.seq,
        )
        .map(({ pluginId, item }) => ({ pluginId, item })),
    render(point) {
      const out: string[] = [];
      for (const { pluginId, item } of this.items(point)) {
        try {
          out.push(item.render ? item.render() : item.label);
        } catch (error) {
          options.onError?.(pluginId, error);
        }
      }
      return out;
    },
    emit(pluginId, name, payload) {
      if (core.has(name)) return { ok: false, reason: 'core-collision' };
      if (
        !name.startsWith(`${pluginId}:`) &&
        !/^[a-z][\w-]*:[\w-]+$/iu.test(name)
      )
        return { ok: false, reason: 'namespace' };
      for (const h of handlers.get(name) ?? []) h(payload);
      return { ok: true };
    },
    on(name, handler) {
      const set = handlers.get(name) ?? new Set();
      set.add(handler);
      handlers.set(name, set);
      return () => void set.delete(handler);
    },
    dispose(pluginId) {
      for (let i = entries.length - 1; i >= 0; i--)
        if (entries[i]!.pluginId === pluginId) entries.splice(i, 1);
    },
  };
}
