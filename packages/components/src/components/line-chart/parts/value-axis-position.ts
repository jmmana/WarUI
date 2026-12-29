/**
 * `position` and `offset` of the axes. The plain chart draws each axis on its
 * usual side; this part asks for the room of the new side and moves the groups.
 */
import type { LineChartHost } from '../line-chart-host.js';
import type { LineScene } from '../line-chart-scene.js';
import { getDomain } from '../line-chart-point-data.js';
import { getYLabel } from '../line-chart-label-text.js';
import { getAxisOffset, isAxisOnRight } from './value-axis-sides.js';

/** Room a plain chart leaves below the plot, above it, and beside it. */
const BELOW = 26;
const ABOVE = 12;
const BESIDE = 16;
const SECOND = 52;
const CHAR_WIDTH = 6.6;

/** The room the titles and tick marks take before any axis is moved. */
export interface PlainRoom {
  left: number;
  right: number;
  top: number;
  bottom: number;
  y: number;
  y2: number;
  x: number;
}

/** How wide each value axis stands, and the side it is on. */
export interface AxisBlocks {
  first: number;
  second: number;
  isFirstRight: boolean;
  isSecondRight: boolean;
}

const blocks = new WeakMap<LineChartHost, AxisBlocks>();
const rules = new WeakMap<LineChartHost, string>();

/** The widths of the value axes as last measured; undefined on a plain chart. */
export function getAxisBlocks(chart: LineChartHost): AxisBlocks | undefined {
  return blocks.get(chart);
}

/** The rules that move the axis groups of the last draw. */
export function getPositionRules(chart: LineChartHost): string {
  return rules.get(chart) ?? '';
}

/** Forgets the sides of a chart whose axes are back where they were. */
export function setPlainPosition(chart: LineChartHost): void {
  blocks.delete(chart);
}

/** The width of the first axis, as the plot box counts it. */
function getFirstWidth(chart: LineChartHost): number {
  const domain = getDomain(chart);
  const length = domain.ticks.reduce((longest, tick, index) => {
    const text = getYLabel(chart, tick, index, domain, chart.yAxis?.labels);
    return Math.max(longest, text.length);
  }, 0);
  return Math.max(36, Math.ceil(length * CHAR_WIDTH) + 14);
}

/** The left and right room for value axes standing on their asked sides. */
function getSideRoom(
  chart: LineChartHost,
  room: PlainRoom,
  hasSecond: boolean,
) {
  const width = getFirstWidth(chart);
  // `room.left` and `room.right` already hold the titles, ticks and labels.
  const first = width + room.left + getAxisOffset(chart.yAxis?.offset);
  const second = hasSecond
    ? SECOND + room.right + getAxisOffset(chart.y2Axis?.offset)
    : 0;
  const isFirstRight = isAxisOnRight(chart, 'y');
  const isSecondRight = isAxisOnRight(chart, 'y2');
  blocks.set(chart, { first, second, isFirstRight, isSecondRight });
  const sum = (isRight: boolean) =>
    (isFirstRight === isRight ? first : 0) +
    (isSecondRight === isRight ? second : 0);
  return {
    left: Math.max(sum(false), BESIDE) - width,
    right: Math.max(sum(true), BESIDE) - (hasSecond ? SECOND : BESIDE),
  };
}

/** Moves the room of the plot to the sides the axes stand on. */
export function getMovedRoom(
  chart: LineChartHost,
  room: PlainRoom,
  hasSecond: boolean,
): PlainRoom {
  const sides = getSideRoom(chart, room, hasSecond);
  const offset = getAxisOffset(chart.xAxis?.offset);
  if (chart.xAxis?.position !== 'top')
    return { ...room, ...sides, bottom: room.bottom + offset };
  return {
    ...room,
    ...sides,
    top: room.top + BELOW - ABOVE + room.bottom + offset,
    bottom: ABOVE - BELOW,
  };
}

/** The height the labels of the category axis take beyond one straight row. */
function getExtraHeight(scene: LineScene): number {
  if (scene.layout) return scene.layout.height - 14;
  const radians = (Math.abs(scene.rot) * Math.PI) / 180;
  return scene.rot ? Math.ceil(scene.xLen * 6.4 * Math.sin(radians)) : 0;
}

/** Moves the plot down, so that the labels of a top axis have their height. */
function applyTopAxis(scene: LineScene): void {
  const extra = getExtraHeight(scene);
  if (!extra) return;
  scene.top += extra;
  // The same scales, lower: importing their builder would split the first load.
  const lower = (scale: (value: number) => number) => (value: number) =>
    scale(value) + extra;
  scene.yAt = lower(scene.yAt);
  scene.yAt2 = lower(scene.yAt2);
  scene.chart.plotBox = { ...scene.chart.plotBox, top: scene.top };
}

/** A group moved by `x` and `y`, its axis line by `lineX` and `lineY` more. */
function formatMove(
  name: string,
  [x, y]: [number, number],
  [lineX, lineY]: [number, number] = [0, 0],
): string {
  return `.${name}{transform:translate(${x}px,${y}px)}.${name} .axis-line{transform:translate(${lineX}px,${lineY}px)}`;
}

/** The rules of the two value axes. */
function getValueRules(scene: LineScene, held: AxisBlocks): string[] {
  const { pw, gaps, chart } = scene;
  const first = getAxisOffset(chart.yAxis?.offset);
  const own = getAxisOffset(chart.y2Axis?.offset);
  // On the same side the second axis stands outside the first.
  const isShared = held.isFirstRight === held.isSecondRight;
  const second = isShared ? own + held.first : own;
  // From the left of the plot to the same distance right of it, and back.
  const across = 16 + 2 * gaps.y;
  const back = 12 + 2 * gaps.y2;
  return [
    held.isFirstRight
      ? `${formatMove('axis-y', [pw + across + first, 0], [-across, 0])}.axis-y text{text-anchor:start}`
      : formatMove('axis-y', [-first, 0]),
    held.isSecondRight
      ? formatMove('axis-y2', [second, 0])
      : `${formatMove('axis-y2', [-pw - back - second, 0], [back, 0])}.axis-y2 text{text-anchor:end}`,
  ];
}

/** The rule of the category axis. */
function getCategoryRules(scene: LineScene): string {
  const { ph, gaps, rot, chart, layout } = scene;
  const offset = getAxisOffset(chart.xAxis?.offset);
  if (chart.xAxis?.position !== 'top') return formatMove('axis-x', [0, offset]);
  // From the labels under the plot to the same distance above it.
  const back = (rot ? 20 : 24) + 2 * gaps.x;
  const lines = layout ? layout.height - 14 : 0;
  const move = formatMove(
    'axis-x',
    [0, -(ph + back + offset + lines)],
    [0, back + lines],
  );
  if (!rot) return move;
  const anchor = rot < 0 ? 'start' : 'end';
  return `${move}.axis-x text{text-anchor:${anchor}}`;
}

/** Moves the plot and writes the rules that put each axis on its side. */
export function applyPosition(scene: LineScene): void {
  const { chart } = scene;
  const held = blocks.get(chart);
  if (!held) return void rules.delete(chart);
  if (chart.xAxis?.position === 'top') applyTopAxis(scene);
  const list = [...getValueRules(scene, held), getCategoryRules(scene)];
  rules.set(chart, list.join(''));
}
