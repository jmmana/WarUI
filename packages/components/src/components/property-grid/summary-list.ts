/** The entries of the change summary; past 100, only those in view. */
import { html, nothing, type TemplateResult } from 'lit';
import { repeat } from 'lit/directives/repeat.js';
import { getRowParts } from '../../base/row-window.js';
import type { GridContext } from './features/grid.js';
import type { WarPropertyGrid } from './war-property-grid.js';

const WINDOW_FROM = 100;
const OVERSCAN = 5;
/** The height of one entry until it is measured. */
const ITEM = 32;

interface View {
  top: number;
  height: number;
  item: number;
}

const views = new WeakMap<WarPropertyGrid, View>();

function getView(host: WarPropertyGrid): View {
  let view = views.get(host);
  if (!view) views.set(host, (view = { top: 0, height: 240, item: ITEM }));
  return view;
}

function handleScroll(context: GridContext, event: Event): void {
  const view = getView(context.host);
  const { scrollTop, clientHeight } = event.target as HTMLElement;
  if (Math.abs(scrollTop - view.top) < (view.item * OVERSCAN) / 2) return;
  view.top = scrollTop;
  view.height = clientHeight || view.height;
  context.host.requestUpdate();
}

/** Reads the real height of an entry after a draw. */
function updateMeasure(host: WarPropertyGrid): void {
  const view = getView(host);
  const item = host.shadowRoot?.querySelector<HTMLElement>('.changes li');
  const size = item?.offsetHeight || view.item;
  if (size === view.item) return;
  view.item = size;
  host.requestUpdate();
}

/** A scrolling list; `draw` is only asked for the entries it shows. */
export function renderList(
  context: GridContext,
  count: number,
  draw: (index: number) => TemplateResult,
): TemplateResult {
  const view = getView(context.host);
  const isWindowed = count > WINDOW_FROM;
  if (isWindowed)
    void context.host.updateComplete.then(() => updateMeasure(context.host));
  const parts = isWindowed
    ? getRowParts(count, view.item, OVERSCAN, view.top, view.height, -1)
    : Array.from({ length: count }, (_, index) => ({ index }));
  return html`<div
    class="changes"
    @scroll=${(event: Event) => handleScroll(context, event)}
  >
    <ul>
      ${repeat(
        parts,
        (part, at) => ('index' in part ? part.index : `gap:${at}`),
        (part) =>
          'index' in part
            ? html`<li
                aria-posinset=${isWindowed ? part.index + 1 : nothing}
                aria-setsize=${isWindowed ? count : nothing}
              >
                ${draw(part.index)}
              </li>`
            : html`<li
                aria-hidden="true"
                style="block-size:${part.gap}px"
              ></li>`,
      )}
    </ul>
  </div>`;
}
