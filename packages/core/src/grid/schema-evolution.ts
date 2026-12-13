export interface WarGridColumnDef {
  readonly id: string;
  readonly type?: string;
}

export interface WarGridSavedState {
  readonly widths: Readonly<Record<string, number>>;
  readonly order: readonly string[];
  readonly sort: readonly {
    readonly columnId: string;
    readonly direction: 'asc' | 'desc';
  }[];
  readonly filters: Readonly<Record<string, string>>;
}

export interface WarGridSchemaReport {
  readonly added: readonly string[];
  readonly removed: readonly string[];
  readonly renamed: Readonly<Record<string, string>>;
  readonly retyped: readonly string[];
  readonly notice: string;
}

function resolve(
  id: string,
  aliases: Readonly<Record<string, string>>,
): string {
  const seen = new Set<string>();
  let cur = id;
  while (aliases[cur] !== undefined && !seen.has(cur)) {
    seen.add(cur);
    cur = aliases[cur] as string;
  }
  return cur;
}

/** Reconciles saved state against a new schema; never throws on missing columns. */
export function reconcileState(
  state: WarGridSavedState,
  oldDefs: readonly WarGridColumnDef[],
  newDefs: readonly WarGridColumnDef[],
  aliases: Readonly<Record<string, string>> = {},
): { state: WarGridSavedState; report: WarGridSchemaReport } {
  const newIds = new Set(newDefs.map((d) => d.id));
  const oldType = new Map(oldDefs.map((d) => [d.id, d.type]));
  const newType = new Map(newDefs.map((d) => [d.id, d.type]));
  const map = (id: string): string | undefined => {
    const r = resolve(id, aliases);
    return newIds.has(r) ? r : undefined;
  };
  const renamed: Record<string, string> = {};
  const removed: string[] = [];
  const retyped: string[] = [];
  for (const d of oldDefs) {
    const t = map(d.id);
    if (t === undefined) removed.push(d.id);
    else {
      if (t !== d.id) renamed[d.id] = t;
      if (oldType.get(d.id) !== newType.get(t)) retyped.push(t);
    }
  }
  const oldIds = new Set(oldDefs.map((d) => d.id));
  const mappedTargets = new Set(Object.values(renamed));
  const added = newDefs
    .map((d) => d.id)
    .filter((id) => !oldIds.has(id) && !mappedTargets.has(id));
  const widths: Record<string, number> = {};
  for (const [k, v] of Object.entries(state.widths)) {
    const t = map(k);
    if (t !== undefined) widths[t] = v;
  }
  const filters: Record<string, string> = {};
  for (const [k, v] of Object.entries(state.filters)) {
    const t = map(k);
    if (t !== undefined && !retyped.includes(t)) filters[t] = v;
  }
  const order = state.order
    .map(map)
    .filter((x): x is string => x !== undefined);
  const sort = state.sort.flatMap((s) => {
    const t = map(s.columnId);
    return t === undefined ? [] : [{ columnId: t, direction: s.direction }];
  });
  const parts = [
    added.length ? `${added.length} added` : '',
    removed.length ? `${removed.length} removed` : '',
    Object.keys(renamed).length ? `${Object.keys(renamed).length} renamed` : '',
    retyped.length ? `${retyped.length} retyped` : '',
  ].filter(Boolean);
  return {
    state: { widths, order: [...order, ...added], sort, filters },
    report: {
      added,
      removed,
      renamed,
      retyped,
      notice: parts.length
        ? `Schema changed: ${parts.join(', ')}`
        : 'Schema unchanged',
    },
  };
}
