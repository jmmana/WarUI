/** Draws the category axis of `war-bar-chart`: labels, tick marks, band lines and level labels. */
import { renderSvgTitle } from '../../base/svg-title.js';
import { nothing, svg } from 'lit';

import { LINE } from './bar-chart-axis-metrics.js';
import type { AxisContext } from './bar-chart-axis.js';
import { renderGroup } from './bar-chart-axis-levels.js';

import { renderMark } from './bar-chart-axis-frame.js';

import type { AxisFrame } from './bar-chart-axis-frame.js';

interface LabelParts {
  i: number;
  name: string;
  full: string;
  x: number;
  y: number;
  turn: number;
  anchor: string;
  state: string;
  tab: unknown;
  role: unknown;
  clipped: boolean;
  button: boolean;
  content: unknown;
  custom: unknown;
}

/** Computes the position and anchor of the label of one category. */
function computeLabelPlace(f: AxisFrame, i: number, lineCount: number) {
  const { c, edge, outward } = f;
  const { horizontal, end, plan } = c;
  const row = i % plan.rows;
  const x = horizontal ? edge + outward * 6 : f.at(i);
  const y = horizontal
    ? f.at(i) - ((lineCount - 1) * LINE) / 2
    : end
      ? edge - 6 - (lineCount - 1 + row * lineCount) * LINE
      : edge + 16 + row * lineCount * LINE;
  const turn = plan.rotation;
  const anchor = horizontal
    ? outward > 0
      ? 'start'
      : 'end'
    : turn < 0
      ? 'end'
      : turn > 0
        ? 'start'
        : 'middle';
  return { x, y, turn, anchor, row };
}

/** Computes the class list of a label and whether it is active. */
function computeLabelState(c: AxisContext, name: string, i: number) {
  const { axis } = c;
  const active = c.hovered === i || c.selected.has(i);
  const dim =
    axis.dimOthers &&
    (c.hovered !== undefined || c.selected.size > 0) &&
    !active;
  const state = `category-tick ${c.movable ? 'movable' : ''} ${
    c.picked === name ? 'picked' : ''
  } ${axis.highlightOnHover && active ? 'active' : ''} ${dim ? 'faded' : ''} ${
    axis.interactive ? 'interactive' : ''
  }`;
  return { state, active };
}

/** Calls the custom label renderer, ignoring errors it throws. */
function resolveCustomLabel(
  c: AxisContext,
  parts: { name: string; full: string; i: number; active: boolean },
): unknown {
  if (!c.axis.render) return undefined;
  try {
    return c.axis.render({
      category: parts.name,
      text: parts.full,
      index: parts.i,
      band: c.band,
      active: parts.active,
    });
  } catch {
    return undefined;
  }
}

/** Renders the label text node, or the group of a custom label. */
function renderLabelNode(c: AxisContext, p: LabelParts) {
  const { axis } = c;
  const { x, y, name, full, i, state, tab, role, turn, anchor } = p;
  if (p.custom !== undefined)
    return svg`<g class=${state} part="tick" data-category=${name}
          data-index=${i} tabindex=${tab} role=${role}
          aria-label=${p.button ? full : nothing}
          transform="translate(${x} ${y})" text-anchor=${anchor}>${p.custom}</g>`;
  return svg`<text class=${state} part="tick" data-category=${name}
          data-index=${i} tabindex=${tab} role=${role} x=${x} y=${y}
          transform=${turn ? `rotate(${turn} ${x} ${y})` : nothing}
          text-anchor=${anchor}
          aria-label=${p.clipped ? full : nothing}
          dominant-baseline=${c.horizontal ? 'middle' : 'auto'}>${
            p.clipped && axis.labels?.tooltip !== false
              ? renderSvgTitle(full)
              : nothing
          }${p.content}</text>`;
}

/** Wraps a label node with the pointer, keyboard and focus handlers. */
function renderLabelGroup(
  c: AxisContext,
  name: string,
  i: number,
  node: unknown,
) {
  return svg`<g
      @pointerdown=${(e: PointerEvent) => c.drag(name, e)}
      @keydown=${(e: KeyboardEvent) => c.key(i, e)}
      @click=${() => c.emit('click', i)}
      @pointerenter=${() => c.emit('hover', i)}
      @focusin=${() => c.emit('focus', i)}>${node}</g>`;
}

