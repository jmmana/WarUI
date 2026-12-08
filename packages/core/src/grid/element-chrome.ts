/**
 * Menus, toolbar and status bar of `<war-grid>`. Everything works through the
 * element's public properties, so an application can do the same by hand.
 */
import type { ColumnDef } from './create-grid.js';
import type { WarGridElement } from './element.js';
import type { WarGridValidationIssue } from './element-validation.js';
import {
  openPopupMenu,
  type PopupMenu,
  type PopupMenuItem,
} from './popup-menu.js';

type Row = Record<string, unknown>;

export interface WarGridToolbarOptions {
  /** A search box bound to `quickFilter`. */
  readonly search?: boolean;
  /** A compact, standard, comfortable selector. */
  readonly density?: boolean;
  /** A menu that shows and hides columns. */
  readonly columns?: boolean;
  /** Your own buttons, after the built-in controls. */
  readonly items?: readonly {
    readonly id: string;
    readonly label: string;
    readonly run: (element: HTMLElement) => void;
  }[];
}

export interface WarGridStatusBarOptions {
  /** Defaults to rows, selected and aggregates. */
  readonly panels?: readonly ('rows' | 'selected' | 'aggregates')[];
  /** Your own panels; the text is read again on every change. */
  readonly custom?: readonly {
    readonly id: string;
    readonly text: (element: HTMLElement) => string;
  }[];
  readonly texts?: Partial<typeof statusTexts>;
}

/** Items of a header menu; `defaults` are sort, hide and show all columns. */
export type WarGridHeaderMenu =
  | boolean
  | ((
      columnId: string,
      defaults: readonly PopupMenuItem[],
    ) => readonly PopupMenuItem[]);

/** Items of the cell context menu (right click, Shift+F10 or the menu key). */
export type WarGridContextMenu = (
  cell: {
    readonly rowId: string;
    readonly columnId: string;
    readonly value: unknown;
    readonly row: unknown;
  },
  defaults: readonly PopupMenuItem[],
) => readonly PopupMenuItem[];

export interface WarGridChromeOptions {
  readonly toolbar: WarGridToolbarOptions | undefined;
  readonly statusBar: boolean | WarGridStatusBarOptions | undefined;
  readonly headerMenu: WarGridHeaderMenu | undefined;
  readonly contextMenu: WarGridContextMenu | undefined;
}

export const statusTexts = {
  rows: (shown: number, total: number) =>
    shown === total ? `Rows: ${total}` : `Rows: ${shown} of ${total}`,
  selected: (count: number) => `Selected: ${count}`,
  aggregates: (header: string, sum: number, avg: number) =>
    `${header}: sum ${sum.toLocaleString()}, average ${avg.toLocaleString(undefined, { maximumFractionDigits: 2 })}`,
};

const columnsOf = (element: WarGridElement<Row>) =>
  element.columns ?? element.api?.getColumns() ?? [];

/** Hides or shows a column and keeps the sort order. */
function setHidden(
  element: WarGridElement<Row>,
  hidden: (column: ColumnDef<Row>) => boolean,
): void {
  const sort = element.api?.getSortModel() ?? [];
  element.columns = columnsOf(element).map((column) => ({
    ...column,
    hidden: hidden(column),
  }));
  element.api?.setSort(sort);
}

