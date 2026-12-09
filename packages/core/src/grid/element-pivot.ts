/**
 * `pivot` of `<war-grid>` (GRID-A18). Loaded on demand by the element. Rows are
 * summarized over the row fields, one column per value of the column fields.
 */
import { aggregateGroup, type GridAggregator } from './aggregation.js';
import { createGrid, type ColumnDef } from './create-grid.js';
import { formatCellText } from './local-data.js';
import type { GridSort } from './state.js';
import { createPivotColumns } from './pivot-columns.js';
import { createPivotRows } from './pivot-rows.js';

export interface WarGridPivotValue {
  readonly columnId: string;
  /** `sum` by default; also `avg`, `min`, `max`, `count`, `first`, `last`... */
  readonly aggregate?: GridAggregator;
}

export interface WarGridPivotOptions {
  /** Column ids that become row levels, outermost first. */
  readonly rows: readonly string[];
  /** Column ids whose distinct values become columns. */
  readonly columns?: readonly string[];
  /** What each cell adds up; a column can appear once. */
  readonly values: readonly WarGridPivotValue[];
  /** Row levels open at the start, 1 by default. */
  readonly expandedDepth?: number;
  /** A last row over all the data. */
  readonly grandTotal?: boolean;
  /** Text for empty values, `(blank)` by default. */
  readonly blankLabel?: string;
  readonly grandTotalLabel?: string;
}

type Row = Record<string, unknown>;

export interface PivotDisplayRow extends Row {
  readonly id: string;
  readonly label: string;
  readonly level: number;
  readonly expanded: boolean | undefined;
  readonly values: Readonly<Record<string, unknown>>;
}

type Source = ColumnDef<Row> & { readonly format?: unknown };

export const pivotLabelColumn = '__pivot';

export function createElementPivot<TColumn extends Source>(
  options: WarGridPivotOptions,
  definitions: readonly TColumn[],
  data: readonly Row[],
) {
  const ids = options.values.map((value) => value.columnId);
  if (new Set(ids).size !== ids.length)
    throw new Error('pivot.values: a column can appear once');
  const byId = new Map(definitions.map((column) => [column.id, column]));
  const source = createGrid<Row>({
    columns: definitions.map(({ id, field, valueGetter, header }) => ({
      id,
      ...(field !== undefined && { field }),
      ...(valueGetter && { valueGetter }),
      ...(header !== undefined && { header }),
    })),
    rows: data,
  });
  const blank = options.blankLabel ?? '(blank)';
  const across = options.columns ?? [];
  const values = options.values.map((value) => ({
    ...value,
    label: byId.get(value.columnId)?.header ?? value.columnId,
  }));
  const flags = definitions.map(({ id }) => ({
    id,
    enableRowGroup: options.rows.includes(id),
    enablePivot: across.includes(id),
    enableValue: ids.includes(id),
  }));
  const tree = createPivotRows(source, {
    columns: flags,
    pivot: {
      rows: options.rows,
      blankLabel: blank,
      ...(options.expandedDepth !== undefined && {
        defaultExpandedDepth: options.expandedDepth,
      }),
    },
  });
  const bands = createPivotColumns(source, {
    columns: flags,
    pivot: { columns: across, valueFields: values, blankLabel: blank },
  });
  const results = bands.getPivotResultColumns();

  // The rows under every node, labelled the way the row kit labels them.
  const members = new Map<string, Row[]>();
  for (const row of data) {
    const path: string[] = [];
    for (const id of options.rows) {
      const value = source.getCellValue(row, id);
      path.push(
        value === null || value === undefined || value === ''
          ? blank
          : formatCellText(value),
      );
      const key = JSON.stringify(path);
      const list = members.get(key);
      if (list) list.push(row);
      else members.set(key, [row]);
    }
  }
  const summed = new Map<string, Record<string, unknown>>();
  const summarize = (key: string, rows: readonly Row[]) => {
    let found = summed.get(key);
    if (!found) {
      found = {};
      for (const column of results)
        found[column.id] = across.length
          ? bands.getColumnValue(rows, column.id)
          : aggregateGroup(rows, column.aggregate, (row) =>
              source.getCellValue(row, column.valueField),
            );
      summed.set(key, found);
    }
    return found;
  };

  // Sorting keeps the row groups together: the rows under one parent change
  // places, the parents stay where the hierarchy puts them.
  let sorting: GridSort | undefined;
  const sortKey = (row: PivotDisplayRow) =>
    sorting?.columnId === pivotLabelColumn
      ? row.label
      : row.values[sorting?.columnId ?? ''];
  const compare = (a: PivotDisplayRow, b: PivotDisplayRow): number => {
    const left = sortKey(a);
    const right = sortKey(b);
    const empty = (value: unknown) => value === null || value === undefined;
    if (empty(left) || empty(right))
      return empty(left) === empty(right) ? 0 : empty(left) ? 1 : -1;
    const order =
      typeof left === 'number' && typeof right === 'number'
        ? left - right
        : formatCellText(left).localeCompare(formatCellText(right), undefined, {
            numeric: true,
          });
    return sorting?.direction === 'desc' ? -order : order;
  };
  interface Branch {
    readonly row: PivotDisplayRow;
    readonly kids: Branch[];
  }
  const sortedRows = (nodes: PivotDisplayRow[]): PivotDisplayRow[] => {
    if (!sorting) return nodes;
    const roots: Branch[] = [];
    const path: Branch[] = [];
    for (const row of nodes) {
      const branch: Branch = { row, kids: [] };
      while (path.length && path[path.length - 1]!.row.level >= row.level)
        path.pop();
      (path.length ? path[path.length - 1]!.kids : roots).push(branch);
      path.push(branch);
    }
    const flat = (list: Branch[]): PivotDisplayRow[] =>
      [...list]
        .sort((a, b) => compare(a.row, b.row))
        .flatMap((branch) => [branch.row, ...flat(branch.kids)]);
    return flat(roots);
  };

  const rows = (): PivotDisplayRow[] => {
    const shown: PivotDisplayRow[] = sortedRows(
      tree.getPivotRowNodes().map((node) => ({
        id: node.key,
        label: node.label,
        level: node.level,
        expanded: node.hasChildren ? node.expanded : undefined,
        values: summarize(node.key, members.get(node.key) ?? []),
      })),
    );
    if (options.grandTotal && data.length)
      shown.push({
        id: 'total',
        label: options.grandTotalLabel ?? 'Grand total',
        level: 1,
        expanded: undefined,
        values: summarize('total', data),
      });
    return shown;
  };

  const columns = [
    {
      id: pivotLabelColumn,
      field: 'label',
      header: options.rows.map((id) => byId.get(id)?.header ?? id).join(' / '),
      width: 220,
      pinned: 'left' as const,
      sortable: true,
    },
    ...results.map((column) => {
      const own = byId.get(column.valueField);
      const leaf = across.length > 0 && values.length === 1;
      const group = leaf ? column.keyPath.slice(0, -1) : column.keyPath;
      const plain = column.aggregate !== 'count';
      return {
        id: column.id,
        header: leaf ? column.keyPath.at(-1)! : column.valueLabel,
        ...(group.length > 0 && { group }),
        width: own?.width ?? 140,
        sortable: true,
        valueGetter: (row: Row) => (row as PivotDisplayRow).values[column.id],
        ...(plain && own?.format !== undefined && { format: own.format }),
        ...(plain &&
          own?.valueFormatter && { valueFormatter: own.valueFormatter }),
      };
    }),
  ];

  return {
    columns,
    rows,
    /** Opens or closes a row group; false when the row has no children. */
    toggle(id: string, open?: boolean): boolean {
      const node = tree.getPivotRowNodes().find((item) => item.key === id);
      if (!node?.hasChildren) return false;
      const next = open ?? !node.expanded;
      if (next === node.expanded) return false;
      if (next) tree.expandPivotRow(id);
      else tree.collapsePivotRow(id);
      return true;
    },
    /** Orders the rows of every level by a column; undefined restores the tree order. */
    setSort(sort: GridSort | undefined): void {
      sorting = sort;
    },
    expandAll: () => tree.expandAllPivotRows(),
    collapseAll: () => tree.collapseAllPivotRows(),
    dispose: () => source.dispose(),
  };
}

