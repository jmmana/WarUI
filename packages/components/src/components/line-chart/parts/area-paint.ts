/** Paint of a fill: theme colour, pattern, threshold or gradient, and its defs. */
import { svg } from 'lit';
import { devWarn } from '../../../base/dev-warn.js';
import { valueStops, type Domain } from '../line-chart-core.js';
import type { ResolvedSeries } from '../line-chart-core-types.js';
import type {
  LineArea,
  LineGradient,
  LinePattern,
} from '../features/line-chart-area.js';

/** What a paint needs to know about the drawing. */
export interface PaintContext {
  gid: string;
  dom: Domain;
  at: (value: number) => number;
  top: number;
  ph: number;
  left?: number;
  pw?: number;
}

const SHAPES: Record<string, (s: number, w: number, c: string) => unknown> = {
  dots: (s, _, c) =>
    svg`<circle cx=${s / 2} cy=${s / 2} r=${s / 5} fill=${c}></circle>`,
  lines: (s, w, c) =>
    svg`<path d=${`M0 ${s / 2}H${s}`} stroke=${c} stroke-width=${w}></path>`,
  vertical: (s, w, c) =>
    svg`<path d=${`M${s / 2} 0V${s}`} stroke=${c} stroke-width=${w}></path>`,
  cross: (s, w, c) =>
    svg`<path d=${`M0 ${s}L${s} 0M0 0L${s} ${s}`} stroke=${c} stroke-width=${w}></path>`,
  hatch: (s, w, c) =>
    svg`<path d=${`M0 ${s}L${s} 0`} stroke=${c} stroke-width=${w}></path>`,
};

/** Path data only: digits, commands and separators, so no markup gets in. */
const PATH_DATA = /^\s*[Mm][MmLlHhVvCcSsQqTtAaZz\d\s,.eE+-]*$/;

/** The `<pattern>` of one fill. */
function renderPattern(id: string, given: LinePattern, fill: string) {
  const size = Math.max(2, given.size ?? 8);
  const color = given.color ?? fill;
  const width = given.strokeWidth ?? (given.type === 'cross' ? 1 : 1.5);
  let body = SHAPES[given.type ?? 'hatch'] ?? SHAPES['hatch']!;
  if (given.custom !== undefined)
    body = () =>
      svg`<path d=${given.custom} stroke=${color} stroke-width=${width} fill="none"></path>`;
  const back = given.background
    ? svg`<rect width=${size} height=${size} fill=${given.background}></rect>`
    : '';
  return svg`<pattern id=${id} patternUnits="userSpaceOnUse" width=${size} height=${size} patternTransform=${`rotate(${given.angle ?? 0})`}>${back}${body(size, width, color)}</pattern>`;
}

type Stop = NonNullable<LineGradient['stops']>[number];

/** The stops of a gradient: given ones sorted, or two from `from` and `to`. */
function getStops(g: LineGradient, fill: string, c: PaintContext): Stop[] {
  const count = g.stops?.length ?? 0;
  if (count >= 2 && count <= 16) {
    const isValue = g.units === 'value';
    return g
      .stops!.map((stop) => ({
        ...stop,
        offset: isValue
          ? (c.at(stop.value ?? 0) - c.top) / c.ph
          : (stop.offset ?? 0),
      }))
      .sort((a, b) => a.offset - b.offset);
  }
  return [
    { offset: 0, color: g.from ?? fill, opacity: g.fromOpacity ?? 0.7 },
    {
      offset: 1,
      color: g.to ?? fill,
      opacity: g.toOpacity ?? 0,
    },
  ];
}

/**
 * The line a gradient runs along: across the fill itself (`series`), the plot
 * (`plot`) or at the heights of its values (`value`). The angle is clockwise
 * from bottom to top.
 */
