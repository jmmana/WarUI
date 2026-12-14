/**
 * Row grouping for `<war-grid>`: builds the headless `createRowGrouping` kit
 * from the element's rows and columns, shows its display rows in a grid, and
 * draws group rows (toggle, label, subtotals, optional tri-state checkboxes).
 */
import { createGrid, type ColumnDef, type GridApi } from './create-grid.js';
import { openPopupMenu } from './popup-menu.js';
import {
  createRowGrouping,
  type GroupDisplayRow,
  type RowGrouping,
  type RowGroupingOptions,
} from './row-grouping.js';
import type { GridViewOptions } from './view/grid-view.js';

type Row = Record<string, unknown>;

/** A row of the grouped grid: a group, a footer, a leaf row or the grand total. */
export type WarGridGroupDisplayRow<TRow extends object = Row> =
  GroupDisplayRow<TRow>;

/** The headless grouping kit behind `<war-grid grouping>`. */
export type WarGridGrouping<TRow extends object = Row> = RowGrouping<TRow>;

/** Texts of the group rows; replace them to translate. */
export interface WarGridGroupingTexts {
  readonly expand: (label: string) => string;
  readonly collapse: (label: string) => string;
  readonly selectGroup: (label: string) => string;
  readonly selectRow: (rowId: string) => string;
  readonly columnMenu: (columnId: string) => string;
}

export const defaultGroupingTexts: WarGridGroupingTexts = {
  expand: (label) => `Expand ${label}`,
  collapse: (label) => `Collapse ${label}`,
  selectGroup: (label) => `Select ${label}`,
  selectRow: (rowId) => `Select row ${rowId}`,
  columnMenu: (columnId) => `${columnId} menu`,
};

/**
 * Grouping of `<war-grid>`. Everything `createRowGrouping` takes (group by,
 * display mode, subtotals, grand total, group sort, aggregates per column)
 * except the rows, which come from `rowData`. Columns default to the element's
 * columns; give `columns` for aggregates, group keys and formatters.
 */
export interface WarGridGroupingOptions<
  TRow extends object = Row,
> extends Partial<Omit<RowGroupingOptions<TRow>, 'rows' | 'getRowId'>> {
  /** Adds a header menu with the group and ungroup actions. */
  readonly columnMenu?: boolean;
  /** Adds a tri-state checkbox to groups and rows. */
  readonly checkboxes?: boolean;
  /** Draws a group cell; return false for the default toggle and label. */
  readonly renderGroup?: (
    host: HTMLElement,
    row: GroupDisplayRow<TRow>,
    columnId: string,
    kit: RowGrouping<TRow>,
  ) => boolean;
  /** Texts of the toggles, checkboxes and menus. */
  readonly texts?: Partial<WarGridGroupingTexts>;
}

/** Detail of the `war-group-change` event. */
export interface WarGridGroupChangeDetail {
  readonly groupBy: readonly string[];
}

/** Detail of the `war-group-expand-change` event. */
export interface WarGridGroupExpandChangeDetail {
  /** `undefined` for bulk actions (expand all, collapse all). */
  readonly path: readonly unknown[] | undefined;
  readonly expanded: boolean | undefined;
}

export interface GroupedGrid<TRow extends object> {
  readonly kit: RowGrouping<TRow>;
  readonly grid: GridApi<GroupDisplayRow<TRow>>;
  /** Builds a new grid when the kit's columns changed, else refreshes the rows. */
  sync(current: GridApi<GroupDisplayRow<TRow>>): GridApi<GroupDisplayRow<TRow>>;
}

interface GroupingInput<TRow extends object> {
  readonly rows: readonly TRow[];
  readonly columns: readonly ColumnDef<TRow>[];
  readonly getRowId?: ((row: TRow, position: number) => unknown) | undefined;
  readonly options: WarGridGroupingOptions<TRow>;
}