/** Renders the line that joins a staggered label to the axis. */
function renderStaggerLine(
  f: AxisFrame,
  i: number,
  place: { y: number; row: number },
) {
  if (!f.c.axis.staggerLines || !place.row) return nothing;
  return renderMark(
    f,
    f.at(i),
    f.edge,
    place.y - f.outward * LINE,
    'axis stagger-line',
  );
}

/** Computes the tab index of a label: roving for interactive, fixed for movable. */
function computeLabelTab(c: AxisContext, i: number) {
  if (c.movable) return 0;
  if (!c.axis.interactive) return nothing;
  return i === c.focused ? 0 : -1;
}

/** Renders the label of one category with its handlers. */
function renderLabel(f: AxisFrame, i: number) {
  const { c } = f;
  const { axis, plan } = c;
  if (c.skip(i) || plan.hidden.has(i)) return nothing;
  const name = c.names[i]!;
  const full = c.texts[i]!;
  const lines = plan.lines[i]!;
  const place = computeLabelPlace(f, i, lines.length);
  const { state, active } = computeLabelState(c, name, i);
  let custom = resolveCustomLabel(c, { name, full, i, active });
  // Text is drawn like a default label; SVG ignores bare text in a group.
  let own = lines;
  if (typeof custom === 'string') {
    own = [custom];
    custom = undefined;
  }
  const { x, y } = place;
  const stagger = renderStaggerLine(f, i, place);
  const button = c.movable || axis.interactive;
  const tab = computeLabelTab(c, i);
  const content =
    custom === undefined
      ? own.map(
          (line, n) => svg`<tspan x=${x} dy=${n ? LINE : 0}>${line}</tspan>`,
        )
      : nothing;
  const parts: LabelParts = {
    i,
    name,
    full,
    x,
    y,
    turn: place.turn,
    anchor: place.anchor,
    state,
    tab,
    role: button ? 'button' : nothing,
    clipped: lines.join(' ') !== full,
    button: Boolean(button),
    content,
    custom,
  };
  return svg`${stagger}${renderLabelGroup(c, name, i, renderLabelNode(c, parts))}`;
}

/** Computes the positions of the tick marks and band lines. */
function computeMarks(c: AxisContext, at: (i: number) => number): number[] {
  // `between` draws the edges of the bands, one more mark than categories.
  const centres = c.names.map((_, i) => at(i)).sort((a, b) => a - b);
  return c.axis.ticks === 'between' && centres.length
    ? [...centres, centres.at(-1)! + c.band].map((v) => v - c.band / 2)
    : centres;
}

/** Position of the labels, tick marks, band lines and level labels. */
export function renderCategoryAxis(c: AxisContext) {
  const { axis, plan, plot, horizontal, end } = c;
  const edge = horizontal
    ? end
      ? plot.x + plot.width
      : plot.x
    : end
      ? plot.y
      : plot.y + plot.height;
  const outward = horizontal === end ? 1 : -1;
  const at = (i: number) => c.bandStart(i) + c.band / 2;
  const f: AxisFrame = { c, edge, outward, at };
  const size = axis.tickSize ?? (axis.ticks ? 4 : 0);
  const marks = computeMarks(c, at);
  const depth = horizontal
    ? Math.min(axis.maxWidth ?? Infinity, 80)
    : plan.height;
  return svg`${
    axis.gridLines
      ? marks.map((v) =>
          renderMark(
            f,
            v,
            horizontal ? plot.x : plot.y,
            horizontal ? plot.x + plot.width : plot.y + plot.height,
            'grid-line category-grid',
          ),
        )
      : nothing
  }${
    size > 0
      ? marks.map((v) =>
          renderMark(f, v, edge, edge + outward * size, 'axis category-mark'),
        )
      : nothing
  }${
    axis.line
      ? svg`<line class="axis category-line"
          x1=${horizontal ? edge : plot.x} x2=${horizontal ? edge : plot.x + plot.width}
          y1=${horizontal ? plot.y : edge} y2=${horizontal ? plot.y + plot.height : edge}></line>`
      : nothing
  }${c.names.map((_, i) => renderLabel(f, i))}${c.groups.map((g) => renderGroup(f, g, depth))}`;
}
