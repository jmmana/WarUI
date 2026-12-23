import type {
  TreeExportOptions,
  TreeExportRow,
  TreeHierarchyMode,
} from '../../tree-io.js';

/** Builds the slash-joined, escaped path of a row from the row labels. */
export function makePathOf(
  labels: Map<string, string>,
  sep: string,
): (r: TreeExportRow) => string {
  const esc = (s: string) =>
    s
      .split('\\')
      .join('\\\\')
      .split(sep)
      .join('\\' + sep);
  return (r) =>
    [...r.node.path, r.id].map((id) => esc(labels.get(id) ?? id)).join(sep);
}

/** Builds the hierarchy columns (level, parent id, path) that lead each row. */
export function buildLeadColumns(
  modes: TreeHierarchyMode[],
  o: TreeExportOptions,
  pathOf: (r: TreeExportRow) => string,
): { lead: string[]; leadVals: ((r: TreeExportRow) => unknown)[] } {
  const lead: string[] = [];
  const leadVals: ((r: TreeExportRow) => unknown)[] = [];
  for (const m of modes) {
    if (m === 'level') {
      lead.push(o.levelColumnHeader ?? 'Level');
      leadVals.push((r) => r.level);
    } else if (m === 'parentId') {
      lead.push(o.idField ?? 'ID', o.parentIdField ?? 'Parent ID');
      leadVals.push(
        (r) => r.id,
        (r) => r.parentId ?? '',
      );
    } else if (m === 'path') {
      lead.push('Path');
      leadVals.push(pathOf);
    }
  }
  return { lead, leadVals };
}