/** Creates the kit and the grid that shows its display rows. */
export function createGroupedGrid<TRow extends object>(
  input: GroupingInput<TRow>,
): GroupedGrid<TRow> {
  const { columns: own, ...rest } = input.options;
  const idOf = input.getRowId;
  const ids = new Map<TRow, string>();
  input.rows.forEach((row, position) =>
    ids.set(
      row,
      String(
        idOf ? idOf(row, position) : ((row as { id?: unknown }).id ?? position),
      ),
    ),
  );
  const kit = createRowGrouping<TRow>({
    defaultExpanded: 1,
    ...rest,
    rows: input.rows,
    columns:
      own ??
      input.columns.map((column) => ({
        id: column.id,
        ...(column.header !== undefined && { header: column.header }),
        ...(column.width !== undefined && { width: column.width }),
        ...((column as { aggregate?: never }).aggregate !== undefined && {
          aggregate: (column as { aggregate?: never }).aggregate,
        }),
        ...((column as { groupable?: boolean }).groupable !== undefined && {
          groupable: (column as { groupable?: boolean }).groupable,
        }),
        ...(column.valueGetter && { valueGetter: column.valueGetter }),
        ...(column.field !== undefined &&
          typeof column.field === 'string' && {
            valueGetter: (row: TRow) =>
              (row as Record<string, unknown>)[column.field as string],
          }),
        ...(column.valueFormatter && {
          valueFormatter: (value: unknown) =>
            column.valueFormatter?.(value, undefined as never) ?? '',
        }),
      })),
    getRowId: (row) => {
      const known = ids.get(row);
      if (known !== undefined) return known;
      // Rows added by a transaction: their own id.
      const id = (row as { id?: unknown }).id;
      return String(id);
    },
  });

  let columnKey = '';
  const columnDefs = (): ColumnDef<GroupDisplayRow<TRow>>[] =>
    kit.getColumns().map((column) => ({
      id: column.id,
      header: column.header,
      width: column.width,
      sortable: true,
      valueGetter: (row: GroupDisplayRow<TRow>) => kit.cellText(row, column.id),
    }));
  const build = (): GridApi<GroupDisplayRow<TRow>> => {
    columnKey = JSON.stringify(kit.getColumns());
    const grid = createGrid<GroupDisplayRow<TRow>>({
      batching: 'sync',
      rows: kit.getDisplayRows(),
      columns: columnDefs(),
      getRowId: (row) => row.id,
      // The kit sorts inside groups; the grid only keeps the header state.
      manualSorting: true,
    });
    grid.subscribe(
      (state) => state.query.sort,
      () => kit.setSort(grid.getSortModel()),
    );
    return grid;
  };
  return {
    kit,
    grid: build(),
    sync(current) {
      if (JSON.stringify(kit.getColumns()) === columnKey) {
        current.setRows(kit.getDisplayRows());
        return current;
      }
      const sort = current.getSortModel();
      const next = build();
      next.setSort(
        sort.filter((s) => kit.getColumns().some((c) => c.id === s.columnId)),
      );
      return next;
    },
  };
}

type Hooks<TRow extends object> = Partial<
  GridViewOptions<GroupDisplayRow<TRow>>
>;