function getVector(g: LineGradient, c: PaintContext) {
  const turn = ((g.angle ?? 180) * Math.PI) / 180;
  const dx = Math.sin(turn) / 2;
  // On a reversed axis the baseline is at the other end.
  const dy = (-Math.cos(turn) / 2) * (c.dom.reverse ? -1 : 1);
  const round = (v: number) => Math.round(v * 1000) / 1000;
  const [x1, y1, x2, y2] = [0.5 - dx, 0.5 - dy, 0.5 + dx, 0.5 + dy].map(round);
  if (g.units === 'value')
    return {
      units: 'userSpaceOnUse',
      x1: 0,
      y1: c.top,
      x2: 0,
      y2: c.top + c.ph,
    };
  if (g.units !== 'plot') return { units: 'objectBoundingBox', x1, y1, x2, y2 };
  const [left, width] = [c.left ?? 0, c.pw ?? 0];
  return {
    units: 'userSpaceOnUse',
    x1: left + x1! * width,
    y1: c.top + y1! * c.ph,
    x2: left + x2! * width,
    y2: c.top + y2! * c.ph,
  };
}

/** The `<linearGradient>` of one fill. */
function renderGradient(
  id: string,
  g: LineGradient,
  fill: string,
  c: PaintContext,
) {
  const v = getVector(g, c);
  return svg`<linearGradient id=${id} gradientUnits=${v.units} x1=${v.x1} y1=${v.y1} x2=${v.x2} y2=${v.y2}>${getStops(g, fill, c).map((t) => svg`<stop offset=${t.offset} stop-color=${t.color} stop-opacity=${t.opacity ?? 1}></stop>`)}</linearGradient>`;
}

/** The colour of a fill with no option: the theme tokens, then the series. */
export function getThemeColor(s: ResolvedSeries, color?: string): string {
  if (color ?? s.explicitColor) return color ?? s.explicitColor!;
  const n = s.slot + 1;
  return `var(--war-line-area-color-${n}, var(--war-linechart-area-${n}, ${s.color}))`;
}

/** Fill paint of an area (colour, pattern, threshold or gradient) and the defs it needs. */
export function resolveAreaPaint(
  s: ResolvedSeries,
  a: LineArea,
  c: PaintContext,
) {
  const color = a.color ?? s.color;
  const { gid, dom, top, ph } = c;
  const fill = getThemeColor(s, a.color);
  const isBadPath =
    typeof a.pattern === 'object' &&
    a.pattern.custom !== undefined &&
    !PATH_DATA.test(a.pattern.custom);
  const stops = typeof a.gradient === 'object' && a.gradient.stops;
  const isBadStops =
    stops && stops.length && (stops.length < 2 || stops.length > 16);
  // What cannot be drawn leaves a solid fill.
  if (isBadPath || isBadStops) {
    devWarn(
      'war-line-chart',
      isBadPath
        ? 'a custom pattern is not SVG path data.'
        : 'a gradient takes 2 to 16 stops; not used.',
    );
    return { fill, defs: '' };
  }
  if (a.pattern) {
    const id = `${gid}-pat`;
    const given =
      typeof a.pattern === 'string' ? { type: a.pattern } : a.pattern;
    return { fill: `url(#${id})`, defs: renderPattern(id, given, color) };
  }
  if (typeof a.threshold === 'object') {
    const stops = valueStops({ threshold: a.threshold }, dom) ?? [];
    const defs = svg`<linearGradient id=${`${gid}-th`} gradientUnits="userSpaceOnUse" x1="0" x2="0" y1=${top} y2=${top + ph}>${stops.map((g) => svg`<stop offset=${g.offset} stop-color=${g.color}></stop>`)}</linearGradient>`;
    return { fill: `url(#${gid}-th)`, defs };
  }
  if (a.gradient) {
    const g = a.gradient === true ? {} : a.gradient;
    const id = `${gid}-fill`;
    return { fill: `url(#${id})`, defs: renderGradient(id, g, color, c) };
  }
  return { fill, defs: '' };
}
