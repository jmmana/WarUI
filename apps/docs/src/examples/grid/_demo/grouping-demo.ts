/** A real grid drawing the display rows of `createRowGrouping`. */
import {
  createGrid,
  createRowGrouping,
  openPopupMenu,
  type ColumnDef,
  type GridApi,
  type GroupDisplayRow,
  type RowGrouping,
  type RowGroupingOptions,
} from '@warlockcode/warui-core';
import { mountGridDemo, type GridDemo, type GridDemoOptions } from './index.js';

export interface Sale {
  id: number;
  region: string;
  rep: string;
  product: string;
  date: string;
  units: number;
  price: number;
  revenue: number;
}

export const createSales = (count = 240): Sale[] =>
  Array.from({ length: count }, (_, i) => {
    const units = 1 + ((i * 7) % 23);
    const price = 10 + ((i * 13) % 40);
    return {
      id: i,
      region: ['North', 'South', 'East', 'West'][(i * 5) % 4]!,
      rep: ['Ada', 'Bruno', 'Celia', 'Diego', 'Elena'][(i * 3) % 5]!,
      product: ['Anvil', 'Bolt', 'Crate'][i % 3]!,
      date: new Date(Date.UTC(2025, i % 18, 1 + (i % 27)))
        .toISOString()
        .slice(0, 10),
      units,
      price,
      revenue: units * price,
    };
  });

export const salesColumns: RowGroupingOptions<Sale>['columns'] = [
  { id: 'region', header: 'Region' },
  { id: 'rep', header: 'Rep' },
  { id: 'product', header: 'Product' },
  { id: 'date', header: 'Date' },
  { id: 'units', header: 'Units', aggregate: 'sum' },
  { id: 'revenue', header: 'Revenue', aggregate: 'sum' },
];

export interface GroupingDemoOptions {
  readonly grouping?: Partial<RowGroupingOptions<Sale>>;
  readonly view?: Partial<GridDemoOptions<GroupDisplayRow<Sale>>>;
  /** Draws a group cell; return false for the default toggle. */
  readonly renderGroup?: (
    host: HTMLElement,
    row: GroupDisplayRow<Sale>,
    columnId: string,
    kit: RowGrouping<Sale>,
  ) => boolean;
  /** Adds a header menu with the group and ungroup actions. */
  readonly columnMenu?: boolean;
  /** Adds a tri-state checkbox to groups and rows. */
  readonly checkboxes?: boolean;
}

export interface GroupingDemo {
  readonly kit: RowGrouping<Sale>;
  readonly demo: GridDemo<GroupDisplayRow<Sale>>;
  readonly rows: Sale[];
}

