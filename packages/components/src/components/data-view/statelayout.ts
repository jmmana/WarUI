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

/** A plain CSS length or sizing word: what a state from outside may set as a width. */
const WIDTH = /^(0|\d{1,5}(\.\d{1,3})?(px|em|rem|ch|ex|%|fr|vw|vh)|auto|min-content|max-content)$/;

/** The fields a state hid: a state may show those again. */
const hiddenByState = new WeakMap<object, Set<string>>();

function getHiddenByState(host: ColumnHost): Set<string> {
  let fields = hiddenByState.get(host);
  if (!fields) hiddenByState.set(host, (fields = new Set()));
  return fields;
}

/** Forgets the fields a state hid and the app now gives as visible. */
export function syncHiddenByState(host: ColumnHost): void {
  const fields = hiddenByState.get(host);
  if (!fields) return;
  for (const column of host.rowColumns ?? []) if (!column.hidden) fields.delete(column.field);
}

/**
 * Holds columns that came from outside (a link, a URL, a store) to the app's
 * rules: they may hide a column and show one a state hid; a column the app hides
 * shows only when `allowed` lists it. A new width is a plain CSS length. Changes
 * `saved` and answers why.
 */
export function applyColumnRules(
  host: ColumnHost,
  saved: WarDataViewStateColumn[],
  allowed: readonly string[] = [],
): string[] {
  const own = new Map((host.rowColumns ?? []).map((column) => [column.field, column]));
  const reasons: string[] = [];
  syncHiddenByState(host);
  const byState = getHiddenByState(host);
  for (const entry of saved) {
    const column = entry && own.get(entry.field);
    if (!column) continue;
    if (column.hidden && !entry.hidden && !byState.has(entry.field) && !allowed.includes(entry.field)) {
      entry.hidden = true;
      reasons.push(`column "${entry.field}" stays hidden`);
    }
    const { width } = entry;
    if (width !== undefined && width !== column.width && !(typeof width === 'string' && WIDTH.test(width))) {
      entry.width = column.width;
      reasons.push(`column "${entry.field}" keeps its width`);
    }
  }
  return reasons;
}

/** The columns as they are now; undefined when the view has none. */
export function getStateColumns(host: ColumnHost): WarDataViewStateColumn[] | undefined {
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
    if (entry.hidden && !column.hidden) getHiddenByState(host).add(entry.field);
    const same = column.width === entry.width && !column.hidden === !entry.hidden;
    next.push(same ? column : { ...column, width: entry.width, hidden: !!entry.hidden });
  }
  next.push(...known.values());
  if (next.some((column, at) => column !== columns[at])) host.rowColumns = next;
}
