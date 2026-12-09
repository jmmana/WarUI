import {
  createCellEditing,
  type CellEditingOptions,
  type CellEditing,
  type CellValueChanged,
} from '../cell-editing.js';
import type { CellSpan } from '../column-spans.js';
import type { ColumnDef, GridApi } from '../create-grid.js';
import { formatCellText } from '../local-data.js';
import { defaultGridPagerTexts, type GridPagerTexts } from '../pager-view.js';
import { ensureGridViewStyles } from './grid-view-styles.js';

export type GridViewSelectionMode = 'none' | 'single' | 'multiple';

/** A committed edit, with the row it belongs to and the column header. */
export interface GridViewEdit<TRow extends object> extends CellValueChanged {
  readonly row: TRow | undefined;
  readonly header: string;
}

/** A footer hint: plain text mixed with key names, which are drawn as `<kbd>`. */
export type GridViewHint = readonly (string | { readonly key: string })[];

/** Every text the renderer shows or announces. Override any of them to translate the grid. */
export interface GridViewTexts {
  readonly empty: string;
  readonly disposed: string;
  readonly renderError: string;
  readonly noRows: string;
  /** Footer text, for example "Rows 1–12 of 500". */
  readonly range: (first: number, last: number, total: number) => string;
  readonly pinnedTop: string;
  readonly pinnedBottom: string;
  /** Tooltip of an editable column header. */
  readonly editableHeader: (header: string) => string;
  /** Accessible name of the inline editor. */
  readonly editorLabel: (header: string, rowId: string) => string;
  readonly hintEdit: GridViewHint;
  readonly hintSelect: GridViewHint;
  readonly hintMove: GridViewHint;
  readonly hintSort: GridViewHint;
  /** Accessible name of a column's filter box in `<war-grid filterable>`. */
  readonly filterLabel: (header: string) => string;
  /** Accessible name of the pager of `<war-grid page-size>`. */
  readonly pagerLabel: string;
  /** Pager button names: First, Previous, Next, Last. */
  readonly pagerFirst: string;
  readonly pagerPrevious: string;
  readonly pagerNext: string;
  readonly pagerLast: string;
  /** Accessible name of a pager button, for example "First page". */
  readonly pagerButton: GridPagerTexts['button'];
  /** Text announced after each page change. */
  readonly pagerStatus: GridPagerTexts['status'];
}

export const defaultGridViewTexts: GridViewTexts = {
  empty: 'No rows to show',
  disposed: 'This grid instance was disposed.',
  renderError: 'The grid could not render.',
  noRows: 'No rows',
  range: (first, last, total) => `Rows ${first}–${last} of ${total}`,
  pinnedTop: 'Pinned top rows',
  pinnedBottom: 'Pinned bottom rows',
  editableHeader: (header) => `${header} (editable)`,
  editorLabel: (header, rowId) => `${header}, row ${rowId}`,
  hintEdit: [
    { key: 'Double-click' },
    ', ',
    { key: 'Enter' },
    ' or ',
    { key: 'F2' },
    ' edits',
  ],
  hintSelect: [{ key: 'Space' }, ' selects'],
  hintMove: [{ key: 'Arrows' }, ' move'],
  hintSort: ['click a header to sort'],
  filterLabel: (header) => `Filter ${header}`,
  pagerLabel: 'Pagination',
  pagerFirst: defaultGridPagerTexts.first,
  pagerPrevious: defaultGridPagerTexts.previous,
  pagerNext: defaultGridPagerTexts.next,
  pagerLast: defaultGridPagerTexts.last,
  pagerButton: defaultGridPagerTexts.button,
  pagerStatus: defaultGridPagerTexts.status,
};

/** Editor of a column. Dates are `YYYY-MM-DD` text. */
export interface GridViewEditor {
  readonly type:
    'text' | 'number' | 'date' | 'select' | 'checkbox' | 'textarea';
  /** Choices of a `select`. */
  readonly options?: readonly (
    string | { readonly value: string; readonly label: string }
  )[];
}

/** One header band over a column. */
export interface GridViewHeaderGroup {
  /** Adjacent columns with the same key share the band. */
  readonly key: string;
  readonly label: string;
  /** With `toggle`, the band has an expand and collapse button. */
  readonly collapsed?: boolean;
  readonly toggle?: () => void;
}

export interface GridViewOptions<TRow extends object> {
  /** Accessible name of the element with role="grid". */
  readonly label: string;
  /** Translations or replacements for the built-in texts. */
  readonly texts?: Partial<GridViewTexts>;
  /** Footer with the visible row range and keyboard hints. Defaults to true; 'range' hides the hints. */
  readonly footer?: boolean | 'range';
  /** Nonce for the injected stylesheet, for a strict Content Security Policy. */
  readonly styleNonce?: string;
  /**
   * Draws only the columns in view, plus `overscan` (default 2) on each side,
   * the pinned ones and the active one. Header bands keep every header cell,
   * and `cellSpan` draws every column.
   */
  readonly columnVirtualization?: boolean | { readonly overscan?: number };
  /** Height of the scrolling area in CSS pixels. Defaults to 400. */
  readonly height?: number;
  /** Row selection on click and Space. Defaults to 'multiple'. */
  readonly selection?: GridViewSelectionMode;
  /** Input of a column's editor. Columns without one edit as text. */
  readonly editorFor?: (
    columnId: string,
    row?: TRow,
  ) => GridViewEditor | undefined;
  /** Extra class names of a header cell, read every time the header is drawn. */
  readonly headerClass?: (columnId: string) => string | undefined;
  /** True for a stand-in of a row that is still loading: it draws a skeleton. */
  readonly isPlaceholder?: (row: TRow) => boolean;
  /** Names shown over adjacent columns that share them, outermost first. */
  readonly headerGroup?: (
    columnId: string,
  ) => string | readonly GridViewHeaderGroup[] | undefined;
  /** Column ids that open an inline editor, or true for every column with a plain field. */
  readonly editable?: readonly string[] | boolean;
  /** Row id for a row. By default the grid's own ids are found from `row.id` or the source position. */
  readonly rowId?: (row: TRow, index: number) => string;
  /** Rows to show instead of `grid.getVisibleRows()`, for engines that keep their own row model. */
  readonly getRows?: (grid: GridApi<TRow>) => readonly TRow[];
  /** Extra class names for a cell, for example to highlight changed or invalid values. */
  readonly cellClass?: (
    row: TRow,
    columnId: string,
    value: unknown,
  ) => string | undefined;
  /** Overrides aria-selected, for features that keep selection outside the grid state. */
  readonly isRowSelected?: (rowId: string, row: TRow) => boolean;
  /** Replaces the default selection behaviour of a click or Space on a row. */
  readonly onRowActivate?: (
    rowId: string,
    row: TRow,
    event: MouseEvent | KeyboardEvent,
  ) => void;
  readonly onEdit?: (edit: GridViewEdit<TRow>) => void;
  /**
   * Decides whether a typed value is written: call `apply` to write it, now or
   * later; never call it to refuse the value.
   */
  /** Editors open on stored values, as formula text (see `createCellEditing`). */
  readonly editSource?: CellEditingOptions<TRow>['source'];
  readonly interceptEdit?: (
    change: CellValueChanged,
    apply: () => void,
  ) => void;
  /** Called when the active cell moves. rowIndex -1 is the header row; rowId is undefined there. */
  readonly onActiveCellChange?: (
    cell:
      | {
          readonly rowIndex: number;
          readonly colIndex: number;
          readonly rowId: string | undefined;
          readonly columnId: string;
        }
      | undefined,
  ) => void;
  /** Called when an edit is refused, for example a non-number in a number column. */
  readonly onEditRejected?: (info: {
    readonly rowId: string;
    readonly columnId: string;
    readonly text: string;
  }) => void;
  /** Per-row height in px. Rows without it use the density height. */
  readonly rowHeight?: (row: TRow, index: number) => number;
  /** Rows kept under the header while the body scrolls. */
  readonly pinnedTopRows?: () => readonly TRow[];
  /** Rows kept at the bottom of the grid, such as totals. */
  readonly pinnedBottomRows?: () => readonly TRow[];
  /** Draws a cell into `host`; return false to keep the default text. */
  readonly renderCell?: (
    host: HTMLElement,
    row: TRow,
    columnId: string,
    value: unknown,
  ) => boolean | void;
  /** Extra class names for a row. */
  readonly rowClass?: (row: TRow) => string | undefined;
  /** Pinned side per column id. */
  readonly pinned?: () => Readonly<Record<string, 'left' | 'right'>>;
  /** Extra controls under a header label. */
  readonly headerExtras?: (columnId: string, index: number) => Node | undefined;
  /** Last chance to change a header cell. */
  readonly decorateHeader?: (
    cell: HTMLElement,
    columnId: string,
    index: number,
  ) => void;
  /** Replaces the default cell editing engine. */
  readonly createEditing?: (
    grid: GridApi<TRow>,
    columnIds: string[],
  ) => CellEditing;
  /** Ready-made text for a pinned cell, for example a footer summary. */
  readonly pinnedText?: (row: TRow, columnId: string) => string | undefined;
  /** 'treegrid' for hierarchies. Defaults to 'grid'. */
  readonly gridRole?: 'grid' | 'treegrid';
  /** Extra row attributes such as aria-level; undefined removes one. */
  readonly rowAttributes?: (
    row: TRow,
  ) => Readonly<Record<string, string | number | undefined>>;
  /** Column and row spans, usually from `createCellSpans`. */
  readonly cellSpan?: (rowIndex: number, colIndex: number) => CellSpan;
  /** Text shown over the body when there are no rows. */
  readonly emptyText?: string;
  /** Element whose `dir`, `data-war-density` and `data-war-theme` changes redraw the grid. Defaults to `<html>`. */
  readonly observe?: Element;
  /** Called when an edit is refused because the view is busy (see setBusy). */
  readonly onEditBlocked?: () => void;
}

