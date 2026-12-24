/** In-between shapes of two fill paths, for the fill transitions of `war-line-chart`. No DOM. */
import { getExtent } from '../../../base/get-extent.js';

type Point = [number, number];

/** Points per outline when two shapes have to be resampled. */
const SAMPLES = 96;
const CURVE_STEPS = 8;

const format = (value: number): string => String(Math.round(value * 100) / 100);

/** The point of a cubic curve at `t`. */
function getCurvePoint(p: Point[], t: number): Point {
  const u = 1 - t;
  const mix = (i: 0 | 1) =>
    u * u * u * p[0]![i] +
    3 * u * u * t * p[1]![i] +
    3 * u * t * t * p[2]![i] +
    t * t * t * p[3]![i];
  return [mix(0), mix(1)];
}

/** Adds the points one path command draws. */
function applyCommand(out: Point[], command: string, values: number[]): void {
  const last = out.at(-1) ?? [0, 0];
  if (command === 'H') out.push([values[0]!, last[1]]);
  else if (command === 'V') out.push([last[0], values[0]!]);
  else if (command === 'C') {
    const control: Point[] = [
      last,
      [values[0]!, values[1]!],
      [values[2]!, values[3]!],
      [values[4]!, values[5]!],
    ];
    for (let i = 1; i <= CURVE_STEPS; i++)
      out.push(getCurvePoint(control, i / CURVE_STEPS));
  } else if (values.length) out.push([values[0]!, values[1]!]);
}

/** The outlines of a path made of M, L, H, V, C and Z, as points. */
function parseOutlines(d: string): Point[][] {
  return d
    .split('M')
    .filter(Boolean)
    .map((part) => {
      const out: Point[] = [];
      for (const [, command = 'M', body = ''] of `M${part}`.matchAll(
        /([MLHVC])([^MLHVCZ]*)/g,
      ))
        applyCommand(out, command, body.trim().split(/\s+/).map(Number));
      out.push(out[0]!);
      return out;
    });
}

/** The points one unbroken path draws, curves taken as short straight pieces. */
export function getPathPoints(d: string): { x: number; y: number }[] {
  return (parseOutlines(d)[0] ?? []).slice(0, -1).map(([x, y]) => ({ x, y }));
}

/** The lowest line a shape reaches. */
function getFloor(d: string): number {
  return getExtent(
    parseOutlines(d).flatMap((outline) => outline.map(([, y]) => y)),
  )[1];
}

/**
 * The same shape pressed onto its lowest line, command for command: where a new
 * fill grows from. `H` keeps its x, `V` is a y, the rest alternate x and y.
 */
export function createFlatShape(d: string): string {
  const floor = format(getFloor(d));
  return d.replace(
    /([MLVC])([^MLHVCZ]*)/g,
    (_, command: string, body: string) => {
      let index = 0;
      return (
        command +
        body.replace(/-?\d*\.?\d+/g, (value) =>
          command === 'V' || index++ % 2 ? floor : value,
        )
      );
    },
  );
}

/** `SAMPLES` points evenly spread along an outline. */
function getSamples(outline: Point[]): Point[] {
  const lengths = [0];
  for (let i = 1; i < outline.length; i++) {
    const [x, y] = outline[i]!;
    const [px, py] = outline[i - 1]!;
    lengths.push(lengths[i - 1]! + Math.hypot(x - px, y - py));
  }
  const total = lengths.at(-1)!;
  let at = 1;
  return Array.from({ length: SAMPLES }, (_, i): Point => {
    const wanted = (total * i) / SAMPLES;
    while (at < outline.length - 1 && lengths[at]! < wanted) at++;
    const from = outline[at - 1] ?? outline[0]!;
    const to = outline[at] ?? from;
    const span = lengths[at]! - lengths[at - 1]! || 1;
    const t = (wanted - lengths[at - 1]!) / span || 0;
    return [from[0] + (to[0] - from[0]) * t, from[1] + (to[1] - from[1]) * t];
  });
}

/** The path as letters and numbers, to tell whether two can be mixed as they are. */
function parseTokens(d: string): { letters: string; values: number[] } {
  return {
    letters: d.replace(/[-\d.\s]+/g, ' '),
    values: (d.match(/-?\d*\.?\d+/g) ?? []).map(Number),
  };
}

/** The shape between `from` and `to` at a share of the way; at 1 it is `to` itself. */
export function createBlend(
  from: string,
  to: string,
): (share: number) => string {
  const a = parseTokens(from);
  const b = parseTokens(to);
  const mix = (x: number, y: number, t: number) => format(x + (y - x) * t);
  if (a.letters === b.letters)
    return (share) => {
      if (share >= 1) return to;
      let i = 0;
      return to.replace(/-?\d*\.?\d+/g, () =>
        mix(a.values[i]!, b.values[i++]!, share),
      );
    };
  const starts = parseOutlines(from).map(getSamples);
  const ends = parseOutlines(to).map(getSamples);
  const count = Math.max(starts.length, ends.length);
  return (share) => {
    if (share >= 1) return to;
    return Array.from({ length: count }, (_, k) => {
      // A gap that opens or closes splits from, or joins, the last outline.
      const s = starts[k] ?? starts.at(-1) ?? ends[k]!;
      const e = ends[k] ?? ends.at(-1) ?? s;
      const points = e.map(
        (p, i) => `${mix(s[i]![0], p[0], share)} ${mix(s[i]![1], p[1], share)}`,
      );
      return `M${points.join('L')}Z`;
    }).join('');
  };
}
