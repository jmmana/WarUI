/**
 * Column virtualization of a wide table: pinned columns always, and of the others only those
 * in view. The header and every row draw the same columns over the same tracks, so they
 * stay aligned; a track of the right size stands for the columns left out on each side.
 */
import { columnWindow, notifyColumnRange } from './virtualengine-layout.js';
import { dataViewFeatures } from './features.js';
import { isFocusableByKeys, setColumnKeysOff, syncColumnKeys } from './virtualcolumnskeys.js';
import type { WarDataViewRowColumn } from './types-provider.js';

/** A column as drawn: its place among all the columns and what puts it there. */
export interface WarDataViewDrawnColumn {
  column: WarDataViewRowColumn;
  at: number;
}

interface ColumnsHost extends HTMLElement {
  layout: string;
  rowColumns: WarDataViewRowColumn[];
  virtualization?: { columns?: boolean; columnOverscan?: number };
  shownColumns(): WarDataViewRowColumn[];
  isStacked(): boolean;
  emit(name: string, detail: unknown): void;
  requestUpdate(): void;
  updateComplete: Promise<unknown>;
  rowCache: Map<unknown, unknown>;
}

/** The columns the rows were last built with: they are built again when these change. */
const built = new WeakMap<object, string>();

function syncRowCache(host: ColumnsHost, columns: string | undefined): void {
  if (built.get(host) === columns) return;
  if (columns === undefined) built.delete(host);
  else built.set(host, columns);
  host.rowCache.clear();
}

/** A width in px; what cannot be read without measuring counts as 150. */
function getPixels(width: string | undefined): number {
  const match = /^\s*([\d.]+)\s*(px|rem|em)?\s*$/.exec(width ?? '');
  if (!match) return 150;
  return Number(match[1]) * (match[2] && match[2] !== 'px' ? 16 : 1);
}

const listening = new WeakSet<object>();

/** Draws again when the table moves sideways or changes its width, while columns are virtual. */
function syncListeners(host: ColumnsHost): void {
  if (listening.has(host)) return;
  listening.add(host);
  const redraw = (): void => {
    if (built.has(host)) host.requestUpdate();
  };
  host.addEventListener('scroll', redraw, { passive: true });
  if (typeof ResizeObserver !== 'undefined')
    new ResizeObserver(redraw).observe(host);
}

/** One sheet for each view, adopted only while its columns are virtual. */
const sheets = new WeakMap<object, CSSStyleSheet>();

function syncSheet(host: ColumnsHost, isOn: boolean): void {
  const root = host.shadowRoot;
  if (!root || typeof CSSStyleSheet === 'undefined') return;
  let sheet = sheets.get(host);
  if (!sheet) {
    sheets.set(host, (sheet = new CSSStyleSheet()));
    // A row is as wide as its columns, or a pinned cell would leave with it.
    sheet.replaceSync(":host([layout='table']) [role='row']{inline-size:max-content}");
  }
  if (root.adoptedStyleSheets.includes(sheet) === isOn) return;
  root.adoptedStyleSheets = isOn
    ? [...root.adoptedStyleSheets, sheet]
    : root.adoptedStyleSheets.filter((other) => other !== sheet);
}

/** The header cells and the data cells; a row also starts with a box, a handle, a link or a mark. */
const CELLS = ':scope > [role="columnheader"], :scope > [role="gridcell"][part~="cell"][aria-colindex]';

/** The header and every drawn row: its cells, and how many tracks other controls take before them. */
function getCellRows(host: ColumnsHost): { cells: HTMLElement[]; lead: number }[] {
  return [...(host.shadowRoot?.querySelectorAll('[role="row"]') ?? [])].map((row) => {
    const cells = [...row.querySelectorAll<HTMLElement>(CELLS)];
    const before = [...row.children].slice(0, [...row.children].indexOf(cells[0]!));
    // A checkbox placed at the end is ordered after the cells.
    const lead = cells.length ? before.filter((other) => !(other as HTMLElement).style.order).length : 0;
    return { cells, lead };
  });
}

/** The cells that carry something of ours, and the tracks before the cells of each view. */
const marked = new WeakSet<HTMLElement>();
const leads = new WeakMap<object, number>();
/** The width of a track taken by a control that stands before the cells. */
const LEAD_PIXELS = 44;

/** Takes off a cell what virtual columns put there, and nothing else. */
function setCellPlain(cell: HTMLElement): void {
  if (!marked.has(cell)) return;
  for (const name of ['position', 'inset-inline-start', 'z-index', 'background', 'grid-column-start'])
    cell.style.removeProperty(name);
  if (!cell.getAttribute('style')) cell.removeAttribute('style');
}

/**
 * Takes back what virtual columns put on the table, so it is as one that never had them:
 * the tracks of all the columns, and nothing of ours on the cells Lit keeps.
 */
