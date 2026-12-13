export interface PinTreeRow {
  readonly id: string;
  readonly parentId: string | null;
}

export interface PinRowOptions {
  readonly position?: 'top' | 'bottom';
  readonly includeParents?: boolean;
  readonly includeChildren?: boolean;
  /** Branches larger than this pin nothing extra and warn. */
  readonly maxChildren?: number;
}

export interface FamilyPins {
  pinRow(
    id: string,
    options?: PinRowOptions,
  ): { pinned: readonly string[]; warning?: string };
  unpinRow(id: string): readonly string[];
  /** Pinned ids in the original hierarchy order, with their indentation level. */
  area(): { id: string; level: number; position: 'top' | 'bottom' }[];
  readonly pinned: () => readonly string[];
}

export function createFamilyPins(
  rows: readonly PinTreeRow[],
  onRowPinned?: (event: {
    id: string;
    ids: readonly string[];
    position: 'top' | 'bottom';
  }) => void,
): FamilyPins {
  const byId = new Map(rows.map((r) => [r.id, r]));
  const order = new Map(rows.map((r, i) => [r.id, i]));
  const groups = new Map<
    string,
    { ids: string[]; position: 'top' | 'bottom' }
  >();
  const level = (id: string) => {
    let n = 0;
    for (let p = byId.get(id)?.parentId; p; p = byId.get(p)?.parentId ?? null)
      n++;
    return n;
  };
  const descendants = (id: string): string[] =>
    rows
      .filter((r) => r.parentId === id)
      .flatMap((r) => [r.id, ...descendants(r.id)]);
  const all = () => new Set([...groups.values()].flatMap((g) => g.ids));
  return {
    pinned: () => [...all()],
    pinRow(id, options = {}) {
      const ids = new Set<string>([id]);
      let warning: string | undefined;
      if (options.includeParents)
        for (
          let p = byId.get(id)?.parentId;
          p;
          p = byId.get(p)?.parentId ?? null
        )
          ids.add(p);
      if (options.includeChildren) {
        const kids = descendants(id);
        if (kids.length > (options.maxChildren ?? 200))
          warning = `The branch has ${kids.length} rows; only the row itself was pinned with its parents.`;
        else kids.forEach((k) => ids.add(k));
      }
      const position = options.position ?? 'top';
      groups.set(id, { ids: [...ids], position });
      onRowPinned?.({ id, ids: [...ids], position });
      return { pinned: [...all()], ...(warning ? { warning } : {}) };
    },
    unpinRow(id) {
      groups.delete(id);
      return [...all()];
    },
    area() {
      return [...all()]
        .sort((a, b) => (order.get(a) ?? 0) - (order.get(b) ?? 0))
        .map((id) => ({
          id,
          level: level(id),
          position: [...groups.values()].find((g) => g.ids.includes(id))!
            .position,
        }));
    },
  };
}
