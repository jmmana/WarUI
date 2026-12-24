/**
 * Column virtualization of a wide table: pinned columns always, and of the others only those
 * in view. The header and every row draw the same columns over the same tracks, so they
 * stay aligned; a track of the right size stands for the columns left out on each side.
 */
import { columnWindow, notifyColumnRange } from './virtualengine-layout.js';
import { dataViewFeatures } from './features.js';
import { syncColumnKeys } from './virtualcolumnskeys.js';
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

/** Draws again when the table moves sideways or changes its width. */
function syncListeners(host: ColumnsHost): void {
  if (listening.has(host)) return;
  listening.add(host);
  const redraw = (): void => host.requestUpdate();
  host.addEventListener('scroll', redraw, { passive: true });
  if (typeof ResizeObserver !== 'undefined')
    new ResizeObserver(redraw).observe(host);
  const root = host.shadowRoot;
  if (!root || typeof CSSStyleSheet === 'undefined') return;
  // A row is as wide as its columns, or a pinned cell would leave with it.
  const sheet = new CSSStyleSheet();
  sheet.replaceSync(":host([layout='table']) [role='row']{inline-size:max-content}");
  root.adoptedStyleSheets = [...root.adoptedStyleSheets, sheet];
}

/** The cell style of a pinned column: it stays at its place from the start edge. */
const getPinnedStyle = (offset: number): string =>
  `;position:sticky;inset-inline-start:${offset}px;z-index:1;background:var(--war-color-surface,Canvas)`;

/** The tracks of every row: pinned, the space before, those in view, the space after. */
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
 */
function syncCells(
  host: ColumnsHost,
  drawn: WarDataViewDrawnColumn[],
  widths: number[],
  pinned: number,
): void {
  for (const row of host.shadowRoot?.querySelectorAll('[role="row"]') ?? []) {
    const cells = [
      ...row.querySelectorAll<HTMLElement>(
        ':scope > [role="columnheader"], :scope > [role="gridcell"]',
      ),
    ];
    let offset = 0;
    cells.slice(0, drawn.length).forEach((cell, place) => {
      const { at } = drawn[place]!;
      cell.setAttribute('aria-colindex', String(at + 1));
      if (place < pinned) {
        cell.style.cssText += getPinnedStyle(offset);
        offset += widths[at]!;
      } else if (place === pinned)
        cell.style.gridColumnStart = String(pinned + 2);
    });
  }
}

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
    syncRowCache(host, undefined);
    return undefined;
  }
  syncListeners(host);
  const shown = host.shownColumns();
  const ordered = [
    ...shown.filter((column) => column.pinned),
    ...shown.filter((column) => !column.pinned),
  ];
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
    syncCells(host, drawn, widths, pinned);
    restore();
  });
  return drawn;
}

dataViewFeatures.drawnColumns = getDrawnColumns;
