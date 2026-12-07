export interface ProjectionColumn {
  readonly id: string;
  readonly field: string;
  /** Extra fields a renderer needs (for example a currency code next to an amount). */
  readonly dependsOn?: readonly string[];
}

export interface ProjectionPlanner {
  readonly getProjectedFields: () => readonly string[];
  readonly setVisibleColumns: (ids: readonly string[]) => void;
  /** Fields that became required after the last change: request them before cells leave pending. */
  readonly onProjectionChange: (listener: (change: { fields: readonly string[]; added: readonly string[]; removed: readonly string[] }) => void) => () => void;
}

/** Opt-in planner: 'visible' projects only visible columns plus requiredFields; 'all' always projects everything. */
export function createProjectionPlanner(options: {
  readonly columns: readonly ProjectionColumn[];
  readonly requiredFields: readonly string[];
  readonly projectionMode?: 'visible' | 'all';
  readonly visible?: readonly string[];
}): ProjectionPlanner {
  const { columns, requiredFields } = options;
  const mode = options.projectionMode ?? 'visible';
  let visible = new Set(options.visible ?? columns.map((c) => c.id));
  const listeners = new Set<(c: { fields: readonly string[]; added: readonly string[]; removed: readonly string[] }) => void>();
  const compute = (): string[] => {
    const out = new Set<string>(requiredFields);
    for (const col of columns)
      if (mode === 'all' || visible.has(col.id)) {
        out.add(col.field);
        for (const d of col.dependsOn ?? []) out.add(d);
      }
    return [...out];
  };
  let current = compute();
  return {
    getProjectedFields: () => current,
    setVisibleColumns(ids) {
      visible = new Set(ids);
      const next = compute();
      const added = next.filter((f) => !current.includes(f));
      const removed = current.filter((f) => !next.includes(f));
      current = next;
      if (added.length || removed.length) for (const l of listeners) l({ fields: next, added, removed });
    },
    onProjectionChange(l) {
      listeners.add(l);
      return () => listeners.delete(l);
    },
  };
}
