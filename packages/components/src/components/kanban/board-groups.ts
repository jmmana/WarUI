import type { KanbanHost } from './kanban-host.js';
import type { KanbanColumn } from './kanban-types.js';

const DEPTH = 2;
const warned = new WeakSet<KanbanColumn>();

/** Returns the columns without repeated ids. */
export function getUniqueColumns(
  columns: readonly KanbanColumn[],
): KanbanColumn[] {
  const seen = new Map<string, KanbanColumn>();
  for (const column of columns)
    if (!seen.has(column.id)) seen.set(column.id, column);
  return [...seen.values()];
}

/** Returns the sub-columns drawn under a column at a depth; deeper ones are refused. */
export function getChildColumns(
  host: KanbanHost,
  column: KanbanColumn,
  depth: number,
): readonly KanbanColumn[] {
  if (!column.children?.length) return [];
  if (depth < (host.maxNestingDepth ?? DEPTH))
    return getUniqueColumns(column.children);
  const { development } = host.constructor as unknown as {
    development: boolean;
  };
  if (development && !warned.has(column)) {
    warned.add(column);
    console.warn('WarKanban: sub-columns deeper than maxNestingDepth', column.id);
  }
  return [];
}

/** Lists every column and sub-column with the ids of the groups above it. */
export function getColumnNodes(
  host: KanbanHost,
): readonly { column: KanbanColumn; parents: readonly string[] }[] {
  const nodes: { column: KanbanColumn; parents: readonly string[] }[] = [];
  const visit = (column: KanbanColumn, parents: readonly string[]): void => {
    nodes.push({ column, parents });
    for (const child of getChildColumns(host, column, parents.length + 1))
      visit(child, [...parents, column.id]);
  };
  for (const column of getUniqueColumns(host.columns)) visit(column, []);
  return nodes;
}

/** Returns the columns that hold cards: those without sub-columns. */
export function getLeafColumns(host: KanbanHost): readonly KanbanColumn[] {
  if (!hasGroups(host)) return host.columns;
  return getColumnNodes(host)
    .filter(
      ({ column, parents }) =>
        !getChildColumns(host, column, parents.length + 1).length,
    )
    .map(({ column }) => column);
}

/** Tells whether any column has sub-columns; such a board cannot edit or pin columns. */
export function hasGroups(host: KanbanHost): boolean {
  return host.columns.some(
    (column) => getChildColumns(host, column, 1).length > 0,
  );
}

/** Returns the titles from the top group down to a column; empty for an unknown id. */
export function getColumnPath(
  host: KanbanHost,
  columnId: string,
): readonly string[] {
  const nodes = getColumnNodes(host);
  const found = nodes.find((node) => node.column.id === columnId);
  if (!found) return [];
  return [...found.parents, columnId].map(
    (id) => nodes.find((node) => node.column.id === id)!.column.title,
  );
}
