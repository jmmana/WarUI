/** One flattened tree node. */
export interface AutoCompleteTreeRow {
  key: string;
  item: unknown;
  depth: number;
  parent: string | undefined;
  hasChildren: boolean;
  path: string[];
}

export interface AutoCompleteTreeConfig {
  childrenField: string;
  keyField: string;
  labelField: string;
  hasChildrenField?: string | undefined;
}

function get(item: unknown, field: string): unknown {
  return item !== null && typeof item === 'object'
    ? (item as Record<string, unknown>)[field]
    : undefined;
}

/** Walks `nodes` depth-first into rows with depth, parent and label path. */
export function autoCompleteFlattenTree(
  nodes: readonly unknown[],
  cfg: AutoCompleteTreeConfig,
): AutoCompleteTreeRow[] {
  const out: AutoCompleteTreeRow[] = [];
  const walk = (
    list: readonly unknown[],
    depth: number,
    parent: string | undefined,
    path: string[],
  ): void => {
    for (const item of list) {
      const key = String(get(item, cfg.keyField));
      const raw = get(item, cfg.labelField);
      const label =
        typeof raw === 'string' || typeof raw === 'number' ? String(raw) : key;
      const kids = get(item, cfg.childrenField);
      const children = Array.isArray(kids) ? (kids as unknown[]) : [];
      const hasChildren =
        children.length > 0 ||
        Boolean(cfg.hasChildrenField && get(item, cfg.hasChildrenField));
      out.push({ key, item, depth, parent, hasChildren, path });
      walk(children, depth + 1, key, [...path, label]);
    }
  };
  walk(nodes, 0, undefined, []);
  return out;
}

/**
 * Rows to show. Without a query: nodes whose ancestors are all expanded. With a
 * query (`matched` set): the matches, plus their ancestors in `ancestors` mode.
 */
export function autoCompleteVisibleTreeRows(
  rows: readonly AutoCompleteTreeRow[],
  expanded: ReadonlySet<string>,
  matched: ReadonlySet<string> | undefined,
  mode: 'ancestors' | 'flat' = 'ancestors',
): AutoCompleteTreeRow[] {
  if (matched === undefined) {
    const byKey = new Map(rows.map((r) => [r.key, r]));
    return rows.filter((r) => {
      for (let p = r.parent; p !== undefined; p = byKey.get(p)?.parent)
        if (!expanded.has(p)) return false;
      return true;
    });
  }
  if (mode === 'flat') return rows.filter((r) => matched.has(r.key));
  const keep = new Set(matched);
  const byKey = new Map(rows.map((r) => [r.key, r]));
  for (const key of matched)
    for (
      let p = byKey.get(key)?.parent;
      p !== undefined;
      p = byKey.get(p)?.parent
    )
      keep.add(p);
  return rows.filter((r) => keep.has(r.key));
}

/** Whether a node may be chosen under the `selectableNodes` rule. */
export function autoCompleteNodeSelectable(
  row: AutoCompleteTreeRow,
  rule: 'all' | 'leaves' | 'branches',
): boolean {
  return rule === 'all' || (rule === 'leaves') !== row.hasChildren;
}

/** Flattens a server response of `{ key, items }` groups into items that carry their group key. */
export function autoCompleteFlattenGroups(
  groups: readonly unknown[],
  options: { groupField?: string; itemsField?: string; keyField?: string } = {},
): unknown[] {
  const groupField = options.groupField ?? 'group';
  const itemsField = options.itemsField ?? 'items';
  const keyField = options.keyField ?? 'key';
  const out: unknown[] = [];
  for (const g of groups) {
    if (g === null || typeof g !== 'object') continue;
    const rec = g as Record<string, unknown>;
    const items = rec[itemsField];
    if (!Array.isArray(items)) continue;
    for (const item of items as unknown[])
      out.push(
        item !== null && typeof item === 'object'
          ? { ...(item as object), [groupField]: rec[keyField] }
          : { value: item, [groupField]: rec[keyField] },
      );
  }
  return out;
}