/** Adds the toolbar, status bar and menus to a mounted element. Returns the cleanup. */
export function mountChrome(
  element: WarGridElement<Row>,
  options: WarGridChromeOptions,
): () => void {
  const view = element.view;
  const grid = element.api;
  if (!view || !grid) return () => undefined;
  const doc = element.ownerDocument;
  const releases: (() => void)[] = [];
  let menu: PopupMenu | undefined;
  releases.push(() => menu?.close());

  const open = (
    anchor: HTMLElement,
    items: readonly PopupMenuItem[],
    label: string,
    position?: { x: number; y: number },
  ) => {
    menu?.close();
    if (items.length)
      menu = openPopupMenu(anchor, items, {
        label,
        ...(position && { position }),
      });
  };
  const visible = () =>
    (element.api?.getColumns() ?? []).filter((column) => !column.hidden);
  const headerOf = (column: ColumnDef<Row>) => column.header ?? column.id;

  const columnItems = (): PopupMenuItem[] =>
    columnsOf(element).map((column) => ({
      id: column.id,
      label: headerOf(column),
      checked: !column.hidden,
      disabled: !column.hidden && visible().length === 1,
      run: () =>
        setHidden(element, (item) =>
          item.id === column.id ? !item.hidden : !!item.hidden,
        ),
    }));

  const bar = options.toolbar;
  if (bar) {
    const host = doc.createElement('div');
    host.className = 'wg-toolbar';
    host.setAttribute('role', 'group');
    host.setAttribute('aria-label', 'Grid tools');
    const button = (label: string, run: (self: HTMLElement) => void) => {
      const item = doc.createElement('button');
      item.type = 'button';
      item.className = 'wg-btn';
      item.textContent = label;
      item.addEventListener('click', () => run(item));
      host.append(item);
      return item;
    };
    if (bar.search) {
      const box = doc.createElement('input');
      box.type = 'search';
      box.placeholder = 'Search';
      box.setAttribute('aria-label', 'Search all columns');
      box.value = element.quickFilter;
      box.addEventListener('input', () => (element.quickFilter = box.value));
      host.append(box);
    }
    if (bar.density) {
      const list = doc.createElement('select');
      list.setAttribute('aria-label', 'Density');
      for (const value of ['compact', 'standard', 'comfortable']) {
        const option = list.appendChild(doc.createElement('option'));
        option.value = value;
        option.textContent = value;
      }
      list.value = element.getAttribute('data-war-density') ?? 'standard';
      list.addEventListener('change', () => {
        element.setAttribute('data-war-density', list.value);
        element.refresh();
      });
      host.append(list);
    }
    if (bar.columns)
      button('Columns', (self) => open(self, columnItems(), 'Columns'));
    for (const item of bar.items ?? [])
      button(item.label, () => item.run(element)).dataset['item'] = item.id;
    view.element.prepend(host);
    releases.push(() => host.remove());
  }

  if (options.statusBar) {
    const config = options.statusBar === true ? {} : options.statusBar;
    const panels = config.panels ?? ['rows', 'selected', 'aggregates'];
    const texts = { ...statusTexts, ...config.texts };
    const host = doc.createElement('div');
    host.className = 'wg-status';
    host.setAttribute('role', 'status');
    const draw = () => {
      const api = element.api;
      if (!api || api.isDisposed()) return;
      const parts: string[] = [];
      const shown = api.getVisibleRows();
      if (panels.includes('rows'))
        parts.push(texts.rows(shown.length, api.getRowCount()));
      const selected = api.getState().selection.rowIds;
      if (panels.includes('selected') && element.selectionMode !== 'none')
        parts.push(texts.selected(selected.length));
      if (panels.includes('aggregates') && selected.length > 1) {
        const rows = selected.flatMap((id) => {
          const data = api.getRowNode(id)?.data;
          return data ? [data] : [];
        });
        for (const column of visible()) {
          if (column.id === 'id') continue;
          const values = rows.map((row) => api.getCellValue(row, column.id));
          if (!values.every((value) => typeof value === 'number')) continue;
          const sum = values.reduce((a, b) => a + b, 0);
          parts.push(
            texts.aggregates(headerOf(column), sum, sum / values.length),
          );
        }
      }
      for (const panel of config.custom ?? []) parts.push(panel.text(element));
      host.replaceChildren(
        ...parts.map((part) => {
          const item = doc.createElement('span');
          item.textContent = part;
          return item;
        }),
      );
    };
    view.element.append(host);
    draw();
    const off = grid.subscribe((state) => state.version, draw);
    const later = () => queueMicrotask(draw);
    element.addEventListener('war-selection-change', later);
    element.addEventListener('war-filter-change', later);
    releases.push(() => {
      off();
      element.removeEventListener('war-selection-change', later);
      element.removeEventListener('war-filter-change', later);
      host.remove();
    });
  }

  const headerItems = (columnId: string): readonly PopupMenuItem[] => {
    const api = element.api!;
    const sortable = api.isSortable(columnId);
    const sorted = api
      .getSortModel()
      .some((item) => item.columnId === columnId);
    const defaults: PopupMenuItem[] = [
      {
        id: 'sort-asc',
        label: 'Sort ascending',
        disabled: !sortable,
        run: () => api.setSort([{ columnId, direction: 'asc' }]),
      },
      {
        id: 'sort-desc',
        label: 'Sort descending',
        disabled: !sortable,
        run: () => api.setSort([{ columnId, direction: 'desc' }]),
      },
      {
        id: 'sort-clear',
        label: 'Clear sort',
        disabled: !sorted,
        run: () =>
          api.setSort(
            api.getSortModel().filter((item) => item.columnId !== columnId),
          ),
      },
      {
        id: 'hide',
        label: 'Hide column',
        disabled: visible().length === 1,
        run: () =>
          setHidden(element, (item) => item.id === columnId || !!item.hidden),
      },
      {
        id: 'show-all',
        label: 'Show all columns',
        disabled: columnsOf(element).every((column) => !column.hidden),
        run: () => setHidden(element, () => false),
      },
    ];
    return typeof options.headerMenu === 'function'
      ? options.headerMenu(columnId, defaults)
      : defaults;
  };

  const cellItems = (cell: HTMLElement): readonly PopupMenuItem[] => {
    const column = visible()[Number(cell.dataset['col'])];
    const rowId = cell.closest<HTMLElement>('[data-row-id]')?.dataset['rowId'];
    const row = rowId ? element.api?.getRowNode(rowId)?.data : undefined;
    if (!column || !rowId || !row || !options.contextMenu) return [];
    const value = element.api!.getCellValue(row, column.id);
    const defaults: PopupMenuItem[] = [
      {
        id: 'copy',
        label: 'Copy',
        run: () =>
          void doc.defaultView?.navigator.clipboard?.writeText(
            cell.textContent ?? '',
          ),
      },
    ];
    return options.contextMenu(
      { rowId, columnId: column.id, value, row },
      defaults,
    );
  };

  /** Opens the menu of a header or cell; true when there was one. */
  const openFor = (
    target: EventTarget | null,
    position?: { x: number; y: number },
  ): boolean => {
    if (!(target instanceof Element)) return false;
    const header = target.closest<HTMLElement>('[role="columnheader"]');
    if (header && options.headerMenu) {
      const column = visible()[Number(header.dataset['col'])];
      if (!column) return false;
      const items = headerItems(column.id);
      open(header, items, `${headerOf(column)} column menu`, position);
      return items.length > 0;
    }
    const cell = target.closest<HTMLElement>('[role="gridcell"]');
    if (!cell) return false;
    const items = cellItems(cell);
    open(cell, items, 'Cell menu', position);
    return items.length > 0;
  };
  if (options.headerMenu || options.contextMenu) {
    const onContext = (event: MouseEvent) => {
      if (openFor(event.target, { x: event.clientX, y: event.clientY }))
        event.preventDefault();
    };
    const onKey = (event: KeyboardEvent) => {
      const asked =
        event.key === 'ContextMenu' || (event.key === 'F10' && event.shiftKey);
      if (asked && openFor(event.target)) {
        event.preventDefault();
        event.stopPropagation();
      }
    };
    view.gridElement.addEventListener('contextmenu', onContext);
    view.gridElement.addEventListener('keydown', onKey, true);
    releases.push(() => {
      view.gridElement.removeEventListener('contextmenu', onContext);
      view.gridElement.removeEventListener('keydown', onKey, true);
    });
  }

  return () => {
    for (const release of releases) release();
  };
}

