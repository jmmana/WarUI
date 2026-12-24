/** What a screen reader is told about where a row is and how rows are sorted. */
import { html, nothing, type TemplateResult } from 'lit';
import type { GridContext } from './features/grid.js';
import type { GridRow } from './property-row.js';
import { getSortModeName } from './sort-mode.js';

export interface RowPosition {
  /** `aria-rowindex`, counting the column headers. */
  readonly index: number;
  /** `aria-posinset` and `aria-setsize` among the rows of one parent. */
  readonly inSet: number;
  setSize: number;
}

const positions = new WeakMap<GridRow, RowPosition>();

/** Where `row` is, once the grid has counted its rows. */
export const getRowPosition = (row: GridRow): RowPosition | undefined =>
  positions.get(row);

/** `headers` is how many rows come before the first of `rows`. */
export function updateRowPositions(
  rows: readonly GridRow[],
  headers: number,
): void {
  // The rows of the parent that is open at each level.
  const open: RowPosition[][] = [];
  const close = (level: number) => {
    for (const set of open.splice(level))
      for (const one of set ?? []) one.setSize = set.length;
  };
  rows.forEach((row, at) => {
    close(row.level);
    const set = (open[row.level - 1] ??= []);
    const position = {
      index: at + headers + 1,
      inSet: set.length + 1,
      setSize: 1,
    };
    set.push(position);
    positions.set(row, position);
  });
  close(0);
}

/** Counts the rows; returns the `aria-sort` and the `aria-rowcount`. */
export function updateRowAria(
  context: GridContext,
  rows: readonly GridRow[],
): { sort: ReturnType<typeof getAriaSort>; count: number } {
  const sort = getAriaSort(context, rows);
  const headers = sort ? 1 : 0;
  updateRowPositions(rows, headers);
  return { sort, count: rows.length + headers };
}

/**
 * The `aria-sort` of the name column: undefined when the rows are not sorted,
 * or when categories are sorted in different ways.
 */
export function getAriaSort(
  { host }: GridContext,
  rows: readonly GridRow[],
): 'ascending' | 'descending' | 'other' | undefined {
  const name = getSortModeName(host);
  const grouped = rows.some((row) => row.kind === 'category');
  if (grouped && Object.values(host.sorting?.categories ?? {}).some(Boolean))
    return undefined;
  if (name === 'custom' || name === 'categorizedCustom') return 'other';
  const direction = host.sorting?.direction;
  const byName = name === 'alphabetical' || name === 'categorizedAlphabetical';
  if (!byName && !(direction && host.sortMode !== 'declaration'))
    return undefined;
  return direction === 'desc' ? 'descending' : 'ascending';
}

/** The column headers, read but not drawn, while the rows are sorted. */
export function renderColumns(
  { text }: GridContext,
  sort: string | undefined,
): TemplateResult | typeof nothing {
  if (!sort) return nothing;
  return html`<div class="columns" role="row" aria-rowindex="1">
    <span role="columnheader" aria-sort=${sort}
      >${text('propertyGridNameColumn')}</span
    ><span role="columnheader">${text('propertyGridValueColumn')}</span>
  </div>`;
}

/** The name of the grid; with several objects, how many are edited. */
export function getGridLabel(
  { text }: GridContext,
  name: string,
  objects: number,
): string {
  const label = name || text('propertyGridLabel');
  return objects > 1
    ? `${label}. ${text('propertyGridEditing', { count: objects })}`
    : label;
}