/** Renderer hooks that draw group rows, merged over the application's own hooks. */
export function groupingHooks<TRow extends object>(
  doc: Document,
  kit: RowGrouping<TRow>,
  options: WarGridGroupingOptions<TRow>,
  hooks: Hooks<TRow>,
): Hooks<TRow> {
  const texts = { ...defaultGroupingTexts, ...options.texts };
  const first = () => kit.getColumns()[0]?.id;
  const groupColumn = (id: string, row: GroupDisplayRow<TRow>) =>
    row.kind !== 'leaf' &&
    row.kind !== 'total' &&
    (id === `__group${row.level}` ||
      id === '__group' ||
      (kit.getDisplayMode() === 'fullWidthRow' && id === first()));
  const label = (row: GroupDisplayRow<TRow>) =>
    row.kind === 'group'
      ? `${row.label} (${row.count})`
      : row.kind === 'footer'
        ? `Total ${row.label}`
        : '';
  return {
    ...hooks,
    ...(options.columnMenu && {
      decorateHeader(cell: HTMLElement, columnId: string, index: number) {
        hooks.decorateHeader?.(cell, columnId, index);
        const items = kit.columnMenuItems(columnId);
        if (columnId.startsWith('__') || !items.length) return;
        const button = doc.createElement('button');
        button.type = 'button';
        button.className = 'wg-toggle';
        button.textContent = '⋮';
        button.setAttribute('aria-label', texts.columnMenu(columnId));
        button.addEventListener('click', (event) => {
          event.stopPropagation();
          openPopupMenu(button, kit.columnMenuItems(columnId), {
            label: texts.columnMenu(columnId),
          });
        });
        cell.append(button);
      },
    }),
    rowClass: (row) =>
      row.kind === 'leaf'
        ? hooks.rowClass?.(row)
        : [`wg-group wg-${row.kind}`, hooks.rowClass?.(row)]
            .filter(Boolean)
            .join(' '),
    ...(!hooks.cellSpan && {
      cellSpan: (rowIndex: number, colIndex: number) => {
        const row = kit.getDisplayRows()[rowIndex];
        const full =
          kit.getDisplayMode() === 'fullWidthRow' && row?.kind === 'group';
        if (!full) return { colSpan: 1, rowSpan: 1 };
        return colIndex === 0
          ? { colSpan: kit.getColumns().length, rowSpan: 1 }
          : { colSpan: 1, rowSpan: 1, anchor: { row: rowIndex, col: 0 } };
      },
    }),
    renderCell(host, row, columnId, value) {
      if (options.renderGroup?.(host, row, columnId, kit)) return true;
      if (hooks.renderCell?.(host, row, columnId, value) === true) return true;
      const isGroupCell = groupColumn(columnId, row);
      const box =
        options.checkboxes &&
        (isGroupCell
          ? row.kind === 'group'
          : row.kind === 'leaf' && columnId === first());
      if (box) {
        const input = doc.createElement('input');
        input.type = 'checkbox';
        input.tabIndex = -1;
        if (row.kind === 'group') {
          const state = kit.getGroupSelection(row.path);
          input.checked = state === 'all';
          input.indeterminate = state === 'some';
          input.setAttribute('aria-label', texts.selectGroup(row.label));
          input.addEventListener('click', (event) => {
            event.stopPropagation();
            kit.toggleGroupSelection(row.path);
          });
        } else {
          input.checked = kit.isSelected(row.id);
          input.setAttribute('aria-label', texts.selectRow(row.id));
          input.addEventListener('click', (event) => {
            event.stopPropagation();
            kit.toggleRow(row.id);
          });
        }
        host.append(input, ' ');
      }
      if (!isGroupCell) {
        if (!box) return false;
        host.append(kit.cellText(row, columnId));
        return true;
      }
      if (row.kind !== 'group' && row.kind !== 'footer') return false;
      const wrap = doc.createElement('span');
      wrap.style.paddingInlineStart = `${row.level * 16}px`;
      if (row.kind === 'group') {
        const toggle = doc.createElement('button');
        toggle.type = 'button';
        toggle.tabIndex = -1;
        toggle.className = 'wg-toggle';
        toggle.textContent = row.expanded ? '▾' : '▸';
        toggle.setAttribute(
          'aria-label',
          row.expanded ? texts.collapse(row.label) : texts.expand(row.label),
        );
        toggle.addEventListener('click', (event) => {
          event.stopPropagation();
          kit.toggle(row.path);
        });
        wrap.append(toggle, ' ');
        // The row carries the state for assistive technology (GRID-A23-F15).
        const line = host.closest('[role=row]');
        if (line) {
          line.setAttribute('aria-expanded', String(row.expanded));
          line.setAttribute('aria-level', String(row.level + 1));
        }
      }
      wrap.append(label(row));
      host.append(wrap);
      return true;
    },
  };
}

/** Enter, ArrowRight and ArrowLeft open and close the group of the focused row. */
export function attachGroupKeys<TRow extends object>(
  gridElement: HTMLElement,
  kit: RowGrouping<TRow>,
  activeCell: () =>
    { rowId?: string | undefined; columnId: string } | undefined,
): () => void {
  const onKey = (event: KeyboardEvent) => {
    const active = activeCell();
    const row = kit.getDisplayRows().find((r) => r.id === active?.rowId);
    if (row?.kind !== 'group' || !active) return;
    if (active.columnId !== kit.getColumns()[0]?.id) return;
    const open =
      event.key === 'Enter'
        ? !row.expanded
        : event.key === 'ArrowRight' && !row.expanded
          ? true
          : event.key === 'ArrowLeft' && row.expanded
            ? false
            : undefined;
    if (open === undefined) return;
    event.preventDefault();
    event.stopPropagation();
    if (open) kit.expand(row.path);
    else kit.collapse(row.path);
  };
  gridElement.addEventListener('keydown', onKey, true);
  return () => gridElement.removeEventListener('keydown', onKey, true);
}