export interface GridView<TRow extends object> {
  /** The bordered frame: grid, overlay and footer. */
  readonly element: HTMLElement;
  /** The element with role="grid". */
  readonly gridElement: HTMLElement;
  getGrid(): GridApi<TRow> | undefined;
  /** Shows another grid instance (or none) in the same view. */
  setGrid(grid: GridApi<TRow> | undefined): void;
  /** Re-reads the grid and redraws. Committed state changes redraw on their own. */
  refresh(): void;
  /** Shows a message over the body, or hides it with undefined. */
  setMessage(text: string | undefined): void;
  /**
   * Marks the grid busy: aria-busy, the body inert, and the message over it.
   * 'replace' hides the rows, 'dim' keeps them visible at reduced opacity, 'off' clears it.
   */
  setBusy(mode: 'off' | 'replace' | 'dim', text?: string): void;
  /** Opens the editor of a cell programmatically. Returns false if it cannot be edited. */
  startEditing(rowId: string, columnId: string): boolean;
  /** Commits (or cancels) the open editor. Returns false if a commit was refused. */
  stopEditing(cancel?: boolean): boolean;
  /** The id of the row and column under the active cell, if any. */
  getActiveCell(): { rowId: string; columnId: string } | undefined;
  scrollToRow(index: number): void;
  /** Makes a cell of this row active and focuses it. */
  focusRow(rowId: string, columnId?: string): boolean;
  /** Moves keyboard focus to the active cell. */
  focus(): void;
  destroy(): void;
}

const OVERSCAN = 6;
const MIN_WIDTH = 48;
const svgNs = 'http://www.w3.org/2000/svg';

function icon(doc: Document, path: string, className?: string): SVGSVGElement {
  const svg = doc.createElementNS(svgNs, 'svg');
  svg.setAttribute('viewBox', '0 0 16 16');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('focusable', 'false');
  if (className) svg.setAttribute('class', className);
  const shape = doc.createElementNS(svgNs, 'path');
  shape.setAttribute('d', path);
  shape.setAttribute('fill', 'none');
  shape.setAttribute('stroke', 'currentColor');
  shape.setAttribute('stroke-width', '1.8');
  shape.setAttribute('stroke-linecap', 'round');
  shape.setAttribute('stroke-linejoin', 'round');
  svg.append(shape);
  return svg;
}

const ICON_UP = 'M8 13V3M4 7l4-4 4 4';
const ICON_DOWN = 'M8 3v10M4 9l4 4 4-4';
const ICON_BOTH = 'M5 6l3-3 3 3M5 10l3 3 3-3';
const ICON_PEN = 'M10.5 2.5l3 3L6 13H3v-3z';

const headerOf = <TRow extends object>(column: ColumnDef<TRow>) =>
  column.header ?? column.id;

function cellText<TRow extends object>(
  grid: GridApi<TRow>,
  row: TRow,
  column: ColumnDef<TRow>,
) {
  const value = grid.getCellValue(row, column.id);
  const text = column.valueFormatter
    ? column.valueFormatter(value, row)
    : formatCellText(value);
  return { value, text };
}

/**
 * Renders a headless WarGrid instance as a real, styled data grid: sticky
 * sortable header, zebra rows, virtualized vertical scroll, horizontal scroll,
 * resizable columns, row selection, inline editing and full keyboard support
 * (WAI-ARIA grid pattern with a single tab stop).
 */
