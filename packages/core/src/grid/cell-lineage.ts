export interface WarGridLineageEntry {
  readonly source?: string;
  readonly loadedAt?: number;
  readonly transforms?: readonly string[];
  readonly formula?: string;
  readonly dependsOn?: readonly string[];
  readonly history: readonly WarGridLineageEdit[];
}

export interface WarGridLineageEdit {
  readonly user: string;
  readonly at: number;
  readonly from: unknown;
  readonly to: unknown;
}

export type WarGridLineageProvider = (
  rowId: string,
  field: string,
) =>
  | Partial<Omit<WarGridLineageEntry, 'history'>>
  | undefined
  | Promise<Partial<Omit<WarGridLineageEntry, 'history'>> | undefined>;

export interface WarGridLineageStore {
  getCellLineage(
    rowId: string,
    field: string,
  ): Promise<WarGridLineageEntry | undefined>;
  recordEdit(rowId: string, field: string, edit: WarGridLineageEdit): void;
  /** Fields feeding a calculated cell, transitively, deepest last. */
  inputsOf(
    rowId: string,
    field: string,
    maxDepth?: number,
  ): Promise<readonly string[]>;
  dropRow(rowId: string): void;
  onLineageRequested(
    listener: (rowId: string, field: string) => void,
  ): () => void;
}

export function createLineageStore(
  provider?: WarGridLineageProvider,
): WarGridLineageStore {
  const history = new Map<string, WarGridLineageEdit[]>();
  const cache = new Map<string, Promise<WarGridLineageEntry | undefined>>();
  const listeners = new Set<(rowId: string, field: string) => void>();
  const key = (r: string, f: string) => `${r}\u0000${f}`;

  const load = (rowId: string, field: string) => {
    const k = key(rowId, field);
    let hit = cache.get(k);
    if (!hit) {
      for (const l of listeners) l(rowId, field);
      hit = Promise.resolve(provider?.(rowId, field)).then((base) => {
        const edits = history.get(k) ?? [];
        if (!base && edits.length === 0) return undefined;
        return { ...base, history: [...edits] };
      });
      cache.set(k, hit);
    }
    return hit;
  };

  return {
    getCellLineage: (r, f) => load(r, f),
    recordEdit(rowId, field, edit) {
      const k = key(rowId, field);
      history.set(k, [...(history.get(k) ?? []), edit]);
      cache.delete(k);
    },
    async inputsOf(rowId, field, maxDepth = 5) {
      const out: string[] = [];
      let level = [field];
      for (let d = 0; d < maxDepth && level.length > 0; d += 1) {
        const next: string[] = [];
        for (const f of level) {
          const e = await load(rowId, f);
          for (const dep of e?.dependsOn ?? [])
            if (dep !== field && !out.includes(dep)) {
              out.push(dep);
              next.push(dep);
            }
        }
        level = next;
      }
      return out;
    },
    dropRow(rowId) {
      for (const k of [...history.keys(), ...cache.keys()])
        if (k.startsWith(`${rowId}\u0000`)) {
          history.delete(k);
          cache.delete(k);
        }
    },
    onLineageRequested(l) {
      listeners.add(l);
      return () => listeners.delete(l);
    },
  };
}