function syncPlainColumns(host: ColumnsHost): void {
  if (!built.has(host)) return;
  syncRowCache(host, undefined);
  setColumnKeysOff(host);
  syncSheet(host, false);
  leads.delete(host);
  const tracks = host.shownColumns().map((column) => column.width ?? '1fr').join(' ');
  host.style.setProperty('--war-data-view-row-template', host.isStacked() ? '1fr' : tracks || '1fr');
  void host.updateComplete.then(() => {
    if (built.has(host)) return;
    for (const cell of getCellRows(host).flatMap((row) => row.cells)) {
      setCellPlain(cell);
      if (isFocusableByKeys(cell)) cell.removeAttribute('tabindex');
      if (marked.has(cell) && cell.getAttribute('role') === 'columnheader')
        cell.removeAttribute('aria-colindex');
    }
  });
}

/** The cell style of a pinned column: it stays at its place from the start edge. */
const getPinnedStyle = (offset: number): string =>
  `;position:sticky;inset-inline-start:${offset}px;z-index:1;background:var(--war-color-surface,Canvas)`;

/** The tracks of every row: other controls, pinned, the space before, those in view, the space after. */
function setRowTemplate(
  host: ColumnsHost,
  widths: number[],
  range: { indices: number[]; before: number; after: number },
  pinned: number,
): void {
  const px = (at: number): string => `${widths[at]}px`;
  host.style.setProperty(
    '--war-data-view-row-template',
    [
      ...Array<string>(leads.get(host) ?? 0).fill(`${LEAD_PIXELS}px`),
      ...range.indices.slice(0, pinned).map(px),
      `${range.before}px`,
      ...range.indices.slice(pinned).map(px),
      `${range.after}px`,
    ].join(' '),
  );
}

/**
 * Marks the drawn cells, header and rows alike: pinned ones stay at their place, the first
 * of the others skips the track of the columns left out, and headers say their position.
 * The first cell also skips the tracks of the controls that only the rows have.
 */
function syncCells(
  host: ColumnsHost,
  drawn: WarDataViewDrawnColumn[],
  widths: number[],
  pinned: number,
): void {
  const rows = getCellRows(host);
  const lead = Math.max(0, ...rows.map((row) => row.lead));
  leads.set(host, lead);
  for (const { cells } of rows) {
    let offset = 0;
    cells.slice(0, drawn.length).forEach((cell, place) => {
      const { at } = drawn[place]!;
      // Lit keeps the elements: what an earlier set of pinned columns left is taken off.
      setCellPlain(cell);
      marked.add(cell);
      cell.setAttribute('aria-colindex', String(at + 1));
      if (place < pinned) {
        cell.style.cssText += getPinnedStyle(offset);
        offset += widths[at]!;
      }
      if (place === pinned) cell.style.gridColumnStart = String(lead + pinned + 2);
      else if (!place && lead) cell.style.gridColumnStart = String(lead + 1);
    });
  }
}

const getPinnedFirst = (columns: WarDataViewRowColumn[]): WarDataViewRowColumn[] => [
  ...columns.filter((column) => column.pinned),
  ...columns.filter((column) => !column.pinned),
];

/** The columns to draw, or nothing when the columns are not virtualized. */
export function getDrawnColumns(
  host: ColumnsHost,
): WarDataViewDrawnColumn[] | undefined {
  if (
    !host.virtualization?.columns ||
    host.layout !== 'table' ||
    !host.rowColumns.length ||
    host.isStacked()
  ) {
    syncPlainColumns(host);
    return undefined;
  }
  syncListeners(host);
  syncSheet(host, true);
  const shown = host.shownColumns();
  const ordered = getPinnedFirst(shown);
  const pinned = shown.filter((column) => column.pinned).length;
  const widths = ordered.map((column) => getPixels(column.width));
  const range = columnWindow(
    widths,
    [...Array(pinned).keys()],
    Math.abs(host.scrollLeft),
    host.clientWidth || 1000,
    host.virtualization.columnOverscan ?? 2,
  );
  setRowTemplate(host, widths, range, pinned);
  syncRowCache(host, `${range.indices.join()}:${widths.join()}`);
  queueMicrotask(() =>
    notifyColumnRange(host, { start: range.start, end: range.end }),
  );
  const drawn = range.indices.map((at) => ({ column: ordered[at]!, at }));
  const restore = syncColumnKeys(host, { widths, pinned });
  void host.updateComplete.then(() => {
    if (!built.has(host)) return;
    syncCells(host, drawn, widths, pinned);
    // The controls before the cells are only known once the rows are drawn.
    setRowTemplate(host, widths, range, pinned);
    restore((leads.get(host) ?? 0) * LEAD_PIXELS);
  });
  return drawn;
}

dataViewFeatures.drawnColumns = getDrawnColumns;
// The cells are numbered with the pinned columns first.
dataViewFeatures.orderedColumns = (host: HTMLElement) => {
  const view = host as ColumnsHost;
  return built.has(view) ? getPinnedFirst(view.shownColumns()) : undefined;
};