export function mountGridView<TRow extends object>(
  container: HTMLElement,
  initial: GridApi<TRow> | undefined,
  options: GridViewOptions<TRow>,
): GridView<TRow> {
  const doc = container.ownerDocument;
  const win = doc.defaultView ?? window;
  ensureGridViewStyles(
    container,
    options.styleNonce === undefined ? {} : { nonce: options.styleNonce },
  );
  const texts: GridViewTexts = { ...defaultGridViewTexts, ...options.texts };
  const mode: GridViewSelectionMode = options.selection ?? 'multiple';

  const frame = doc.createElement('div');
  frame.className = 'wg-frame';
  const gridEl = doc.createElement('div');
  gridEl.className = 'wg-grid';
  gridEl.tabIndex = -1;
  gridEl.setAttribute('role', options.gridRole ?? 'grid');
  gridEl.setAttribute('aria-label', options.label);
  // A grid inside a live region must not announce every redraw.
  gridEl.setAttribute('aria-live', 'off');
  gridEl.setAttribute('aria-busy', 'false');
  if (mode === 'multiple') gridEl.setAttribute('aria-multiselectable', 'true');
  gridEl.style.setProperty('--wg-height', `${options.height ?? 400}px`);
  const head = doc.createElement('div');
  head.className = 'wg-head';
  head.setAttribute('role', 'row');
  head.setAttribute('aria-rowindex', '1');
  const body = doc.createElement('div');
  body.className = 'wg-body';
  body.setAttribute('role', 'rowgroup');
  // Firefox puts scrollable containers in the tab order; the cells own the tab stop.
  body.tabIndex = -1;
  const pinnedBand = (side: 'top' | 'bottom') => {
    const band = doc.createElement('div');
    band.className = `wg-pinned-rows wg-pinned-${side}`;
    band.setAttribute('role', 'rowgroup');
    band.setAttribute(
      'aria-label',
      side === 'top' ? texts.pinnedTop : texts.pinnedBottom,
    );
    return band;
  };
  const pinnedTop = options.pinnedTopRows && pinnedBand('top');
  const pinnedBottom = options.pinnedBottomRows && pinnedBand('bottom');
  gridEl.append(
    head,
    ...(pinnedTop ? [pinnedTop] : []),
    body,
    ...(pinnedBottom ? [pinnedBottom] : []),
  );
  const overlay = doc.createElement('div');
  overlay.className = 'wg-overlay';
  overlay.hidden = true;
  const foot = doc.createElement('div');
  foot.className = 'wg-foot';
  const range = doc.createElement('span');
  const hints = doc.createElement('span');
  const canEdit =
    options.editable === true ||
    (Array.isArray(options.editable) && options.editable.length > 0);
  [
    ...(canEdit ? [texts.hintEdit] : []),
    ...(mode === 'none' ? [] : [texts.hintSelect]),
    ...(canEdit ? [] : [texts.hintMove]),
    texts.hintSort,
  ].forEach((hint, index) => {
    if (index) hints.append(' · ');
    for (const part of hint) {
      if (typeof part === 'string') hints.append(part);
      else {
        const key = doc.createElement('kbd');
        key.textContent = part.key;
        hints.append(key);
      }
    }
  });
  if (options.footer === 'range') hints.hidden = true;
  if (options.footer === false) foot.hidden = true;
  foot.append(range, hints);
  frame.append(gridEl, overlay, foot);
  container.append(frame);

  let grid: GridApi<TRow> | undefined;
  let editing: CellEditing | undefined;
  let editingColumns: readonly ColumnDef<TRow>[] | undefined;
  let releases: (() => void)[] = [];
  let columns: ColumnDef<TRow>[] = [];
  let rows: readonly TRow[] = [];
  let ids: string[] = [];
  let idSource: readonly TRow[] | undefined;
  let idMap = new Map<TRow, string>();
  let rowH = 34;
  let headH = 40;
  let active = { row: 0, col: 0 };
  let activeRowId: string | undefined;
  let anchor: number | undefined;
  let editor:
    | {
        rowId: string;
        columnId: string;
        input: HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;
        invalid: boolean;
      }
    | undefined;
  let message: string | undefined;
  let error: string | undefined;
  let disposedGrid = false;
  let busyMode: 'off' | 'replace' | 'dim' = 'off';
  let scheduled = false;
  let frameRequest = 0;
  let destroyed = false;

  const rtl = () => win.getComputedStyle(gridEl).direction === 'rtl';

  const editableSet = (): Set<string> => {
    if (!options.editable) return new Set();
    if (options.editable === true)
      return new Set(
        columns
          .filter((c) => typeof c.field === 'string' && !c.field.includes('.'))
          .map((c) => c.id),
      );
    return new Set(options.editable);
  };

  const resolveId = (row: TRow, position: number): string => {
    if (!grid) return String(position);
    const source = grid.getState().rows;
    if (source !== idSource) {
      idSource = source;
      idMap = new Map();
      source.forEach((item, index) => {
        const own = options.rowId?.(item, index);
        if (own !== undefined) {
          idMap.set(item, own);
          return;
        }
        const candidate = (item as { id?: unknown }).id;
        if (candidate !== undefined && candidate !== null) {
          const text = formatCellText(candidate);
          if (grid?.getRowNode(text)?.data === item) {
            idMap.set(item, text);
            return;
          }
        }
        if (grid?.getRowNode(String(index))?.data === item)
          idMap.set(item, String(index));
      });
    }
    if (options.isPlaceholder?.(row)) return `wg-pending-${position}`;
    return idMap.get(row) ?? options.rowId?.(row, position) ?? String(position);
  };

  const widthOf = (column: ColumnDef<TRow>) =>
    Math.max(MIN_WIDTH, column.width ?? 140);
  const totalWidth = () =>
    columns.reduce((sum, column) => sum + widthOf(column), 0);

  const virtual =
    options.cellSpan === undefined && Boolean(options.columnVirtualization);
  const overscanColumns =
    typeof options.columnVirtualization === 'object'
      ? (options.columnVirtualization.overscan ?? 2)
      : 2;
  /** Indices of the columns to draw, in order. */
  let drawn: number[] = [];
  const columnWindow = (): number[] => {
    if (!virtual) return columns.map((_, index) => index);
    const from = Math.abs(gridEl.scrollLeft);
    // Not laid out yet: assume the width of the window.
    const to = from + (gridEl.clientWidth || win.innerWidth);
    let first = -1;
    let last = -1;
    let at = 0;
    columns.forEach((column, index) => {
      const end = at + widthOf(column);
      if (end > from && at < to) {
        if (first < 0) first = index;
        last = index;
      }
      at = end;
    });
    if (first < 0) first = last = columns.length - 1;
    const keep = new Set<number>();
    const lead = Math.max(0, first - overscanColumns);
    const tail = Math.min(columns.length - 1, last + overscanColumns);
    for (let index = lead; index <= tail; index++) keep.add(index);
    const map = options.pinned?.();
    columns.forEach((column, index) => {
      if (map?.[column.id]) keep.add(index);
    });
    keep.add(active.col);
    // A focused header control must survive the scroll.
    const focused = doc.activeElement?.closest<HTMLElement>('[data-col]');
    if (focused && head.contains(focused))
      keep.add(Number(focused.dataset.col));
    return [...keep]
      .filter((index) => index >= 0 && index < columns.length)
      .sort((a, b) => a - b);
  };

  /** Pushes a cell past the columns that are not drawn before it. */
  const offsetCell = (el: HTMLElement, list: readonly number[], at: number) => {
    let gap = 0;
    for (let i = at === 0 ? 0 : list[at - 1]! + 1; i < list[at]!; i++)
      gap += widthOf(columns[i]!);
    el.style.marginInlineStart = gap ? `${gap}px` : '';
  };

  const pinCell = (el: HTMLElement, index: number) => {
    const map = options.pinned?.();
    const side = map?.[columns[index]?.id ?? ''];
    el.classList.remove('pinned', 'pinned-left', 'pinned-right');
    el.style.removeProperty('inset-inline-start');
    el.style.removeProperty('inset-inline-end');
    if (!side) return;
    el.classList.add('pinned', `pinned-${side}`);
    let offset = 0;
    if (side === 'left') {
      for (let i = 0; i < index; i++)
        if (map?.[columns[i]?.id ?? ''] === 'left')
          offset += widthOf(columns[i] as ColumnDef<TRow>);
      el.style.insetInlineStart = `${offset}px`;
    } else {
      for (let i = index + 1; i < columns.length; i++)
        if (map?.[columns[i]?.id ?? ''] === 'right')
          offset += widthOf(columns[i] as ColumnDef<TRow>);
      el.style.insetInlineEnd = `${offset}px`;
    }
  };

  const measure = () => {
    const value = parseFloat(
      win.getComputedStyle(frame).getPropertyValue('--wg-row-h'),
    );
    rowH = Number.isFinite(value) && value > 0 ? value : 34;
    headH = head.getBoundingClientRect().height || rowH + 6;
  };

  const isSelected = (index: number): boolean => {
    const id = ids[index];
    const row = rows[index];
    if (id === undefined || row === undefined || !grid) return false;
    if (options.isRowSelected) return options.isRowSelected(id, row);
    return grid.getState().selection.rowIds.includes(id);
  };

  const showOverlay = () => {
    const text =
      error ??
      message ??
      (rows.length === 0 && grid
        ? (options.emptyText ?? texts.empty)
        : undefined);
    // Start below the header so sorting and filter controls stay clickable.
    overlay.style.insetBlockStart = `${head.getBoundingClientRect().height}px`;
    overlay.hidden = text === undefined;
    overlay.textContent = text ?? '';
    if (text !== undefined && (error !== undefined || message !== undefined))
      overlay.setAttribute('role', 'status');
    else overlay.removeAttribute('role');
  };

  const read = () => {
    error = undefined;
    if (!grid || disposedGrid) {
      columns = grid ? columns : [];
      rows = [];
      ids = [];
      return;
    }
    try {
      columns = grid.getColumns().filter((column) => !column.hidden);
      rows = options.getRows ? options.getRows(grid) : grid.getVisibleRows();
      ids = rows.map((row, index) => resolveId(row, index));
    } catch (problem) {
      rows = [];
      ids = [];
      error =
        problem instanceof Error
          ? `${problem.name}: ${problem.message}`
          : 'The grid could not render.';
    }
    if (grid && columns !== editingColumns && !disposedGrid) {
      editing?.dispose();
      editing = undefined;
      editingColumns = columns;
      const allowed = editableSet();
      const editable = columns.filter((column) => allowed.has(column.id));
      if (editable.length) {
        const current = grid;
        try {
          if (options.createEditing)
            editing = options.createEditing(
              current,
              editable.map((column) => column.id),
            );
          else
            editing = createCellEditing(current, {
              columns: editable.map((column) => ({
                id: column.id,
                editable: true,
              })),
              ...(options.editSource && { source: options.editSource }),
              ...(options.interceptEdit && {
                interceptCommit: options.interceptEdit,
              }),
              onCellValueChanged: (change) => {
                const node = current.getRowNode(change.rowId);
                const column = columns.find(
                  (item) => item.id === change.columnId,
                );
                options.onEdit?.({
                  ...change,
                  row: node?.data,
                  header: column ? headerOf(column) : change.columnId,
                });
              },
            });
        } catch {
          editing = undefined;
        }
      }
    }
    if (activeRowId !== undefined) {
      const index = ids.indexOf(activeRowId);
      if (index >= 0) active = { ...active, row: index };
    }
    active = {
      row: Math.min(active.row, Math.max(rows.length - 1, -1)),
      col: Math.min(Math.max(active.col, 0), Math.max(columns.length - 1, 0)),
    };
    if (rows.length === 0) active.row = -1;
  };

  const groupBand = (
    group: GridViewHeaderGroup,
    level: number,
    before: number,
  ) => {
    const band = doc.createElement('span');
    band.className = 'wg-hgroup';
    band.style.insetBlockStart = `${level * 24}px`;
    band.style.inlineSize = `calc(${before}px + 100%)`;
    const name = doc.createElement('span');
    name.textContent = group.label;
    name.setAttribute('aria-hidden', 'true');
    band.append(name);
    if (group.toggle) {
      const button = doc.createElement('button');
      button.type = 'button';
      button.className = 'wg-hgroup-toggle';
      button.tabIndex = -1;
      button.dataset.group = group.key;
      button.textContent = group.collapsed ? '+' : '\u2212';
      button.setAttribute('aria-expanded', String(!group.collapsed));
      button.setAttribute('aria-label', group.label);
      button.addEventListener('click', (event) => {
        event.stopPropagation();
        group.toggle!();
        [...head.querySelectorAll<HTMLElement>('[data-group]')]
          .find((item) => item.dataset.group === group.key)
          ?.focus({ preventScroll: true });
      });
      band.append(button);
    }
    return band;
  };

  const renderHead = () => {
    const allowed = editableSet();
    const sortModel =
      grid && !disposedGrid ? safe(() => grid?.getSortModel() ?? [], []) : [];
    head.style.inlineSize = `${totalWidth()}px`;
    const focusedBefore = doc.activeElement;
    const groups = columns.map((column): readonly GridViewHeaderGroup[] => {
      const found = options.headerGroup?.(column.id);
      return typeof found === 'string'
        ? [{ key: found, label: found }]
        : (found ?? []);
    });
    const levels = Math.max(0, ...groups.map((list) => list.length));
    const side = (index: number) => options.pinned?.()[columns[index]!.id];
    // Adjacent columns of one group share a band, unless pinning splits them.
    const joins = (left: number, right: number, level: number) =>
      left >= 0 &&
      right < columns.length &&
      groups[left]![level] !== undefined &&
      groups[left]![level]?.key === groups[right]![level]?.key &&
      side(left) === side(right);
    // Group bands are measured over neighbouring headers: keep them all.
    const shown = levels ? columns.map((_, index) => index) : drawn;
    head.replaceChildren(
      ...shown.map((index, position) => {
        const column = columns[index]!;
        const cell = doc.createElement('div');
        cell.className = 'wg-hcell';
        const ruled = options.headerClass?.(column.id);
        if (ruled) cell.classList.add(...ruled.split(/\s+/u).filter(Boolean));
        if (index === columns.length - 1) cell.style.flexGrow = '1';
        cell.setAttribute('role', 'columnheader');
        cell.setAttribute('aria-colindex', String(index + 1));
        cell.dataset.col = String(index);
        cell.style.inlineSize = `${widthOf(column)}px`;
        offsetCell(cell, shown, position);
        cell.tabIndex = active.row === -1 && active.col === index ? 0 : -1;
        const label = doc.createElement('span');
        label.className = 'wg-label';
        label.textContent = headerOf(column);
        cell.append(label);
        if (levels) {
          cell.classList.add('wg-grouped');
          cell.style.setProperty('--wg-levels', String(levels));
          const own = groups[index]!;
          if (own.length) {
            cell.setAttribute(
              'aria-description',
              own.map((group) => group.label).join(', '),
            );
            own.forEach((group, level) => {
              // Drawn from the last column of the run, which may stretch.
              if (joins(index, index + 1, level)) return;
              let before = 0;
              for (let at = index - 1; joins(at, at + 1, level); at--)
                before += widthOf(columns[at]!);
              cell.append(groupBand(group, level, before));
            });
            const inner = [...own].reverse().find((group) => group.toggle);
            if (inner)
              cell.addEventListener('keydown', (event) => {
                const open = event.key === 'ArrowRight';
                if (!event.altKey || (!open && event.key !== 'ArrowLeft'))
                  return;
                event.preventDefault();
                event.stopPropagation();
                if (inner.collapsed === open) inner.toggle!();
              });
          }
        }
        if (allowed.has(column.id) && editing) {
          const pen = icon(doc, ICON_PEN, 'wg-edit-mark');
          cell.title = texts.editableHeader(headerOf(column));
          cell.append(pen);
        }
        const sortable =
          grid && !disposedGrid
            ? safe(() => grid?.isSortable(column.id) ?? false, false)
            : false;
        if (sortable) {
          cell.classList.add('sortable');
          const aria = safe(
            () => grid?.getAriaSort(column.id) ?? 'none',
            'none',
          );
          cell.setAttribute('aria-sort', aria);
          const indicator = doc.createElement('span');
          indicator.className = 'wg-sort';
          indicator.setAttribute('aria-hidden', 'true');
          indicator.append(
            icon(
              doc,
              aria === 'ascending'
                ? ICON_UP
                : aria === 'descending'
                  ? ICON_DOWN
                  : ICON_BOTH,
            ),
          );
          const priority = sortModel.findIndex(
            (item) => item.columnId === column.id,
          );
          if (sortModel.length > 1 && priority >= 0)
            indicator.append(String(priority + 1));
          cell.append(indicator);
        }
        const handle = doc.createElement('span');
        handle.className = 'wg-resize';
        handle.setAttribute('aria-hidden', 'true');
        handle.dataset.resize = String(index);
        cell.append(handle);
        const extra = options.headerExtras?.(column.id, index);
        if (extra) {
          const wrap = doc.createElement('div');
          wrap.className = 'wg-extras';
          wrap.append(extra);
          cell.classList.add('has-extras');
          cell.append(wrap);
        }
        pinCell(cell, index);
        options.decorateHeader?.(cell, column.id, index);
        return cell;
      }),
    );
    if (
      focusedBefore instanceof HTMLElement &&
      focusedBefore !== doc.activeElement &&
      head.contains(focusedBefore)
    )
      focusedBefore.focus({ preventScroll: true });
  };

  const fillCell = (
    cell: HTMLElement,
    row: TRow,
    rowIndex: number,
    column: ColumnDef<TRow>,
    colIndex: number,
    allowed: Set<string>,
  ) => {
    const classes = ['wg-cell'];
    const isActive = rowIndex === active.row && colIndex === active.col;
    if (isActive) classes.push('active');
    cell.setAttribute('aria-colindex', String(colIndex + 1));
    cell.dataset.col = String(colIndex);
    cell.style.inlineSize = `${widthOf(column)}px`;
    cell.style.flexGrow = colIndex === columns.length - 1 ? '1' : '';
    cell.tabIndex = isActive ? 0 : -1;
    applySpan(cell, rowIndex, column, colIndex);
    const pending = options.isPlaceholder?.(row) ?? false;
    if (pending) cell.replaceChildren();
    if (!grid || disposedGrid || pending) {
      cell.className = classes.join(' ');
      pinCell(cell, colIndex);
      return;
    }
    const { value, text } = cellText(grid, row, column);
    if (typeof value === 'number' || typeof value === 'bigint')
      classes.push('num');
    const extra = options.cellClass?.(row, column.id, value);
    if (extra) classes.push(...extra.split(/\s+/).filter(Boolean));
    cell.className = classes.join(' ');
    pinCell(cell, colIndex);
    if (allowed.has(column.id) && editing)
      cell.setAttribute('aria-readonly', 'false');
    else cell.removeAttribute('aria-readonly');
    const id = ids[rowIndex];
    if (editor && editor.rowId === id && editor.columnId === column.id) {
      if (editor.input.parentElement !== cell)
        cell.replaceChildren(editor.input);
      if (editor.invalid) cell.setAttribute('aria-invalid', 'true');
      return;
    }
    cell.removeAttribute('aria-invalid');
    if (options.renderCell) {
      let host = cell.firstElementChild;
      if (
        !(host instanceof HTMLElement) ||
        host.dataset.custom !== '1' ||
        cell.childNodes.length !== 1
      ) {
        host = doc.createElement('span');
        host.className = 'wg-text';
        (host as HTMLElement).dataset.custom = '1';
        cell.replaceChildren(host);
      }
      // Keep a focused link: redrawing between mousedown and click would swap
      // the element under the pointer and the click would never arrive.
      const focused = doc.activeElement;
      if (focused && host.contains(focused) && focused.matches('a[href]'))
        return;
      host.replaceChildren();
      if (
        options.renderCell(host as HTMLElement, row, column.id, value) !== false
      )
        return;
      delete (host as HTMLElement).dataset.custom;
    }
    const span = cell.firstElementChild;
    if (span instanceof HTMLSpanElement && cell.childNodes.length === 1) {
      if (span.textContent !== text) span.textContent = text;
      return;
    }
    const next = doc.createElement('span');
    next.className = 'wg-text';
    next.dir = 'auto';
    next.textContent = text;
    cell.replaceChildren(next);
  };

  const applySpan = (
    cell: HTMLElement,
    rowIndex: number,
    column: ColumnDef<TRow>,
    colIndex: number,
  ) => {
    if (!options.cellSpan) return;
    const span = options.cellSpan(rowIndex, colIndex);
    const covered = span.anchor;
    // Covered by a cell to the left: not rendered. Covered from above: keeps its width only.
    cell.style.display = covered && covered.row === rowIndex ? 'none' : '';
    cell.style.visibility = covered && covered.row !== rowIndex ? 'hidden' : '';
    if (span.colSpan > 1) {
      let width = 0;
      for (let i = 0; i < span.colSpan; i++)
        width += widthOf(columns[colIndex + i] ?? column);
      cell.style.inlineSize = `${width}px`;
      if (colIndex + span.colSpan === columns.length) cell.style.flexGrow = '1';
      cell.setAttribute('aria-colspan', String(span.colSpan));
    } else cell.removeAttribute('aria-colspan');
    if (span.rowSpan > 1) {
      cell.style.blockSize = `${span.rowSpan * rowH}px`;
      cell.style.alignSelf = 'flex-start';
      cell.style.position = 'relative';
      cell.style.zIndex = '2';
      cell.style.background = 'var(--wg-bg)';
      cell.setAttribute('aria-rowspan', String(span.rowSpan));
    } else {
      cell.style.blockSize = '';
      cell.style.alignSelf = '';
      cell.style.position = '';
      cell.style.zIndex = '';
      cell.style.background = '';
      cell.removeAttribute('aria-rowspan');
    }
  };

  const fillRow = (line: HTMLElement, index: number, allowed: Set<string>) => {
    const row = rows[index] as TRow;
    line.className = index % 2 === 1 ? 'wg-row even' : 'wg-row';
    const pending = options.isPlaceholder?.(row) ?? false;
    if (pending) line.className += ' wg-pending';
    const rowExtra = pending ? undefined : options.rowClass?.(row);
    if (rowExtra) line.className += ` ${rowExtra}`;
    line.setAttribute('aria-rowindex', String(index + 2));
    line.dataset.row = String(index);
    line.style.inlineSize = `${totalWidth()}px`;
    line.style.insetBlockStart = `${offsetOf(index)}px`;
    line.style.blockSize = offsets
      ? `${offsetOf(index + 1) - offsetOf(index)}px`
      : '';
    line.dataset.rowId = ids[index] ?? '';
    for (const [name, attr] of Object.entries(
      (pending ? undefined : options.rowAttributes?.(row)) ?? {},
    ))
      if (attr === undefined) line.removeAttribute(name);
      else line.setAttribute(name, String(attr));
    if (mode !== 'none' || options.isRowSelected)
      line.setAttribute('aria-selected', String(isSelected(index)));
    else line.removeAttribute('aria-selected');
    // Reuse cells by column, so a focused one is never moved.
    const kept = new Map<number, Element>();
    const wanted = new Set(drawn);
    for (const cell of [...line.children]) {
      const col = Number((cell as HTMLElement).dataset.col);
      if (wanted.has(col)) kept.set(col, cell);
      else cell.remove();
    }
    drawn.forEach((col, position) => {
      let cell = kept.get(col) as HTMLElement | undefined;
      if (!cell) {
        cell = doc.createElement('div');
        cell.setAttribute('role', 'gridcell');
        line.insertBefore(cell, line.children[position] ?? null);
      }
      fillCell(cell, row, index, columns[col]!, col, allowed);
      offsetCell(cell, drawn, position);
    });
  };

  let rebuilding = false;
  let winStart = -1;
  let winEnd = -1;
  const rendered = new Map<number, HTMLElement>();

  /** Row offsets when heights vary, otherwise undefined. */
  let offsets: number[] | undefined;
  const offsetOf = (index: number) => offsets?.[index] ?? index * rowH;
  const indexAt = (position: number) => {
    if (!offsets) return Math.floor(position / rowH);
    let low = 0;
    let high = rows.length;
    while (low < high) {
      const mid = (low + high) >> 1;
      if (offsetOf(mid + 1) <= position) low = mid + 1;
      else high = mid;
    }
    return low;
  };
  const measureRows = () => {
    const height = options.rowHeight;
    if (!height) return;
    offsets = [0];
    rows.forEach((row, index) =>
      offsets?.push(offsetOf(index) + height(row, index)),
    );
  };

  const renderPinned = (
    band: HTMLElement,
    list: readonly TRow[],
    side: string,
  ) => {
    band.style.inlineSize = `${totalWidth()}px`;
    if (side === 'top') band.style.insetBlockStart = `${headH}px`;
    band.replaceChildren(
      ...list.map((row) => {
        const line = doc.createElement('div');
        line.className = 'wg-row wg-pinned-row';
        line.setAttribute('role', 'row');
        drawn.forEach((col, position) => {
          const column = columns[col]!;
          const cell = doc.createElement('div');
          cell.className = 'wg-cell';
          cell.setAttribute('role', 'gridcell');
          if (virtual) cell.setAttribute('aria-colindex', String(col + 1));
          cell.style.inlineSize = `${widthOf(column)}px`;
          offsetCell(cell, drawn, position);
          const raw = column.valueGetter
            ? column.valueGetter(row)
            : (row as Record<string, unknown>)[column.field ?? column.id];
          cell.textContent =
            options.pinnedText?.(row, column.id) ??
            (raw === undefined || raw === null
              ? ''
              : (column.valueFormatter?.(raw, row) ?? formatCellText(raw)));
          line.append(cell);
        });
        return line;
      }),
    );
  };

  const renderRows = (force: boolean) => {
    const top = gridEl.scrollTop;
    const view = Math.max(gridEl.clientHeight - headH, rowH * 8);
    let start = Math.max(0, indexAt(top) - OVERSCAN);
    const end = Math.min(rows.length, indexAt(top + view) + 1 + OVERSCAN);
    // A merged cell that starts above the window must still be drawn.
    if (options.cellSpan && start < rows.length) {
      const first = start;
      columns.forEach((_, col) => {
        const anchor = options.cellSpan?.(first, col).anchor;
        if (anchor) start = Math.min(start, anchor.row);
      });
    }
    const next = columnWindow();
    const sideways = next.join() !== drawn.join();
    if (!force && !sideways && start === winStart && end === winEnd) return;
    drawn = next;
    // `render` has just built the header; a scroll or a move has not.
    if (virtual && sideways && !rebuilding) renderHead();
    winStart = start;
    winEnd = end;
    const hadFocus = gridEl.contains(doc.activeElement) && !editor;
    const allowed = editableSet();
    const indices = new Set<number>();
    for (let index = start; index < end; index++) indices.add(index);
    // Keep the active row in the DOM even when it scrolls out of view, so the grid keeps one tab stop.
    if (active.row >= 0 && active.row < rows.length) indices.add(active.row);
    body.style.blockSize = `${offsetOf(rows.length)}px`;
    body.style.inlineSize = `${totalWidth()}px`;
    for (const [index, line] of rendered)
      if (!indices.has(index)) {
        line.remove();
        rendered.delete(index);
      }
    for (const index of [...indices].sort((a, b) => a - b)) {
      let line = rendered.get(index);
      if (!line) {
        line = doc.createElement('div');
        line.setAttribute('role', 'row');
        rendered.set(index, line);
        body.append(line);
      }
      fillRow(line, index, allowed);
    }
    const first = rows.length ? Math.min(rows.length, indexAt(top) + 1) : 0;
    const last = Math.min(rows.length, indexAt(top + view));
    if (pinnedTop)
      renderPinned(pinnedTop, options.pinnedTopRows?.() ?? [], 'top');
    if (pinnedBottom)
      renderPinned(pinnedBottom, options.pinnedBottomRows?.() ?? [], 'bottom');
    range.textContent = rows.length
      ? texts.range(first, Math.max(first, last), rows.length)
      : texts.noRows;
    if (hadFocus && !gridEl.contains(doc.activeElement)) focusActive();
    else if (hadFocus && doc.activeElement !== activeElement()) focusActive();
  };

  const render = () => {
    if (destroyed) return;
    // The header is rebuilt on every redraw: remember focus so a header sort keeps the keyboard in the grid.
    const hadFocus = gridEl.contains(doc.activeElement) && !editor;
    const inExtras =
      doc.activeElement instanceof HTMLElement &&
      doc.activeElement.closest('.wg-extras')
        ? doc.activeElement
        : undefined;
    read();
    gridEl.setAttribute('aria-rowcount', String(rows.length + 1));
    gridEl.setAttribute('aria-colcount', String(columns.length));
    drawn = columnWindow();
    renderHead();
    measure();
    measureRows();
    rebuilding = true;
    renderRows(true);
    rebuilding = false;
    showOverlay();
    if (inExtras?.isConnected) {
      if (doc.activeElement !== inExtras)
        inExtras.focus({ preventScroll: true });
    } else if (hadFocus && !gridEl.contains(doc.activeElement)) focusActive();
    notifyActive();
  };

  let lastActive = '';
  const notifyActive = () => {
    if (!options.onActiveCellChange) return;
    const column = columns[active.col];
    const rowId = active.row >= 0 ? ids[active.row] : undefined;
    const key = `${active.row}:${active.col}:${rowId ?? ''}:${column?.id ?? ''}`;
    if (key === lastActive) return;
    lastActive = key;
    options.onActiveCellChange(
      column
        ? {
            rowIndex: active.row,
            colIndex: active.col,
            rowId,
            columnId: column.id,
          }
        : undefined,
    );
  };

  const schedule = () => {
    if (scheduled || destroyed) return;
    scheduled = true;
    queueMicrotask(() => {
      scheduled = false;
      render();
    });
  };

  const activeElement = (): HTMLElement | null => {
    if (active.row === -1)
      return head.querySelector<HTMLElement>(`[data-col="${active.col}"]`);
    return body.querySelector<HTMLElement>(
      `[data-row="${active.row}"] [data-col="${active.col}"]`,
    );
  };

  function focusActive() {
    activeElement()?.focus({ preventScroll: true });
  }

  const ensureVisible = () => {
    if (active.row >= 0) {
      const top = offsetOf(active.row);
      const view = gridEl.clientHeight - headH;
      if (top < gridEl.scrollTop) gridEl.scrollTop = top;
      else if (top + rowH > gridEl.scrollTop + view)
        gridEl.scrollTop = offsetOf(active.row + 1) - view;
    }
    let left = 0;
    for (let index = 0; index < active.col; index++)
      left += widthOf(columns[index] as ColumnDef<TRow>);
    const width = widthOf(
      (columns[active.col] ?? columns[0]) as ColumnDef<TRow>,
    );
    const scroll = Math.abs(gridEl.scrollLeft);
    const sign = rtl() && gridEl.scrollLeft <= 0 ? -1 : 1;
    if (left < scroll) gridEl.scrollLeft = sign * left;
    else if (left + width > scroll + gridEl.clientWidth)
      gridEl.scrollLeft = sign * (left + width - gridEl.clientWidth);
  };

  const setActive = (row: number, col: number, focus = true) => {
    const nextRow = Math.max(-1, Math.min(row, rows.length - 1));
    const nextCol = Math.max(0, Math.min(col, columns.length - 1));
    active = skipCovered(nextRow, nextCol);
    activeRowId = active.row >= 0 ? ids[active.row] : undefined;
    ensureVisible();
    renderHeadTabStops();
    renderRows(true);
    if (focus) focusActive();
    notifyActive();
  };

  /** Covered cells are not focusable: step past a span, or land on its anchor. */
  const skipCovered = (row: number, col: number) => {
    if (!options.cellSpan || row < 0) return { row, col };
    const anchor = options.cellSpan(row, col).anchor;
    if (!anchor) return { row, col };
    if (anchor.row === active.row && anchor.col === active.col) {
      const own = options.cellSpan(anchor.row, anchor.col);
      const past =
        col > active.col
          ? { row, col: anchor.col + own.colSpan }
          : { row: anchor.row + own.rowSpan, col };
      if (past.col < columns.length && past.row < rows.length)
        return options.cellSpan(past.row, past.col).anchor ?? past;
    }
    return { row: anchor.row, col: anchor.col };
  };

  const renderHeadTabStops = () => {
    for (const cell of head.querySelectorAll<HTMLElement>(
      '[role=columnheader]',
    ))
      cell.tabIndex =
        active.row === -1 && cell.dataset.col === String(active.col) ? 0 : -1;
  };

  const select = (
    index: number,
    event: MouseEvent | KeyboardEvent,
    toggle: boolean,
    extend: boolean,
  ) => {
    const id = ids[index];
    const row = rows[index];
    if (!grid || id === undefined || row === undefined || disposedGrid) return;
    if (options.onRowActivate) {
      options.onRowActivate(id, row, event);
      return;
    }
    if (mode === 'none') return;
    const current = grid.getState().selection.rowIds;
    let next: string[];
    if (mode === 'single')
      next = toggle && current.length === 1 && current[0] === id ? [] : [id];
    else if (extend && anchor !== undefined) {
      const [from, to] = anchor < index ? [anchor, index] : [index, anchor];
      const span = ids.slice(from, to + 1);
      next = toggle ? [...new Set([...current, ...span])] : span;
    } else if (toggle)
      next = current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id];
    else next = [id];
    if (!extend) anchor = index;
    grid.setSelection(next);
  };

  const sortBy = (index: number, add: boolean) => {
    const column = columns[index];
    if (
      !grid ||
      !column ||
      disposedGrid ||
      !safe(() => grid?.isSortable(column.id) ?? false, false)
    )
      return;
    if (!add) {
      grid.toggleSort(column.id);
      return;
    }
    const model = grid.getSortModel();
    const existing = model.find((item) => item.columnId === column.id);
    const next = existing
      ? model.map((item) =>
          item.columnId === column.id
            ? {
                ...item,
                direction:
                  item.direction === 'asc'
                    ? ('desc' as const)
                    : ('asc' as const),
              }
            : item,
        )
      : [...model, { columnId: column.id, direction: 'asc' as const }];
    grid.setSort(next);
  };

  const resize = (index: number, width: number) => {
    const column = columns[index];
    if (!grid || !column || disposedGrid) return;
    grid.setColumnWidth(column.id, Math.max(MIN_WIDTH, Math.round(width)));
  };

  // ----- editing -----
  const startEdit = (
    rowIndex: number,
    colIndex: number,
    seed?: string,
  ): boolean => {
    const column = columns[colIndex];
    const id = ids[rowIndex];
    if (busyMode !== 'off') {
      options.onEditBlocked?.();
      return false;
    }
    if (!editing || !column || id === undefined || disposedGrid) return false;
    let started = false;
    try {
      started = editing.startEditing(id, column.id);
    } catch {
      started = false;
    }
    if (!started) return false;
    const state = editing.getEditingCell();
    const kind = options.editorFor?.(column.id, grid?.getRowNode(id)?.data);
    const input = editorControl(doc, kind, seed ?? state?.value ?? '');
    input.setAttribute('aria-label', texts.editorLabel(headerOf(column), id));
    // What the control accepted, which for a typed one may differ from the key.
    if (seed !== undefined) editing.setEditorValue(editorText(input));
    input.addEventListener('input', () => {
      editing?.setEditorValue(editorText(input));
      if (editor) {
        editor.invalid = false;
        input.closest('[role=gridcell]')?.removeAttribute('aria-invalid');
      }
    });
    input.addEventListener('keydown', (pressed) => {
      const event = pressed as KeyboardEvent;
      event.stopPropagation();
      if (
        event.key === 'Enter' &&
        !(kind?.type === 'textarea' && event.shiftKey)
      ) {
        event.preventDefault();
        // Move to the row that was below (or above) before the commit, even if a sort moves the edited row.
        const neighbour = ids[active.row + (event.shiftKey ? -1 : 1)];
        if (commitEdit(false)) {
          const index = neighbour === undefined ? -1 : ids.indexOf(neighbour);
          setActive(index >= 0 ? index : active.row, active.col);
        }
      } else if (event.key === 'Escape') {
        event.preventDefault();
        cancelEdit();
      } else if (event.key === 'Tab') {
        event.preventDefault();
        if (commitEdit(false))
          setActive(active.row, active.col + (event.shiftKey ? -1 : 1));
      }
    });
    input.addEventListener('blur', () => {
      if (!editor || editor.input !== input) return;
      if (!commitEdit(false)) cancelEdit(false);
    });
    editor = { rowId: id, columnId: column.id, input, invalid: false };
    active = { row: rowIndex, col: colIndex };
    activeRowId = id;
    ensureVisible();
    renderRows(true);
    input.focus({ preventScroll: true });
    if (!('setSelectionRange' in input)) return true;
    // Number, date and checkbox inputs have no text selection.
    if (input.type !== 'text' && input.type !== 'textarea') return true;
    if (seed === undefined) input.select();
    else input.setSelectionRange(input.value.length, input.value.length);
    return true;
  };

  const commitEdit = (refocus = true): boolean => {
    if (!editor || !editing) return false;
    const current = editor;
    let ok = false;
    try {
      ok = editing.stopEditing(false);
    } catch {
      ok = false;
    }
    if (!ok && editing.isEditing()) {
      current.invalid = true;
      current.input
        .closest('[role=gridcell]')
        ?.setAttribute('aria-invalid', 'true');
      options.onEditRejected?.({
        rowId: current.rowId,
        columnId: current.columnId,
        text: editorText(current.input),
      });
      return false;
    }
    editor = undefined;
    render();
    if (refocus) focusActive();
    return true;
  };

  const cancelEdit = (refocus = true) => {
    if (!editor) return;
    try {
      editing?.stopEditing(true);
    } catch {
      /* the grid was disposed during the edit */
    }
    editor = undefined;
    render();
    if (refocus) focusActive();
  };

  // ----- events -----
  const cellFromEvent = (event: Event) => {
    const target = event.target instanceof Element ? event.target : null;
    const cell = target?.closest<HTMLElement>('[data-col]');
    if (!cell || !gridEl.contains(cell)) return undefined;
    const col = Number(cell.dataset.col);
    const line = cell.closest<HTMLElement>('[data-row]');
    return { cell, col, row: line ? Number(line.dataset.row) : -1 };
  };

  gridEl.addEventListener('click', (event) => {
    if ((event.target as Element | null)?.closest('[data-resize], .wg-extras'))
      return;
    // A link drawn by renderCell handles its own click. Redrawing the
    // cell here would replace it under the pointer and drop its focus or dialog.
    if ((event.target as Element | null)?.closest('[data-custom] a[href]'))
      return;
    const hit = cellFromEvent(event);
    if (!hit || editor?.input === event.target) return;
    setActive(hit.row, hit.col);
    if (hit.row === -1) sortBy(hit.col, event.shiftKey);
    else select(hit.row, event, event.ctrlKey || event.metaKey, event.shiftKey);
  });
  gridEl.addEventListener('dblclick', (event) => {
    const hit = cellFromEvent(event);
    if (hit && hit.row >= 0) startEdit(hit.row, hit.col);
  });
  gridEl.addEventListener('focusin', (event) => {
    const hit = cellFromEvent(event);
    if (!hit || editor) return;
    if (hit.row !== active.row || hit.col !== active.col) {
      active = { row: hit.row, col: hit.col };
      activeRowId = hit.row >= 0 ? ids[hit.row] : undefined;
      renderHeadTabStops();
      for (const cell of body.querySelectorAll<HTMLElement>(
        '[role=gridcell]',
      )) {
        const on = cell === hit.cell;
        cell.tabIndex = on ? 0 : -1;
        cell.classList.toggle('active', on);
      }
      notifyActive();
    }
  });
  gridEl.addEventListener('keydown', (event) => {
    if (editor || !columns.length) return;
    if ((event.target as Element | null)?.closest('.wg-extras')) return;
    const hit = cellFromEvent(event);
    if (hit && (hit.row !== active.row || hit.col !== active.col)) {
      active = { row: hit.row, col: hit.col };
      activeRowId = hit.row >= 0 ? ids[hit.row] : undefined;
    }
    const flip = rtl() ? -1 : 1;
    const page = Math.max(
      1,
      Math.floor((gridEl.clientHeight - headH) / rowH) - 1,
    );
    const { row, col } = active;
    const ctrl = event.ctrlKey || event.metaKey;
    let handled = true;
    switch (event.key) {
      case 'ArrowDown':
        setActive(row + 1, col);
        break;
      case 'ArrowUp':
        setActive(Math.max(-1, row - 1), col);
        break;
      case 'ArrowRight':
      case 'ArrowLeft': {
        const step = (event.key === 'ArrowRight' ? 1 : -1) * flip;
        const column = columns[col];
        if (row === -1 && event.shiftKey && column)
          resize(col, widthOf(column) + step * 16);
        else setActive(row, col + step);
        break;
      }
      case 'Home':
        setActive(ctrl ? (rows.length ? 0 : -1) : row, 0);
        break;
      case 'End':
        setActive(ctrl ? rows.length - 1 : row, columns.length - 1);
        break;
      case 'PageDown':
        setActive(Math.min(rows.length - 1, Math.max(row, 0) + page), col);
        break;
      case 'PageUp':
        setActive(Math.max(row === -1 ? -1 : 0, row - page), col);
        break;
      case 'Enter':
      case 'F2':
        if (row === -1) sortBy(col, event.shiftKey);
        else if (!startEdit(row, col))
          handled = event.key === 'Enter' ? false : true;
        break;
      case ' ':
        if (row === -1) sortBy(col, event.shiftKey);
        else select(row, event, true, event.shiftKey);
        break;
      case 'a':
      case 'A':
        if (
          ctrl &&
          mode === 'multiple' &&
          grid &&
          !options.onRowActivate &&
          !disposedGrid
        )
          grid.setSelection([...ids]);
        else handled = false;
        break;
      default:
        handled = false;
    }
    if (
      !handled &&
      row >= 0 &&
      event.key.length === 1 &&
      !ctrl &&
      !event.altKey
    ) {
      handled = startEdit(row, col, event.key);
    }
    if (handled) event.preventDefault();
  });
  gridEl.addEventListener('scroll', () => {
    if (frameRequest) return;
    frameRequest = win.requestAnimationFrame(() => {
      frameRequest = 0;
      renderRows(false);
    });
  });
  gridEl.addEventListener('pointerdown', (event) => {
    const handle = (event.target as Element | null)?.closest<HTMLElement>(
      '[data-resize]',
    );
    if (!handle) return;
    event.preventDefault();
    const index = Number(handle.dataset.resize);
    const column = columns[index];
    if (!column) return;
    const startX = event.clientX;
    const startWidth = widthOf(column);
    const flip = rtl() ? -1 : 1;
    handle.classList.add('active');
    let pending = 0;
    const move = (next: PointerEvent) => {
      const width = startWidth + (next.clientX - startX) * flip;
      if (pending) win.cancelAnimationFrame(pending);
      pending = win.requestAnimationFrame(() => resize(index, width));
    };
    const up = () => {
      handle.classList.remove('active');
      win.removeEventListener('pointermove', move);
      win.removeEventListener('pointerup', up);
      win.removeEventListener('pointercancel', up);
    };
    win.addEventListener('pointermove', move);
    win.addEventListener('pointerup', up);
    win.addEventListener('pointercancel', up);
  });

  // Theme, density and direction usually live on <html>: redraw when they change.
  const observer = new MutationObserver(() => schedule());
  observer.observe(options.observe ?? doc.documentElement, {
    attributes: true,
    attributeFilter: ['data-war-density', 'dir', 'data-war-theme'],
  });

  const connect = (next: GridApi<TRow> | undefined) => {
    for (const release of releases) release();
    releases = [];
    editing?.dispose();
    editing = undefined;
    editingColumns = undefined;
    editor = undefined;
    idSource = undefined;
    grid = next;
    disposedGrid = false;
    anchor = undefined;
    if (next) {
      if (next.isDisposed()) disposedGrid = true;
      else {
        releases.push(
          next.subscribe(
            (snapshot) => snapshot,
            () => schedule(),
          ),
          next.onDispose(() => {
            disposedGrid = true;
            editing = undefined;
            editor = undefined;
            message ??= texts.disposed;
            schedule();
          }),
        );
      }
      if (disposedGrid) message ??= texts.disposed;
    }
    render();
  };

  const resized =
    virtual && win.ResizeObserver
      ? new win.ResizeObserver(() => renderRows(false))
      : undefined;
  resized?.observe(gridEl);

  connect(initial);

  return {
    element: frame,
    gridElement: gridEl,
    getGrid: () => grid,
    setGrid(next) {
      if (next !== grid) {
        if (message === texts.disposed) message = undefined;
        connect(next);
      }
    },
    refresh: render,
    startEditing(rowId, columnId) {
      const r = ids.indexOf(rowId);
      const c = columns.findIndex((column) => column.id === columnId);
      return r >= 0 && c >= 0 ? startEdit(r, c) : false;
    },
    stopEditing(cancel = false) {
      if (!editor) return true;
      if (cancel) {
        cancelEdit();
        return true;
      }
      return commitEdit();
    },
    getActiveCell() {
      const id = ids[active.row];
      const column = columns[active.col];
      return id !== undefined && column
        ? { rowId: id, columnId: column.id }
        : undefined;
    },
    setBusy(mode, text) {
      busyMode = mode;
      gridEl.setAttribute('aria-busy', String(mode !== 'off'));
      body.hidden = mode === 'replace';
      body.inert = mode !== 'off';
      body.style.opacity = mode === 'dim' ? '0.6' : '';
      message = mode === 'off' ? undefined : text;
      showOverlay();
    },
    setMessage(text) {
      message = text;
      showOverlay();
    },
    scrollToRow(index) {
      gridEl.scrollTop = Math.max(0, offsetOf(index));
      renderRows(false);
    },
    focusRow(rowId, columnId) {
      const row = ids.indexOf(rowId);
      if (row < 0) return false;
      const col = columns.findIndex((c) => c.id === columnId);
      setActive(row, col < 0 ? active.col : col);
      return true;
    },
    focus: focusActive,
    destroy() {
      if (destroyed) return;
      destroyed = true;
      for (const release of releases) release();
      releases = [];
      editing?.dispose();
      observer.disconnect();
      resized?.disconnect();
      if (frameRequest) win.cancelAnimationFrame(frameRequest);
      frame.remove();
    },
  };
}

