/**
 * Menus, toolbar and status bar of `<war-grid>`. Everything works through the
 * element's public properties, so an application can do the same by hand.
 */
import type { ColumnDef } from './create-grid.js';
import type { WarGridElement } from './element.js';
import type { WarGridTexts } from './element-texts.js';
import type { WarGridValidationIssue } from './element-validation.js';
import type { WarGridExportOptions, Workspace } from './element-workspace.js';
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
  /** A menu that exports the rows: `true`, or the formats and options. */
  readonly export?: boolean | WarGridExportOptions;
  /**
   * Your own buttons, after the built-in controls. One that names a `command`
   * takes its label, shortcut and enabled state.
   */
  readonly items?: readonly {
    readonly id: string;
    readonly label?: string;
    readonly run?: (element: HTMLElement) => void;
    readonly command?: string;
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
  readonly texts?: Partial<WarGridStatusTexts>;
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
  readonly texts: WarGridTexts;
  readonly toolbar: WarGridToolbarOptions | undefined;
  readonly statusBar: boolean | WarGridStatusBarOptions | undefined;
  readonly headerMenu: WarGridHeaderMenu | undefined;
  readonly contextMenu: WarGridContextMenu | undefined;
  /** Commands, menu options and exporting of the element. */
  readonly workspace: Workspace;
}

/** Texts of the status bar, as `statusBar.texts` overrides them. */
export interface WarGridStatusTexts {
  readonly rows: WarGridTexts['statusRows'];
  readonly selected: WarGridTexts['statusSelected'];
  readonly aggregates: WarGridTexts['statusAggregates'];
}

const columnsOf = (element: WarGridElement<Row>) =>
  element.api?.getColumns() ?? element.columns ?? [];

