import type { TreeExportOptions } from '../../tree-io.js';
import type { WarTreeGrid } from '../../war-tree-grid.js';
import type { ExportBuild } from './export-types.js';

/** Builds one plain object per exported row, in export order. */
export function buildJsonItems(
  grid: WarTreeGrid,
  o: TreeExportOptions,
  b: ExportBuild,
  warnings: string[],
): Record<string, unknown>[] {
  const key = o.childrenKey ?? 'children';
  const fields = b.cols.map((c) => c.field);
  if (fields.includes(key))
    warnings.push(
      `column "${key}" collides with the children key; the children win`,
    );
  const clean = (v: unknown): unknown => {
    if (typeof v === 'bigint') {
      warnings.push('BigInt value converted to a string');
      return v.toString();
    }
    return v;
  };
  return b.rows.map((r, i) => {
    const obj: Record<string, unknown> = {};
    const idName = o.idField ?? 'id';
    if (!fields.includes(idName)) obj[idName] = r.id;
    b.cols.forEach((c, ci) => {
      if (c.field !== key) obj[c.field] = clean(b.values[i]![ci]);
    });
    if (o.jsonShape === 'flat') obj[o.parentIdField ?? 'parentId'] = r.parentId;
    if (o.includeRowMeta)
      obj['_meta'] = {
        level: r.level,
        expanded: grid.isExpanded(r.id),
        selected: b.selected.has(r.id),
      };
    return obj;
  });
}

/** Nests the row objects under their parents and returns the roots. */
export function nestJsonItems(
  o: TreeExportOptions,
  b: ExportBuild,
  items: Record<string, unknown>[],
): Record<string, unknown>[] {
  const key = o.childrenKey ?? 'children';
  const byId = new Map(b.rows.map((r, i) => [r.id, items[i]!] as const));
  const roots: Record<string, unknown>[] = [];
  b.rows.forEach((r, i) => {
    const item = items[i]!;
    const parent = r.parentId ? byId.get(r.parentId) : undefined;
    if (!parent) roots.push(item);
    else ((parent[key] ??= []) as Record<string, unknown>[]).push(item);
  });
  if (o.keepEmptyChildren) for (const it of items) it[key] ??= [];
  return roots;
}
