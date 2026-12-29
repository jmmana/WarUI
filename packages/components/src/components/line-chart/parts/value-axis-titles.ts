/** Where the axis titles go and the room they and the tick marks need. */
import { nothing, svg } from 'lit';
import type { LineChartHost } from '../line-chart-host.js';
import type { LineScene } from '../line-chart-scene.js';
import type { WarLineChartAxisTitle } from '../line-chart-types.js';
import { getDomain } from '../line-chart-point-data.js';
import { getYLabel } from '../line-chart-label-text.js';
import { getTickReach, getTickSize } from './value-axis-axes.js';
import { getTitle, getTitleLines } from './value-axis-title-text.js';
import { getMovedRoom, setPlainPosition } from './value-axis-position.js';
import { isAxisMoved } from './value-axis-sides.js';

const LINE_HEIGHT = 14;
/** Room the plot box already leaves for the labels of the second axis. */
const SECOND_AXIS_ROOM = 52;

/** Extra space around the plot and the extra gap of each row of labels. */
export interface AxisRoom {
  left: number;
  right: number;
  top: number;
  bottom: number;
  y: number;
  y2: number;
  x: number;
}

/** The gap the tick marks and `labels.padding` put before the labels of an axis. */
function getLabelGap(axis: LineChartHost['yAxis']): number {
  if (!axis) return 0;
  const reach = getTickReach(axis, getTickSize(axis)).out;
  return reach + (axis.labels?.padding ?? 0);
}

/** The thickness of a title written along or above its axis. */
function getThickness(
  title: WarLineChartAxisTitle | undefined,
  length: number,
): number {
  if (!title) return 0;
  const lines = getTitleLines(title, length).length;
  return lines * LINE_HEIGHT + 4 + (title.offset ?? 0);
}

/** Extra width the labels of the second axis need. */
function getSecondLabelRoom(chart: LineChartHost): number {
  const domain = getDomain(chart, 'y2');
  const texts = domain.ticks.map((t, i) => getYLabel(chart, t, i, domain));
  const length = texts.reduce((n, t) => Math.max(n, t.length), 0);
  return Math.max(0, Math.ceil(length * 6.6) + 14 - SECOND_AXIS_ROOM);
}

/** The room the titles and tick marks take from a chart `width` by `height`. */
export function getAxisRoom(
  chart: LineChartHost,
  width: number,
  height: number,
): AxisRoom {
  const isKept = chart.y2Axis?.keepWhenEmpty;
  const hasSecond = chart.resolved.series.some(
    (s) => (s.visible || isKept) && s.axis === 'y2',
  );
  const first = getTitle(chart.yAxis?.title);
  const second = hasSecond ? getTitle(chart.y2Axis?.title) : undefined;
  const y = getLabelGap(chart.yAxis);
  const y2 = hasSecond ? getLabelGap(chart.y2Axis) : 0;
  const x = getLabelGap(chart.xAxis as LineChartHost['yAxis']);
  const side = (title: WarLineChartAxisTitle | undefined) =>
    title?.rotation === 0 ? 0 : getThickness(title, height - 60);
  const above = (title: WarLineChartAxisTitle | undefined) =>
    title?.rotation === 0 ? getThickness(title, width / 2) : 0;
  const room = {
    left: y + side(first),
    right: y2 + side(second) + (hasSecond ? getSecondLabelRoom(chart) : 0),
    top: Math.max(above(first), above(second)),
    bottom: x + getThickness(getTitle(chart.xAxis?.title), width - 80),
    y,
    y2,
    x,
  };
  if (isAxisMoved(chart)) return getMovedRoom(chart, room, hasSecond);
  setPlainPosition(chart);
  return room;
}

/** The colour of the first visible series of an axis, for `colorLink`. */
export function getLinkedStyle(chart: LineChartHost, axis: 'y' | 'y2') {
  const options = axis === 'y' ? chart.yAxis : chart.y2Axis;
  const first = chart.resolved.series.find((s) => s.visible && s.axis === axis);
  return options?.colorLink && first ? `fill:${first.color}` : nothing;
}

/** A title as text lines. */
function renderText(
  title: WarLineChartAxisTitle,
  length: number,
  place: { x: number; y: number; anchor: string; turn: number; name: string },
) {
  const { x, y, anchor, turn, name } = place;
  const lines = getTitleLines(title, length);
  const style = [
    title.color && `fill:${title.color}`,
    title.fontSize !== undefined && `font-size:${title.fontSize}px`,
  ]
    .filter(Boolean)
    .join(';');
  return svg`<text class=${name} x=${x} y=${y} text-anchor=${anchor} transform=${turn ? `rotate(${turn} ${x} ${y})` : nothing} style=${style || nothing}>${lines.map(
    (line, i) =>
      svg`<tspan class=${line.isSubtitle ? 'axis-subtitle' : ''} x=${x} dy=${i ? LINE_HEIGHT : 0}>${line.text}</tspan>`,
  )}</text>`;
}

/** Position along an axis from `start` to `end` and the matching anchor. */
function getAlignment(
  align: WarLineChartAxisTitle['align'],
  start: number,
  end: number,
  isBackward: boolean,
): { pos: number; anchor: string } {
  if (align === 'start')
    return { pos: start, anchor: isBackward ? 'end' : 'start' };
  if (align === 'end')
    return { pos: end, anchor: isBackward ? 'start' : 'end' };
  return { pos: (start + end) / 2, anchor: 'middle' };
}

/** The title of a value axis. */
export function renderValueTitle(
  scene: LineScene,
  title: WarLineChartAxisTitle,
  isEnd: boolean,
  inset = 0,
) {
  const { top, ph, pw, width } = scene;
  const turn = title.rotation ?? (isEnd ? 90 : -90);
  // Turned by 90 the letters rise towards the edge: they need their height.
  const edge = turn === 90 ? 12 : 6;
  const x = isEnd ? width - edge - inset : 10 + inset;
  if (title.rotation === 0) {
    const lines = getTitleLines(title, width / 2).length;
    return renderText(title, width / 2, {
      x: isEnd ? width - 4 - inset : 4 + inset,
      y: top - 8 - (lines - 1) * LINE_HEIGHT,
      anchor: isEnd ? 'end' : 'start',
      turn: 0,
      name: 'axis-title',
    });
  }
  // Turned by -90 the text reads upwards, so its end is at the top.
  const { pos, anchor } = getAlignment(
    title.align,
    top + ph,
    top,
    turn === 90 && pw > 0,
  );
  return renderText(title, ph, {
    x,
    y: pos,
    anchor,
    turn,
    name: 'axis-title',
  });
}

/** The title of the category axis. */
export function renderCategoryTitle(scene: LineScene) {
  const title = getTitle(scene.chart.xAxis?.title);
  if (!title) return nothing;
  const { left, pw, height } = scene;
  const isTop = scene.chart.xAxis?.position === 'top';
  const { pos, anchor } = getAlignment(title.align, left, left + pw, false);
  const lines = getTitleLines(title, pw).length;
  return renderText(title, pw, {
    x: pos,
    y: isTop ? LINE_HEIGHT : height - 4 - (lines - 1) * LINE_HEIGHT,
    anchor,
    turn: 0,
    name: 'axis-title axis-title-x',
  });
}
