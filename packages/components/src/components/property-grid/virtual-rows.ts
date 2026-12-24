/** `virtualization`: only the rows in view are in the page. */
import { html, type TemplateResult } from 'lit';
import { repeat } from 'lit/directives/repeat.js';
import { getRowParts } from '../../base/row-window.js';
import type { GridContext } from './features/grid.js';
import type { GridRow } from './property-row.js';
import type { WarPropertyGrid } from './war-property-grid.js';

const OVERSCAN = 10;

interface View {
  top: number;
  /** The height of the scroller and of one row, once measured. */
  height: number;
  row: number;
}

const views = new WeakMap<WarPropertyGrid, View>();

function getView(host: WarPropertyGrid): View {
  let view = views.get(host);
  if (!view) views.set(host, (view = { top: 0, height: 600, row: 36 }));
  return view;
}

/** Draws again when the scroll has used up half of the spare rows. */
export function handleRowsScroll(context: GridContext, event: Event): void {
  const { host } = context;
  if (!host.virtualization) return;
  const view = getView(host);
  const top = (event.target as HTMLElement).scrollTop;
  if (Math.abs(top - view.top) < (view.row * OVERSCAN) / 2) return;
  view.top = top;
  host.requestUpdate();
}

/** Reads the real heights after a draw; draws again when they differ. */
function updateMeasure(host: WarPropertyGrid): void {
  const view = getView(host);
  const scroller = host.shadowRoot?.querySelector<HTMLElement>('.scroller');
  // The shortest row: a taller one (an error, a text area) only adds cover.
  const sizes = [...(scroller?.querySelectorAll('[data-row]') ?? [])]
    .map((row) => (row as HTMLElement).offsetHeight)
    .filter(Boolean);
  const height = scroller?.clientHeight || view.height;
  const size = sizes.length ? Math.min(...sizes) : view.row;
  if (height === view.height && size === view.row) return;
  view.height = height;
  view.row = size;
  host.requestUpdate();
}

/** Every row, or those around the view and the one with the tab stop. */
export function renderRows(
  context: GridContext,
  rows: readonly GridRow[],
  active: GridRow | undefined,
  draw: (row: GridRow) => TemplateResult,
): unknown {
  const { host } = context;
  if (!host.virtualization) return repeat(rows, (row) => row.id, draw);
  const view = getView(host);
  void host.updateComplete.then(() => updateMeasure(host));
  const parts = getRowParts(
    rows.length,
    view.row,
    OVERSCAN,
    view.top,
    view.height,
    active ? rows.indexOf(active) : -1,
  );
  return repeat(
    parts,
    (part, at) => ('index' in part ? rows[part.index]!.id : `gap:${at}`),
    (part) =>
      'index' in part
        ? draw(rows[part.index]!)
        : html`<div aria-hidden="true" style="block-size:${part.gap}px"></div>`,
  );
}