export function mountGroupingDemo(
  target: HTMLElement,
  options: GroupingDemoOptions = {},
): GroupingDemo {
  const doc = target.ownerDocument;
  const rows = createSales();
  const kit = createRowGrouping<Sale>({
    rows,
    columns: salesColumns,
    getRowId: (row) => String(row.id),
    groupBy: ['region', 'rep'],
    defaultExpanded: 1,
    ...options.grouping,
  });
  const groupColumn = (id: string, row: GroupDisplayRow<Sale>) =>
    row.kind !== 'leaf' &&
    row.kind !== 'total' &&
    (id === `__group${row.level}` ||
      id === '__group' ||
      (kit.getDisplayMode() === 'fullWidthRow' &&
        id === kit.getColumns()[0]?.id));
  const label = (row: GroupDisplayRow<Sale>) =>
    row.kind === 'group'
      ? `${row.label} (${row.count})`
      : row.kind === 'footer'
        ? `Total ${row.label}`
        : '';

  let columnKey = '';
  const columns = (): ColumnDef<GroupDisplayRow<Sale>>[] =>
    kit.getColumns().map((column) => ({
      id: column.id,
      header: column.header,
      width: column.width,
      sortable: true,
      valueGetter: (row) => kit.cellText(row, column.id),
    }));
  const build = (): GridApi<GroupDisplayRow<Sale>> => {
    columnKey = JSON.stringify(kit.getColumns());
    const grid = createGrid<GroupDisplayRow<Sale>>({
      batching: 'sync',
      rows: kit.getDisplayRows(),
      columns: columns(),
      getRowId: (row) => row.id,
      // The kit sorts inside groups; the grid only keeps the header state.
      manualSorting: true,
    });
    grid.subscribe(
      (s) => s.query.sort,
      () => kit.setSort(grid.getSortModel()),
    );
    return grid;
  };

  const demo = mountGridDemo<GroupDisplayRow<Sale>>(target, {
    label: 'Sales',
    grid: build(),
    selection: 'none',
    editable: false,
    hideStatus: true,
    ...options.view,
    ...(options.columnMenu && {
      decorateHeader(cell: HTMLElement, columnId: string) {
        const items = kit.columnMenuItems(columnId);
        if (columnId.startsWith('__') || !items.length) return;
        const button = doc.createElement('button');
        button.type = 'button';
        button.className = 'wgd-toggle';
        button.textContent = '⋮';
        button.setAttribute('aria-label', `${columnId} menu`);
        button.addEventListener('click', (event) => {
          event.stopPropagation();
          openPopupMenu(button, kit.columnMenuItems(columnId), {
            label: `${columnId} column`,
          });
        });
        cell.append(button);
      },
    }),
    rowClass: (row) =>
      row.kind === 'leaf' ? undefined : `wgd-group wgd-${row.kind}`,
    ...(!options.view?.cellSpan && {
      cellSpan: (rowIndex, colIndex) => {
        const row = kit.getDisplayRows()[rowIndex];
        const full =
          kit.getDisplayMode() === 'fullWidthRow' && row?.kind === 'group';
        if (!full) return { colSpan: 1, rowSpan: 1 };
        return colIndex === 0
          ? { colSpan: kit.getColumns().length, rowSpan: 1 }
          : { colSpan: 1, rowSpan: 1, anchor: { row: rowIndex, col: 0 } };
      },
    }),
    renderCell(host, row, columnId) {
      if (options.renderGroup?.(host, row, columnId, kit)) return true;
      const isGroupCell = groupColumn(columnId, row);
      const box =
        options.checkboxes &&
        (isGroupCell
          ? row.kind === 'group'
          : row.kind === 'leaf' && columnId === kit.getColumns()[0]?.id);
      if (box) {
        const input = doc.createElement('input');
        input.type = 'checkbox';
        input.tabIndex = -1;
        if (row.kind === 'group') {
          const state = kit.getGroupSelection(row.path);
          input.checked = state === 'all';
          input.indeterminate = state === 'some';
          input.setAttribute('aria-label', `Select ${row.label}`);
          input.addEventListener('click', (event) => {
            event.stopPropagation();
            kit.toggleGroupSelection(row.path);
          });
        } else {
          input.checked = kit.isSelected(row.id);
          input.setAttribute('aria-label', `Select row ${row.id}`);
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
        toggle.className = 'wgd-toggle';
        toggle.textContent = row.expanded ? '▾' : '▸';
        toggle.setAttribute(
          'aria-label',
          `${row.expanded ? 'Collapse' : 'Expand'} ${row.label}`,
        );
        toggle.addEventListener('click', (event) => {
          event.stopPropagation();
          kit.toggle(row.path);
        });
        wrap.append(toggle, ' ');
      }
      wrap.append(label(row));
      host.append(wrap);
      return true;
    },
  });

  // Enter or the arrow keys open and close the group of the focused row.
  demo.view.gridElement.addEventListener(
    'keydown',
    (event) => {
      const active = demo.view.getActiveCell();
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
    },
    true,
  );

  kit.on('changed', () => {
    if (JSON.stringify(kit.getColumns()) !== columnKey) {
      const sort = demo.grid.getSortModel();
      const next = build();
      next.setSort(
        sort.filter((s) => kit.getColumns().some((c) => c.id === s.columnId)),
      );
      demo.setGrid(next);
    } else demo.grid.setRows(kit.getDisplayRows());
  });
  return { kit, demo, rows };
}
