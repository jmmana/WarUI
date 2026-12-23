/** Anchors, collision avoidance and annotation shapes of the `war-bar-chart` annotation layer. */
import { renderSvgTitle } from '../../base/svg-title.js';
import { nothing, svg } from 'lit';

import type { Handlers } from './bar-chart-annotations-bands.js';

import type {
  WarBarChartAnchor,
  WarBarChartAnnotation,
  WarBarChartAnnotationOptions,
} from './bar-chart-annotation-types.js';
import type { Geometry } from './bar-chart-annotations.js';

/** Pixel point of an anchor, or undefined when its category is gone. */
export function computePoint(
  g: Geometry,
  anchor: WarBarChartAnchor = {},
): { x: number; y: number } | undefined {
  const { plot, horizontal } = g;
  if (anchor.mode === 'pixel' || anchor.mode === 'relative') {
    const relative = anchor.mode === 'relative';
    const dx = (anchor.x ?? 0) * (relative ? plot.width : 1);
    const dy = (anchor.y ?? 0) * (relative ? plot.height : 1);
    const origin = anchor.origin ?? 'top-left';
    return {
      x: origin.endsWith('right') ? plot.x + plot.width - dx : plot.x + dx,
      y: origin.startsWith('bottom') ? plot.y + plot.height - dy : plot.y + dy,
    };
  }
  const category = g.categories.indexOf(anchor.category ?? '');
  if (category < 0) return undefined;
  const series = g.seriesNames.indexOf(anchor.seriesId ?? '');
  const bar = g.shapes.find(
    (s) => s.category === category && s.series === series,
  );
  const value = anchor.value ?? bar?.value ?? g.rows[category]?.[0] ?? 0;
  const along = bar
    ? horizontal
      ? bar.y + bar.height / 2
      : bar.x + bar.width / 2
    : g.bandStart(category) + g.band / 2;
  return horizontal
    ? { x: g.scale(value), y: along }
    : { x: along, y: g.scale(value) };
}

interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}

const isOverlapping = (a: Box, b: Box, gap: number) =>
  a.x < b.x + b.width + gap &&
  b.x < a.x + a.width + gap &&
  a.y < b.y + b.height + gap &&
  b.y < a.y + a.height + gap;

/** Moves each box up until it is clear of the earlier ones and the bars. */
export function resolveCollisions(
  boxes: Box[],
  obstacles: Box[],
  gap = 4,
): Box[] {
  const placed: Box[] = [];
  for (const box of boxes) {
    const next = { ...box };
    for (let tries = 0; tries < 50; tries++) {
      const hit = [...placed, ...obstacles].find((b) =>
        isOverlapping(next, b, gap),
      );
      if (!hit) break;
      next.y = hit.y - next.height - gap;
    }
    next.y = Math.max(0, next.y);
    placed.push(next);
  }
  return placed;
}

/** Computes the wanted box of every callout, then moves them clear of each other. */
function computeCalloutBoxes(
  g: Geometry,
  callouts: WarBarChartAnnotation[],
  options: WarBarChartAnnotationOptions,
): Box[] {
  const collision = options.collision ?? {};
  const wanted = callouts.map((a) => {
    const at = computePoint(g, a.anchor) ?? { x: -999, y: -999 };
    const width = (a.text?.length ?? 0) * 7 + 10;
    return {
      x: at.x + (a.offset?.x ?? 0) - width / 2,
      y: at.y + (a.offset?.y ?? -30) - 9,
      width,
      height: 18,
    };
  });
  return collision.strategy === 'none'
    ? wanted
    : resolveCollisions(
        wanted,
        collision.avoidBars ? g.shapes : [],
        collision.padding,
      );
}

