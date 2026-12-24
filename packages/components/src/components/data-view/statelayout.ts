/** The column part of the layout slice: order, width and visibility. */
import type { WarDataViewRowColumn } from './types.js';

export interface WarDataViewStateColumn {
  field: string;
  width?: string;
  hidden?: boolean;
}

interface ColumnHost {
  layout?: string;
  density?: string;
  rowColumns?: WarDataViewRowColumn[];
}

/** The layout slice as it is now. */
export function getStateLayout(host: ColumnHost) {
  const columns = getStateColumns(host);
  return {
    layout: host.layout!,
    density: host.density!,
    ...(columns ? { columns } : {}),
  };
}

/** The columns as they are now; undefined when the view has none. */
function getStateColumns(host: ColumnHost): WarDataViewStateColumn[] | undefined {
  if (!host.rowColumns?.length) return undefined;
  return host.rowColumns.map(({ field, width, hidden }) => ({
    field,
    ...(width ? { width } : {}),
    ...(hidden ? { hidden } : {}),
  }));
}

/**
 * Puts the columns in the saved order with their saved width and visibility.
 * A saved column that no longer exists is skipped; a new one keeps its place
 * after the saved ones.
 */
export function applyStateColumns(host: ColumnHost, saved: unknown): void {
  const columns = host.rowColumns ?? [];
  if (!Array.isArray(saved) || !columns.length) return;
  const known = new Map(columns.map((column) => [column.field, column]));
  const next: WarDataViewRowColumn[] = [];
  for (const entry of saved as WarDataViewStateColumn[]) {
    const column = known.get(entry?.field);
    if (!column) continue;
    known.delete(entry.field);
    const same = column.width === entry.width && !column.hidden === !entry.hidden;
    next.push(same ? column : { ...column, width: entry.width, hidden: !!entry.hidden });
  }
  next.push(...known.values());
  if (next.some((column, at) => column !== columns[at])) host.rowColumns = next;
}