function safe<T>(read: () => T, fallback: T): T {
  try {
    return read();
  } catch {
    return fallback;
  }
}

function editorControl(
  doc: Document,
  kind: GridViewEditor | undefined,
  value: string,
): HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement {
  if (kind?.type === 'select') {
    const select = doc.createElement('select');
    select.className = 'wg-editor';
    const choices = (kind.options ?? []).map((choice) =>
      typeof choice === 'string' ? { value: choice, label: choice } : choice,
    );
    // A value outside the choices stays until another one is picked.
    if (!choices.some((choice) => choice.value === value))
      choices.unshift({ value, label: value });
    for (const choice of choices) {
      const option = doc.createElement('option');
      option.value = choice.value;
      option.textContent = choice.label;
      select.append(option);
    }
    select.value = value;
    return select;
  }
  if (kind?.type === 'textarea') {
    const area = doc.createElement('textarea');
    area.className = 'wg-editor wg-editor-popup';
    area.value = value;
    return area;
  }
  const input = doc.createElement('input');
  input.className = 'wg-editor';
  input.type = kind?.type ?? 'text';
  if (input.type === 'checkbox') {
    input.classList.add('wg-editor-check');
    input.checked = value === 'true';
  } else input.value = value;
  return input;
}

const editorText = (
  control: HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement,
): string =>
  control.type === 'checkbox'
    ? String((control as HTMLInputElement).checked)
    : control.value;
