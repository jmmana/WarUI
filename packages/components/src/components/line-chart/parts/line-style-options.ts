/** Checks and completes the stroke options of the resolved series; downloaded when a line style is set. */
import { devWarn } from '../../../base/dev-warn.js';
import type {
  LineDash,
  LineSeriesOptions,
  LineStroke,
  ResolvedSeries,
} from '../line-chart-core-types.js';
import type { LineChartHost } from '../line-chart-host.js';
import { dashArray } from '../line-chart-path-text.js';

/** Dash patterns given to series without one by `accessibility.autoDashPatterns`, in slot order. */
export const AUTO_DASHES: LineDash[] = [
  'solid',
  'dashed',
  'dotted',
  'dashDot',
  [12, 4],
  [2, 2, 8, 2],
  [16, 4, 4, 4],
  [8, 8],
];

const PRESETS = ['solid', 'dashed', 'dotted', 'dashDot'];
const SEGMENT_KEYS = ['color', 'width', 'dash'];

/** Reports a rejected option in development. */
function handleRejected(series: ResolvedSeries, message: string): void {
  devWarn('war-line-chart', `series "${series.id}": ${message}`);
}

/** A finite number from 0 up, or undefined with a warning. */
function getCheckedSize(
  s: ResolvedSeries,
  name: string,
  value: unknown,
): number | undefined {
  if (value === undefined) return undefined;
  if (typeof value === 'number' && Number.isFinite(value) && value >= 0)
    return value;
  handleRejected(s, `${name} must be a number from 0 up; using the default.`);
  return undefined;
}

/** A value kept inside 0 to 1. */
function getClampedUnit(value: number): number {
  return Math.min(1, Math.max(0, value));
}

/** A preset name or a list of lengths; anything else draws solid. */
function getCheckedDash(
  s: ResolvedSeries,
  dash: LineDash | undefined,
): LineDash | undefined {
  if (dash === undefined) return undefined;
  const isValid = Array.isArray(dash)
    ? dash.every((n) => Number.isFinite(n) && n >= 0) && dash.some((n) => n > 0)
    : PRESETS.includes(dash);
  if (isValid) return dash;
  handleRejected(s, 'invalid dash pattern; drawing a solid line.');
  return 'solid';
}

/** The dash pattern, multiplied by half the width when `dashScaleWithWidth` is set. */
function getScaledDash(stroke: LineStroke): LineDash | undefined {
  if (!stroke.dashScaleWithWidth || !stroke.dash) return stroke.dash;
  const factor = (stroke.width ?? 2) / 2;
  const list = dashArray(stroke.dash);
  return list ? list.split(/[\s,]+/).map((n) => Number(n) * factor) : 'solid';
}

/** Wraps `segment`: one call per segment, known keys only, and an error never breaks the line. */
function getGuardedSegment(
  s: ResolvedSeries,
  segment: NonNullable<LineStroke['segment']>,
): NonNullable<LineStroke['segment']> {
  const seen = new Map<string, ReturnType<typeof segment>>();
  const warned = new Set<string>();
  return (from, to) => {
    const key = `${from.index}:${from.value}:${to.index}:${to.value}`;
    if (seen.has(key)) return seen.get(key);
    let out: ReturnType<typeof segment>;
    try {
      out = segment(from, to);
    } catch (error) {
      if (!warned.has(''))
        handleRejected(s, `segment() failed: ${String(error)}`);
      warned.add('');
    }
    for (const name of Object.keys(out ?? {}))
      if (!SEGMENT_KEYS.includes(name) && !warned.has(name)) {
        warned.add(name);
        handleRejected(s, `segment() key "${name}" is ignored.`);
      }
    seen.set(key, out);
    return out;
  };
}

