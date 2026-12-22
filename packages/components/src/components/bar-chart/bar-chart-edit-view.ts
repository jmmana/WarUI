import { html, nothing, svg } from 'lit';

import type { BarShape } from './bar-chart-layout.js';
import type { EditController } from './bar-chart-edit.js';
import { canEditTarget } from './bar-chart-edit-draft.js';

/** Renders the drag handle of one bar. */
function renderEditHandle(
  c: EditController,
  shape: BarShape,
  at: { x: number; y: number; active: boolean },
) {
  const g = c.host.geometry;
  const options = c.options;
  const size = options.dragHandleSize ?? 12;
  const slop = options.touchHitSlop ?? 8;
  const category = g.categories[shape.category]!;
  const { x, y, active: editing } = at;
  return svg`<g class="handle ${editing ? 'active' : ''} ${g.horizontal ? 'sideways' : ''}"
    data-category=${category} data-series=${shape.series}
    transform="translate(${x} ${y})"
    @pointerdown=${(e: PointerEvent) => c.drag(shape, category, e)}>
    <rect class="handle-hit" x=${-size / 2 - slop} y=${-size / 2 - slop}
      width=${size + slop * 2} height=${size + slop * 2}></rect>
    ${
      options.handlePath
        ? svg`<path class="handle-mark" d=${options.handlePath}></path>`
        : svg`<rect class="handle-mark" x=${-size / 2} y=${-size / 4}
            width=${size} height=${size / 2} rx="2"></rect>`
    }
  </g>`;
}

/** Renders the handle, ghost and drag label of one bar. */
function renderBarEdit(c: EditController, shape: BarShape) {
  const g = c.host.geometry;
  const options = c.options;
  const { draft } = c;
  const category = g.categories[shape.category]!;
  const target = { category, series: shape.series };
  const editing =
    draft?.category === category && draft.series === shape.series
      ? draft
      : undefined;
  const x = g.horizontal
    ? shape.value < 0
      ? shape.x
      : shape.x + shape.width
    : shape.x + shape.width / 2;
  const y = g.horizontal
    ? shape.y + shape.height / 2
    : shape.value < 0
      ? shape.y + shape.height
      : shape.y;
  const original = c.original.get(
    `${category}|${c.host.seriesNames[shape.series]}`,
  );
  const at = g.scale(editing?.value ?? original ?? 0);
  const ghost = () => svg`<line class="ghost"
    x1=${g.horizontal ? at : shape.x} x2=${g.horizontal ? at : shape.x + shape.width}
    y1=${g.horizontal ? shape.y : at} y2=${g.horizontal ? shape.y + shape.height : at}></line>`;
  return svg`${
    options.showOriginalGhost && original !== undefined && !editing
      ? ghost()
      : nothing
  }${editing ? ghost() : nothing}${
    canEditTarget(c, target) && options.dragHandle !== false
      ? renderEditHandle(c, shape, { x, y, active: Boolean(editing) })
      : nothing
  }${
    editing && options.dragTooltip !== false
      ? svg`<text class="drag-value" text-anchor="middle" x=${g.horizontal ? at : x} y=${(g.horizontal ? y : at) - 8}>${
          options.dragTooltipFormatter?.(c.context(target, editing.value)) ??
          c.host.format(editing.value)
        }</text>`
      : nothing
  }`;
}

/** Handles, ghosts, drag label and insertion marker. */
export function renderEditOverlay(c: EditController) {
  if (!c.enabled && !c.options.reorderable) return nothing;
  const g = c.host.geometry;
  return svg`<g class="edit-layer">${g.shapes.map((shape) => renderBarEdit(c, shape))}${
    c.insertion >= 0
      ? svg`<rect class="insertion"
          x=${g.horizontal ? g.plot.x : g.bandStart(c.insertion)}
          y=${g.horizontal ? g.bandStart(c.insertion) : g.plot.y}
          width=${g.horizontal ? g.plot.width : g.band}
          height=${g.horizontal ? g.band : g.plot.height}></rect>`
      : nothing
  }</g>`;
}

/** Renders the live message under the chart. */
export function renderEditBelow(c: EditController) {
  return html`${
    c.typing && c.draft
      ? html`<input
          class="value-editor"
          inputmode="decimal"
          aria-label="Value of ${c.draft.category}"
          .value=${String(c.draft.previous)}
          @keydown=${(e: KeyboardEvent) => {
            if (e.key === 'Enter')
              void c.type((e.target as HTMLInputElement).value);
            if (e.key === 'Escape') c.cancel();
          }}
        />`
      : nothing
  }
  ${
    c.message
      ? html`<p class="validation" role="alert">${c.message}</p>`
      : nothing
  }`;
}