/** Hides or shows columns in place: sort, widths, filters and scroll stay. */
function setHidden(
  element: WarGridElement<Row>,
  hidden: (column: ColumnDef<Row>) => boolean,
): void {
  element.api?.setColumnsHidden(
    Object.fromEntries(
      columnsOf(element).map((column) => [column.id, hidden(column)]),
    ),
  );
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
  const words = options.texts;
  const releases: (() => void)[] = [];
  let menu: PopupMenu | undefined;
  releases.push(() => menu?.close());

  const space = options.workspace;
  const open = (
    anchor: HTMLElement,
    items: readonly PopupMenuItem[],
    label: string,
    position?: { x: number; y: number },
    touch = false,
  ) => {
    menu?.close();
    if (items.length)
      menu = openPopupMenu(anchor, space.resolveItems(items), {
        label,
        ...(position && { position }),
        ...space.menuOptions(touch),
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
    host.setAttribute('aria-label', words.toolbarLabel);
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
      box.placeholder = words.search;
      box.setAttribute('aria-label', words.searchAll);
      box.value = element.quickFilter;
      box.addEventListener('input', () => (element.quickFilter = box.value));
      host.append(box);
    }
    if (bar.density) {
      const list = doc.createElement('select');
      list.setAttribute('aria-label', words.density);
      for (const [value, text] of [
        ['compact', words.densityCompact],
        ['standard', words.densityStandard],
        ['comfortable', words.densityComfortable],
      ] as const) {
        const option = list.appendChild(doc.createElement('option'));
        option.value = value;
        option.textContent = text;
      }
      list.value = element.getAttribute('data-war-density') ?? 'standard';
      list.addEventListener('change', () => {
        element.setAttribute('data-war-density', list.value);
        element.refresh();
        space.changed();
      });
      host.append(list);
    }
    if (bar.columns)
      button(words.columns, (self) => open(self, columnItems(), words.columns));
    if (bar.export) {
      const show = (self: HTMLElement): void =>
        open(
          self,
          space.exportItems(() => show(self)),
          words.exportLabel,
        );
      button(words.exportLabel, show).setAttribute('aria-haspopup', 'menu');
    }
    for (const item of bar.items ?? []) {
      const command = space
        .getCommands()
        .find((entry) => entry.id === item.command);
      const node = button(item.label ?? command?.label ?? item.id, () => {
        if (item.run) item.run(element);
        else if (item.command) element.executeCommand(item.command);
      });
      node.dataset['item'] = item.id;
      if (command) {
        if (command.shortcut)
          node.setAttribute('aria-keyshortcuts', command.shortcut);
        const state = () =>
          (node.disabled = !(command.isEnabled?.(element) ?? true));
        state();
        // The same enabled state as in menus and the palette.
        const off = grid.subscribe((snapshot) => snapshot.version, state);
        element.addEventListener('war-selection-change', state);
        element.addEventListener('war-command-execute', state);
        releases.push(() => {
          off();
          element.removeEventListener('war-selection-change', state);
          element.removeEventListener('war-command-execute', state);
        });
      }
    }
    view.element.prepend(host);
    releases.push(() => host.remove());
  }

  if (options.statusBar) {
    const config = options.statusBar === true ? {} : options.statusBar;
    const panels = config.panels ?? ['rows', 'selected', 'aggregates'];
    const texts: WarGridStatusTexts = {
      rows: words.statusRows,
      selected: words.statusSelected,
      aggregates: words.statusAggregates,
      ...config.texts,
    };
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
        label: words.sortAscending,
        disabled: !sortable,
        run: () => api.setSort([{ columnId, direction: 'asc' }]),
      },
      {
        id: 'sort-desc',
        label: words.sortDescending,
        disabled: !sortable,
        run: () => api.setSort([{ columnId, direction: 'desc' }]),
      },
      {
        id: 'sort-clear',
        label: words.sortClear,
        disabled: !sorted,
        run: () =>
          api.setSort(
            api.getSortModel().filter((item) => item.columnId !== columnId),
          ),
      },
      {
        id: 'hide',
        label: words.hideColumn,
        disabled: visible().length === 1,
        run: () =>
          setHidden(element, (item) => item.id === columnId || !!item.hidden),
      },
      {
        id: 'show-all',
        label: words.showAllColumns,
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
        label: words.copy,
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
    position: { x: number; y: number } | undefined,
    source: 'mouse' | 'keyboard' | 'touch',
  ): boolean => {
    if (!(target instanceof Element)) return false;
    const touch = source === 'touch';
    const report = (detail: object) =>
      element.dispatchEvent(
        new CustomEvent('war-menu-open', {
          detail: { source, ...detail },
          bubbles: true,
          composed: true,
        }),
      );
    const header = target.closest<HTMLElement>('[role="columnheader"]');
    if (header && options.headerMenu) {
      const column = visible()[Number(header.dataset['col'])];
      if (!column) return false;
      const items = headerItems(column.id);
      open(header, items, words.columnMenu(headerOf(column)), position, touch);
      if (items.length) report({ kind: 'header', columnId: column.id });
      return items.length > 0;
    }
    const cell = target.closest<HTMLElement>('[role="gridcell"]');
    if (!cell) return false;
    const items = cellItems(cell);
    open(cell, items, words.cellMenu, position, touch);
    if (items.length)
      report({
        kind: 'cell',
        columnId: visible()[Number(cell.dataset['col'])]?.id,
        rowId: cell.closest<HTMLElement>('[data-row-id]')?.dataset['rowId'],
      });
    return items.length > 0;
  };
  if (options.headerMenu || options.contextMenu) {
    const onContext = (event: MouseEvent) => {
      // A long press already opened the menu.
      if (pressed) {
        pressed = false;
        event.preventDefault();
        return;
      }
      if (
        openFor(event.target, { x: event.clientX, y: event.clientY }, 'mouse')
      )
        event.preventDefault();
    };
    // Touch: a still finger for `longPressMs` opens the menu.
    let pressed = false;
    let press: ReturnType<typeof setTimeout> | undefined;
    let origin = { x: 0, y: 0 };
    const cancel = () => {
      clearTimeout(press);
      press = undefined;
    };
    const onDown = (event: PointerEvent) => {
      cancel();
      pressed = false;
      if (event.pointerType !== 'touch') return;
      origin = { x: event.clientX, y: event.clientY };
      const target = event.target;
      press = setTimeout(() => {
        press = undefined;
        if (!openFor(target, origin, 'touch')) return;
        pressed = true;
        doc.defaultView?.navigator.vibrate?.(10);
      }, element.menuOptions?.touch?.longPressMs ?? 500);
    };
    const onMove = (event: PointerEvent) => {
      if (
        press &&
        Math.hypot(event.clientX - origin.x, event.clientY - origin.y) > 10
      )
        cancel();
    };
    const onKey = (event: KeyboardEvent) => {
      const asked =
        event.key === 'ContextMenu' || (event.key === 'F10' && event.shiftKey);
      if (asked && openFor(event.target, undefined, 'keyboard')) {
        event.preventDefault();
        event.stopPropagation();
      }
    };
    const area = view.gridElement;
    area.addEventListener('contextmenu', onContext);
    area.addEventListener('keydown', onKey, true);
    area.addEventListener('pointerdown', onDown);
    area.addEventListener('pointermove', onMove);
    area.addEventListener('pointerup', cancel);
    area.addEventListener('pointercancel', cancel);
    area.addEventListener('scroll', cancel, true);
    releases.push(() => {
      cancel();
      area.removeEventListener('contextmenu', onContext);
      area.removeEventListener('keydown', onKey, true);
      area.removeEventListener('pointerdown', onDown);
      area.removeEventListener('pointermove', onMove);
      area.removeEventListener('pointerup', cancel);
      area.removeEventListener('pointercancel', cancel);
      area.removeEventListener('scroll', cancel, true);
    });
  }

  return () => {
    for (const release of releases) release();
  };
}

/** The list of validation issues under the grid; choosing one focuses its cell. */
export function mountIssueSummary(
  element: WarGridElement<Row>,
  words: WarGridTexts,
): {
  draw(issues: readonly WarGridValidationIssue[]): void;
  destroy(): void;
} {
  const doc = element.ownerDocument;
  const host = doc.createElement('section');
  host.className = 'wg-issues';
  host.setAttribute('aria-label', words.validationSummary);
  element.view?.element.append(host);
  return {
    draw(issues) {
      const title = doc.createElement('p');
      title.setAttribute('role', 'status');
      const errors = issues.filter((issue) => issue.severity === 'error');
      title.textContent = issues.length
        ? words.validationCounts(errors.length, issues.length - errors.length)
        : words.validationNone;
      const list = doc.createElement('ul');
      const ordered = [...errors, ...issues.filter((i) => !errors.includes(i))];
      for (const issue of ordered.slice(0, 100)) {
        const button = doc.createElement('button');
        button.type = 'button';
        button.className = 'wg-btn';
        const header = element.api
          ?.getColumns()
          .find((column) => column.id === issue.columnId)?.header;
        button.textContent = words.validationIssue(
          issue.rowId,
          issue.columnId && (header ?? issue.columnId),
          issue.message,
        );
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