/** Warns when two bands cover the same values; the first one listed keeps them. */
function handleBandOverlap(s: ResolvedSeries, stroke: LineStroke): void {
  const list = stroke.bands ?? [];
  const overlaps = list.some((a, i) =>
    list
      .slice(i + 1)
      .some(
        (b) =>
          (a.from ?? -Infinity) < (b.to ?? Infinity) &&
          (b.from ?? -Infinity) < (a.to ?? Infinity),
      ),
  );
  const winner = stroke.composeStyles ? 'later' : 'first';
  if (overlaps)
    handleRejected(s, `bands overlap; the ${winner} one listed wins.`);
}

/** Warns about tension outside 0 to 1, or set on a curve that ignores it. */
function applyTension(s: ResolvedSeries, def: LineSeriesOptions | undefined) {
  if (def?.tension === undefined) return;
  if (s.curve !== 'cardinal')
    handleRejected(s, 'tension is ignored unless curve is "cardinal".');
  else if (!(s.tension >= 0 && s.tension <= 1)) {
    handleRejected(s, 'tension must be from 0 to 1.');
    s.tension = getClampedUnit(Number.isFinite(s.tension) ? s.tension : 0);
  }
}

/** Falls back to the palette when the browser does not accept a series colour. */
function applyColor(s: ResolvedSeries): void {
  const color = s.explicitColor;
  if (!color || typeof CSS === 'undefined' || CSS.supports('color', color))
    return;
  handleRejected(s, `"${color}" is not a colour; using the palette.`);
  s.color = `var(--war-linechart-series-${Math.max(0, s.slot) + 1})`;
  s.explicitColor = undefined;
}

/** The animation of a dash flow: one dash pattern per cycle, so it never jumps. */
function getFlowStyle({ flow, dash }: LineStroke): string {
  const lengths = (dashArray(dash) ?? '').split(/[\s,]+/).map(Number);
  const sum = lengths.reduce((a, b) => a + b, 0);
  if (!flow || !sum) return '';
  // Whole patterns, about 20 px of them, per cycle.
  const pattern = lengths.length % 2 ? sum * 2 : sum;
  const period = Math.max(1, Math.round(20 / pattern)) * pattern;
  const { speed, direction } = typeof flow === 'object' ? flow : {};
  const pace = speed && speed > 0 ? speed : 20;
  return `;--war-linechart-flow:${-period};animation-duration:${period / pace}s;animation-direction:${direction === 'backward' ? 'reverse' : 'normal'}`;
}

/** The stroke of one series: chart defaults first, then its own, each value checked. */
function getStroke(
  chart: LineChartHost,
  s: ResolvedSeries,
  own: LineStroke,
): LineStroke {
  const stroke: LineStroke = { ...chart.stroke, ...own };
  stroke.width = getCheckedSize(s, 'width', stroke.width);
  stroke.miterLimit = getCheckedSize(s, 'miterLimit', stroke.miterLimit);
  if (stroke.opacity !== undefined)
    stroke.opacity = Number.isFinite(stroke.opacity)
      ? getClampedUnit(stroke.opacity)
      : undefined;
  stroke.dash = getCheckedDash(s, stroke.dash);
  if (!stroke.dash && chart.accessibility?.autoDashPatterns)
    stroke.dash = AUTO_DASHES[Math.max(0, s.slot) % AUTO_DASHES.length];
  stroke.dash = getScaledDash(stroke);
  if (stroke.gradient)
    stroke.gradient = [...stroke.gradient].sort((a, b) => a.offset - b.offset);
  if (stroke.segment) stroke.segment = getGuardedSegment(s, stroke.segment);
  handleBandOverlap(s, stroke);
  // A rounded join would blunt the corners a crisp step line is after.
  if (stroke.crisp && s.curve.startsWith('step')) stroke.join = 'miter';
  stroke.flowStyle = getFlowStyle(stroke);
  return stroke;
}

/** Replaces the stroke options of every resolved series with checked ones. */
export function applyLineStyle(chart: LineChartHost): void {
  const defs = Array.isArray(chart.series) ? chart.series : [];
  chart.resolved.series.forEach((s, i) => {
    const def = defs[i];
    s.stroke = getStroke(chart, s, def?.stroke ?? {});
    applyTension(s, def);
    applyColor(s);
  });
}
