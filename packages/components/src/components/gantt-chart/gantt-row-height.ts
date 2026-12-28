/** Rows as tall as `rowHeightResolver` asks or as their wrapped text needs. */
import type { ReactiveController } from 'lit';
import { getRowTop, type RowGeometry } from './gantt-row-geometry.js';
import { getRows } from './gantt-state.js';
import { getSnapped, getThemeRow } from './gantt-tokens.js';
import { computePanes } from './gantt-viewport.js';
import type { WarGanttChart } from './war-gantt-chart.js';

/** Pixels of air above and below wrapped text. */
const PADDING = 8;

/** The places of the columns whose text wraps. */
const getWrapped = (host: WarGanttChart) =>
  computePanes(host).columns.flatMap((column, at) =>
    host.layout?.wrapText || column.wrapText ? [at] : [],
  );

const isActive = (host: WarGanttChart) =>
  !!host.layout?.rowHeightResolver ||
  !!host.layout?.pixelSnapping ||
  getThemeRow(host) > 0 ||
  !!host.onRowLayout ||
  getWrapped(host).length > 0;

/** The pixels above each row, and above the end. */
function computeTops(host: WarGanttChart, wrapped: Map<string, number>) {
  const resolve = host.layout?.rowHeightResolver;
  const base = getThemeRow(host) || host.rowHeight;
  const tops = [0];
  for (const node of getRows(host).rows) {
    const asked = resolve?.(node.task) ?? 0;
    // 0 or less, and what is no number, keep `rowHeight`.
    const height = asked > 0 && asked < Infinity ? asked : base;
    const needed = wrapped.get(node.id) ?? 0;
    tops.push(tops.at(-1)! + getSnapped(host, Math.max(height, needed)));
  }
  return tops;
}

/** Looks places up in `tops`; rows past the end are `rowHeight` tall. */
function createGeometry(host: WarGanttChart, tops: readonly number[]) {
  const count = tops.length - 1;
  const total = tops[count]!;
  const geometry: RowGeometry = {
    top: (at: number) =>
      tops[at] ??
      (at < 0 ? at : at - count) * host.rowHeight + (at < 0 ? 0 : total),
    at: (y: number) => {
      if (y < 0) return Math.floor(y / host.rowHeight);
      if (y >= total) return count + Math.floor((y - total) / host.rowHeight);
      let [low, high] = [0, count - 1];
      while (low < high) {
        const middle = Math.ceil((low + high) / 2);
        if (tops[middle]! <= y) low = middle;
        else high = middle - 1;
      }
      return low;
    },
    range: (overscan, top, height) => ({
      start: Math.max(0, Math.min(count, geometry.at(top)) - overscan),
      end: Math.min(count, geometry.at(top + height) + 1 + overscan),
      before: 0,
      after: 0,
    }),
  };
  return geometry;
}

/**
 * Puts the rows, the bodies and the days off at their places. Done on the page,
 * so the first drawing carries none of this.
 */
function applyPlaces(host: WarGanttChart): void {
  const { rows } = getRows(host);
  const at = new Map(rows.map((node, place) => [node.id, place]));
  const all = <T extends Element>(selector: string) =>
    host.renderRoot.querySelectorAll<HTMLElement & T>(selector);
  for (const row of all('.body .row')) {
    const place = at.get(row.dataset['id']!)!;
    const top = getRowTop(host, place);
    row.style.insetBlockStart = `${top}px`;
    if (host.geometry)
      row.style.setProperty('--row', `${getRowTop(host, place + 1) - top}px`);
    else row.style.removeProperty('--row');
  }
  for (const body of all('.body'))
    body.style.height = `${getRowTop(host, rows.length)}px`;
  const shown = [...all('.timeline-pane .body .row')].map((row) =>
    at.get(row.dataset['id']!)!,
  );
  const backdrop = host.renderRoot.querySelector<HTMLElement>('.backdrop');
  if (!backdrop || !shown.length) return;
  const top = getRowTop(host, Math.min(...shown));
  backdrop.style.top = `${top}px`;
  backdrop.style.height = `${getRowTop(host, Math.max(...shown) + 1) - top}px`;
}

/** Wraps the cells of the rows in the page and notes what each row needs. */
function applyWrap(host: WarGanttChart, wrapped: Map<string, number>): void {
  const columns = getWrapped(host);
  const rows = host.renderRoot.querySelectorAll<HTMLElement>('.grid-pane .row');
  for (const row of rows) {
    let needed = 0;
    // Also takes the wrap from the cells that no longer ask for it.
    [...row.children].forEach((cell, at) =>
      cell.classList.toggle('wrap', columns.includes(at)),
    );
    for (const at of columns) {
      const cell = row.children[at] as HTMLElement | undefined;
      const text = cell?.querySelector<HTMLElement>('.text') ?? cell;
      if (text) needed = Math.max(needed, text.offsetHeight + PADDING);
    }
    const id = row.dataset['id']!;
    if (needed > host.rowHeight) wrapped.set(id, needed);
    else wrapped.delete(id);
  }
}

/** Keeps the places of the rows; each change is drawn before the paint. */
export function createRowHeightController(
  host: WarGanttChart,
): ReactiveController {
  const wrapped = new Map<string, number>();
  let shown = '';
  let isPlaced = false;
  let isWrapped = false;
  const apply = () => {
    if (!isActive(host)) {
      if (!host.geometry) return;
      host.geometry = undefined;
      shown = '';
      return host.requestUpdate();
    }
    const tops = computeTops(host, wrapped);
    const key = tops.join();
    if (key === shown && host.geometry) return;
    shown = key;
    host.geometry = createGeometry(host, tops);
    host.requestUpdate();
    const rows = getRows(host).rows.map((node, at) => ({
      id: node.id,
      top: tops[at]!,
      height: tops[at + 1]! - tops[at]!,
    }));
    host.onRowLayout?.({ rows });
  };
  return {
    hostUpdate: apply,
    hostUpdated: () => {
      // Once more after the last row had its own place, to put it back.
      if (host.geometry || isPlaced) applyPlaces(host);
      isPlaced = !!host.geometry;
      const hasWrap = getWrapped(host).length > 0;
      // Once more after the last column stopped wrapping.
      if (hasWrap || isWrapped) applyWrap(host, wrapped);
      if (!hasWrap) wrapped.clear();
      isWrapped = hasWrap;
      // Measured or first asked after this drawing: draw again before paint.
      if (isActive(host) || host.geometry) queueMicrotask(apply);
    },
  };
}