/** The list of validation issues under the grid; choosing one focuses its cell. */
export function mountIssueSummary(element: WarGridElement<Row>): {
  draw(issues: readonly WarGridValidationIssue[]): void;
  destroy(): void;
} {
  const doc = element.ownerDocument;
  const host = doc.createElement('section');
  host.className = 'wg-issues';
  host.setAttribute('aria-label', 'Validation summary');
  element.view?.element.append(host);
  return {
    draw(issues) {
      const title = doc.createElement('p');
      title.setAttribute('role', 'status');
      const errors = issues.filter((issue) => issue.severity === 'error');
      title.textContent = issues.length
        ? `${errors.length} errors, ${issues.length - errors.length} warnings`
        : 'No validation errors';
      const list = doc.createElement('ul');
      const ordered = [...errors, ...issues.filter((i) => !errors.includes(i))];
      for (const issue of ordered.slice(0, 100)) {
        const button = doc.createElement('button');
        button.type = 'button';
        button.className = 'wg-btn';
        const header = element.api
          ?.getColumns()
          .find((column) => column.id === issue.columnId)?.header;
        button.textContent = `Row ${issue.rowId}${issue.columnId ? `, ${header ?? issue.columnId}` : ''}: ${issue.message}`;
        button.addEventListener('click', () =>
          element.focusRow(issue.rowId, issue.columnId),
        );
        list.appendChild(doc.createElement('li')).append(button);
      }
      host.replaceChildren(title, list);
    },
    destroy: () => host.remove(),
  };
}