/** Renders a text note or a callout with its leader. */
function renderNoteText(
  note: WarBarChartAnnotation,
  at: { x: number; y: number },
  box: Box | undefined,
  stroke: string,
) {
  if (note.type === 'text')
    return svg`<text class="annotation-text" text-anchor="middle"
          x=${at.x + (note.offset?.x ?? 0)} y=${at.y + (note.offset?.y ?? -6)}
          style=${note.fill ? `fill:${note.fill}` : ''}>${note.text}</text>`;
  return svg`${
    note.leader === false
      ? nothing
      : svg`<line class="leader" style="stroke:${stroke}" x1=${at.x} y1=${at.y}
                x2=${box!.x + box!.width / 2} y2=${box!.y + box!.height}></line>`
  }<rect class="callout-box" x=${box!.x} y=${box!.y} width=${box!.width} height=${box!.height}
          rx="3" style="stroke:${stroke}"></rect>
        <text class="annotation-text" text-anchor="middle" x=${box!.x + box!.width / 2}
          y=${box!.y + 13}>${note.text}</text>`;
}

/** Renders a rectangle, ellipse, line or arrow between two anchors. */
function renderNoteShape(
  g: Geometry,
  note: WarBarChartAnnotation,
  stroke: string,
) {
  const a = computePoint(g, note.start ?? note.anchor);
  const b = computePoint(g, note.end);
  if (!a || !b) return undefined;
  const style = `stroke:${stroke};fill:${note.fill ?? 'none'}`;
  const x = Math.min(a.x, b.x);
  const y = Math.min(a.y, b.y);
  const width = Math.abs(a.x - b.x);
  const height = Math.abs(a.y - b.y);
  if (note.type === 'rect')
    return svg`<rect class="shape" style=${style} x=${x} y=${y} width=${width} height=${height}></rect>`;
  if (note.type === 'ellipse')
    return svg`<ellipse class="shape" style=${style} cx=${x + width / 2} cy=${y + height / 2}
          rx=${width / 2} ry=${height / 2}></ellipse>`;
  const angle = Math.atan2(b.y - a.y, b.x - a.x);
  const wing = (turn: number) =>
    `${b.x - 8 * Math.cos(angle + turn)},${b.y - 8 * Math.sin(angle + turn)}`;
  const head = note.arrowHead ?? note.type === 'arrow';
  return svg`<line class="shape" style=${style} x1=${a.x} y1=${a.y} x2=${b.x} y2=${b.y}></line>${
    head
      ? svg`<polygon class="arrow-head" style="fill:${stroke}"
                points="${b.x},${b.y} ${wing(0.45)} ${wing(-0.45)}"></polygon>`
      : nothing
  }`;
}

/** Renders one annotation with its pointer handlers. */
function renderNote(
  g: Geometry,
  note: WarBarChartAnnotation,
  box: Box | undefined,
  handlers: Handlers,
) {
  const stroke = note.stroke ?? 'var(--war-color-on-surface)';
  let body: unknown;
  if (note.type === 'text' || note.type === 'callout') {
    const at = computePoint(g, note.anchor);
    if (!at) return nothing;
    body = renderNoteText(note, at, box, stroke);
  } else {
    body = renderNoteShape(g, note, stroke);
    if (body === undefined) return nothing;
  }
  return svg`<g class="annotation ${note.draggable ? 'draggable' : ''} ${
    note.interactive === false ? 'passive' : ''
  }" data-ref=${note.id}
      @pointerdown=${(e: PointerEvent) => handlers.down('annotation', note.id, e)}
      @pointerenter=${() => handlers.act('annotation', note.id, 'hover')}
      @click=${(e: Event) => {
        e.stopPropagation();
        handlers.act('annotation', note.id, 'click');
      }}
      @dblclick=${(e: Event) => {
        e.stopPropagation();
        handlers.edit(note.id);
      }}>${note.tooltip ? renderSvgTitle(note.tooltip) : nothing}${body}</g>`;
}

/** Renders the annotations, higher callouts first. */
export function renderAnnotations(
  g: Geometry,
  annotations: WarBarChartAnnotation[],
  options: WarBarChartAnnotationOptions,
  handlers: Handlers,
) {
  const callouts = annotations.filter((a) => a.type === 'callout');
  const boxes = computeCalloutBoxes(g, callouts, options);
  // Higher callouts first, so their leaders pass behind the lower boxes.
  const height = (note: WarBarChartAnnotation) =>
    boxes[callouts.indexOf(note)]?.y ?? Infinity;
  return [...annotations]
    .sort((a, b) => height(a) - height(b))
    .map((note) =>
      renderNote(g, note, boxes[callouts.indexOf(note)], handlers),
    );
}