type Hooks = {
  readonly renderCell?: (
    host: HTMLElement,
    row: never,
    columnId: string,
    value: unknown,
  ) => boolean | void;
  readonly rowClass?: (row: never) => string | undefined;
};

export function pivotHooks(
  doc: Document,
  hooks: Hooks,
  toggle: (id: string) => void,
  texts: { expand(name: string): string; collapse(name: string): string },
) {
  return {
    ...hooks,
    rowClass: (row: PivotDisplayRow) =>
      [
        row.id === 'total'
          ? 'wg-group wg-total'
          : row.expanded !== undefined && 'wg-group',
        hooks.rowClass?.(row as never),
      ]
        .filter(Boolean)
        .join(' '),
    renderCell(
      host: HTMLElement,
      row: PivotDisplayRow,
      columnId: string,
      value: unknown,
    ) {
      if (hooks.renderCell?.(host, row as never, columnId, value) === true)
        return true;
      if (columnId !== pivotLabelColumn) return false;
      const wrap = doc.createElement('span');
      wrap.style.paddingInlineStart = `${(row.level - 1) * 16}px`;
      if (row.expanded !== undefined) {
        const button = doc.createElement('button');
        button.type = 'button';
        button.tabIndex = -1;
        button.className = 'wg-toggle';
        button.textContent = row.expanded ? '▾' : '▸';
        button.setAttribute(
          'aria-label',
          row.expanded ? texts.collapse(row.label) : texts.expand(row.label),
        );
        button.addEventListener('click', (event) => {
          event.stopPropagation();
          toggle(row.id);
        });
        wrap.append(button, ' ');
      }
      wrap.append(row.label);
      host.append(wrap);
      return true;
    },
  };
}

/** Enter, ArrowRight and ArrowLeft on the label cell of a row group. */
export function attachPivotKeys(
  grid: HTMLElement,
  active: () => { rowId: string; columnId: string } | undefined,
  toggle: (id: string, open?: boolean) => void,
): () => void {
  const onKey = (event: KeyboardEvent) => {
    const cell = active();
    if (cell?.columnId !== pivotLabelColumn) return;
    if (!['Enter', 'ArrowRight', 'ArrowLeft'].includes(event.key)) return;
    event.preventDefault();
    event.stopPropagation();
    toggle(
      cell.rowId,
      event.key === 'Enter' ? undefined : event.key === 'ArrowRight',
    );
  };
  grid.addEventListener('keydown', onKey, true);
  return () => grid.removeEventListener('keydown', onKey, true);
}

export type ElementPivot = ReturnType<typeof createElementPivot>;
