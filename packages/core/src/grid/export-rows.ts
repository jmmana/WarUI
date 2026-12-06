/**
 * GRID-A20-F11: row type model (group, leaf, subtotal, total) for exports.
 * Totals reuse `aggregateGroup`, the function behind `getGroupAggregate`, so
 * exported numbers equal on-screen aggregates.
 */
import { aggregateGroup, type GridAggregator } from './aggregation.js';
import type { ColumnDef, GridApi } from './create-grid.js';
import { createGroupReader, hasGroupPath } from './grouping.js';
import type { GridRowGroup } from './grouping.js';

export type ExportRowKind = 'leaf' | 'group' | 'subtotal' | 'total';

export interface ExportAggregateValue {
  readonly value: unknown;
  /** The built-in aggregate, or `custom` when `exportAggregate` computed it. */
  readonly aggregate: GridAggregator | 'custom';
}

export interface ExportRecord<TRow extends object> {
  readonly kind: ExportRowKind;
  /** Outline depth: leaf rows sit at the number of group levels, headers and totals at their group's index. */
  readonly level: number;
  readonly row?: TRow;
  /** Text for the first column of group, subtotal and total rows. */
  readonly label?: string;
  readonly aggregates?: ReadonlyMap<string, ExportAggregateValue>;
  /**
   * Record indexes (inclusive) covered by a subtotal or total, used to build
   * range formulas. Absent when the covered rows are not exported.
   */
  readonly span?: { readonly first: number; readonly last: number };
  /** True when the span contains nested subtotal rows. */
  readonly nested?: boolean;
}

export interface ExportRowOptions {
  readonly rowGroups?: 'include' | 'flatten';
  readonly groupTotals?: boolean;
  readonly grandTotal?: boolean;
  readonly collapsedGroups?: 'expand' | 'respect';
}

export interface ExportRowModel<TRow extends object> {
  readonly records: readonly ExportRecord<TRow>[];
  /** Exported columns, preceded by the group key columns in `flatten` mode. */
  readonly columns: readonly ColumnDef<TRow>[];
}

export type ExportRowGrid<TRow extends object> = Pick<
  GridApi<TRow>,
  'getColumns' | 'getCellValue'
> &
  Partial<
    Pick<GridApi<TRow>, 'getGroupBy' | 'getGroupedRows' | 'isGroupExpanded'>
  >;

export function usesRowModel(options: ExportRowOptions): boolean {
  return (
    options.rowGroups !== undefined ||
    options.groupTotals === true ||
    options.grandTotal === true
  );
}

function label(key: unknown): string {
  return key === null || key === undefined || key === ''
    ? '(blank)'
    : key instanceof Date
      ? key.toISOString()
      : typeof key === 'object'
        ? (JSON.stringify(key) ?? '')
        : typeof key === 'string'
          ? key
          : typeof key === 'number' ||
              typeof key === 'boolean' ||
              typeof key === 'bigint'
            ? String(key)
            : '';
}

export function aggregateColumn<TRow extends object>(
  grid: Pick<GridApi<TRow>, 'getCellValue'>,
  column: ColumnDef<TRow>,
  rows: readonly TRow[],
): ExportAggregateValue | undefined {
  if (column.exportAggregate) {
    return {
      value: column.exportAggregate(
        rows.map((row) => grid.getCellValue(row, column.id)),
      ),
      aggregate: 'custom',
    };
  }
  if (!column.aggregate) return undefined;
  return {
    value: aggregateGroup(rows, column.aggregate, (row) =>
      grid.getCellValue(row, column.id),
    ),
    aggregate: column.aggregate,
  };
}

export function buildExportRows<TRow extends object>(
  grid: ExportRowGrid<TRow>,
  rows: readonly TRow[],
  exported: readonly ColumnDef<TRow>[],
  options: ExportRowOptions,
): ExportRowModel<TRow> {
  const groupBy = options.rowGroups === undefined && !options.groupTotals
    ? []
    : (grid.getGroupBy?.() ?? []);
  const mode = options.rowGroups ?? 'include';
  const flatten = mode === 'flatten';
  const known = new Set(exported.map(({ id }) => id));
  const keyColumns = flatten
    ? groupBy.flatMap((id) => {
        const column = grid.getColumns().find((entry) => entry.id === id);
        return column && !known.has(id) ? [column] : [];
      })
    : [];
  const columns = [...keyColumns, ...exported];
  const records: ExportRecord<TRow>[] = [];
  const totalsFor = (
    members: readonly TRow[],
    first: ColumnDef<TRow> | undefined,
  ) => {
    const aggregates = new Map<string, ExportAggregateValue>();
    for (const column of columns) {
      if (column === first) continue;
      const result = aggregateColumn(grid, column, members);
      if (result) aggregates.set(column.id, result);
    }
    return aggregates;
  };
  const first = columns[0];
  const groups = groupBy.length
    ? createGroupReader<TRow>((row, id) => grid.getCellValue(row, id)).read(
        rows,
        groupBy,
      )
    : [];
  const visit = (
    list: readonly GridRowGroup<TRow>[],
    path: readonly unknown[],
    level: number,
  ) => {
    for (const group of list) {
      const here = [...path, group.key];
      const expanded =
        options.collapsedGroups !== 'respect' ||
        !grid.getGroupedRows ||
        !hasGroupPath(grid.getGroupedRows(), here) ||
        (grid.isGroupExpanded?.(here) ?? true);
      if (!flatten) {
        records.push({
          kind: 'group',
          level,
          label: `${label(group.key)} (${group.childCount})`,
        });
      }
      const start = records.length;
      let nested = false;
      if (expanded) {
        if (group.children) {
          nested = true;
          visit(group.children, here, level + 1);
        } else {
          for (const row of group.rows)
            records.push({ kind: 'leaf', level: level + 1, row });
        }
      }
      if (options.groupTotals) {
        records.push({
          kind: 'subtotal',
          level,
          label: `Total ${label(group.key)}`,
          aggregates: totalsFor(group.rows, first),
          ...(expanded &&
            records.length > start && {
              span: { first: start, last: records.length - 1 },
              nested,
            }),
        });
      }
    }
  };
  if (groups.length) visit(groups, [], 0);
  else for (const row of rows) records.push({ kind: 'leaf', level: 0, row });
  if (options.grandTotal) {
    const hasSubtotals = records.some(({ kind }) => kind === 'subtotal');
    records.push({
      kind: 'total',
      level: 0,
      label: 'Total',
      aggregates: totalsFor(rows, first),
      ...(records.length > 0 &&
        options.collapsedGroups !== 'respect' && {
          span: { first: 0, last: records.length - 1 },
          nested: hasSubtotals || groups.length > 0,
        }),
    });
  }
  return { records, columns };
}
