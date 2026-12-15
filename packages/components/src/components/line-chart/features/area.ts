import { nothing, svg } from 'lit';
import {
  readField,
  toNumber,
  valueStops,
  type Domain,
  type Resolved,
  type ResolvedSeries,
  type XY,
} from '../line-chart-core.js';
import {
  areaBaseline,
  areaPath,
  bandEdges,
  signedPolygons,
  type LineBand,
} from '../line-chart-area.js';

/** What the area module reads from the chart. */
export interface AreaHost {
  resolved: Resolved;
}

/** The chart's drawing helpers for one series. */
export interface FillContext {
  mk: (vals: readonly (number | null | undefined)[]) => (XY | null)[];
  topPts: (XY | null)[];
  tops: Map<string, (number | null)[]>;
  gid: string;
  dom: Domain;
  at: (value: number) => number;
  top: number;
  ph: number;
}

/** The edges of a band, read from the series datums. */
export function bandOf(host: AreaHost, s: ResolvedSeries, b: LineBand) {
  return bandEdges(
    b,
    s.points.map((p) => p?.datum),
    (d: unknown, field: string) => toNumber(readField(d, field)),
    s.points.map((p) => p?.value ?? null),
  );
}

/** Values the area baselines and bands add to the value domain. */
export function domainValues(host: AreaHost, s: ResolvedSeries, values: number[]): void {
  if (s.area && (s.area.baseline === undefined || s.area.baseline === 'zero'))
    values.push(0);
  if (typeof s.area?.baseline === 'number') values.push(s.area.baseline);
  for (const b of s.bands) {
    const e = bandOf(host, s, b);
    for (const v of [...e.low, ...e.high]) if (v !== null) values.push(v);
  }
}

/** The area and band paths of one series on one layer. */
export function fills(
  host: AreaHost,
  s: ResolvedSeries,
  layer: 'below' | 'above',
  c: FillContext,
): unknown[] {
  const { mk, topPts, tops, gid, dom, at, top, ph } = c;
  const parts: unknown[] = [];
  const a = s.area;
  if (a && (a.layer ?? 'below') === layer) {
    const o = a.range;
    const cut = (pts: ReturnType<typeof mk>) =>
      o ? pts.map((p, i) => (i >= o[0] && i <= o[1] ? p : null)) : pts;
    const other = a.between
      ? host.resolved.series.find((t) => t.id === a.between)
      : undefined;
    const otherPts = other
      ? mk(other.points.map((p, i) => tops.get(other.id)?.[i] ?? p?.value))
      : undefined;
    const base = at(areaBaseline(a.baseline, dom));
    const bottom =
      otherPts ?? topPts.map((p) => (p ? { x: p.x, y: base } : null));
    const fillColor = a.color ?? s.color;
    const opts = { tension: s.tension, clamp: s.clamp };
    const common = `area ${s.id}`;
    const defs: unknown[] = [];
    let fill = `var(--war-linechart-area-${s.slot + 1}, ${fillColor})`;
    if (a.pattern) {
      const pid = `${gid}-pat`;
      const body =
        a.pattern === 'dots'
          ? svg`<circle cx="4" cy="4" r="1.5" fill=${fillColor}></circle>`
          : a.pattern === 'lines'
            ? svg`<path d="M0 4H8" stroke=${fillColor} stroke-width="1.5"></path>`
            : a.pattern === 'cross'
              ? svg`<path d="M0 8L8 0M0 0L8 8" stroke=${fillColor} stroke-width="1"></path>`
              : svg`<path d="M0 8L8 0" stroke=${fillColor} stroke-width="1.5"></path>`;
      defs.push(
        svg`<pattern id=${pid} patternUnits="userSpaceOnUse" width="8" height="8">${body}</pattern>`,
      );
      fill = `url(#${pid})`;
    } else if (a.threshold) {
      const st = valueStops({ threshold: a.threshold }, dom) ?? [];
      defs.push(
        svg`<linearGradient id=${`${gid}-th`} gradientUnits="userSpaceOnUse" x1="0" x2="0" y1=${top} y2=${top + ph}>${st.map((g) => svg`<stop offset=${g.offset} stop-color=${g.color}></stop>`)}</linearGradient>`,
      );
      fill = `url(#${gid}-th)`;
    } else if (a.gradient) {
      const g = a.gradient === true ? {} : a.gradient;
      const rad = (((g.angle ?? 90) - 90) * Math.PI) / 180;
      const x2 = 0.5 + Math.sin(rad) / 2;
      const y2 = 0.5 + Math.cos(rad) / 2;
      const stops = g.stops ?? [
        { offset: 0, color: fillColor },
        { offset: 1, color: fillColor },
      ];
      defs.push(
        svg`<linearGradient id=${`${gid}-fill`} x1=${1 - x2} y1=${1 - y2} x2=${x2} y2=${y2}>${stops.map((t, i) => svg`<stop offset=${t.offset} stop-color=${t.color} stop-opacity=${g.stops ? nothing : i === 0 ? 0.7 : 0}></stop>`)}</linearGradient>`,
      );
      fill = `url(#${gid}-fill)`;
    }
    const opacity = a.opacity ?? (a.gradient || a.pattern ? 1 : 0.2);
    if (a.signed && otherPts) {
      const polys = signedPolygons(cut(topPts), cut(otherPts));
      parts.push(
        svg`<path class="area signed" data-side="above" d=${polys.above} fill=${a.signed.above} fill-opacity=${opacity}></path><path class="area signed" data-side="below" d=${polys.below} fill=${a.signed.below} fill-opacity=${opacity}></path>`,
      );
    } else {
      const d = areaPath(
        cut(topPts),
        cut(bottom),
        s.curve,
        s.missing === 'connect',
        opts,
      );
      parts.push(
        svg`${defs}<path class=${common} part="area" d=${d} fill=${fill} fill-opacity=${opacity}></path>`,
      );
    }
  }
  if (layer === 'below')
    for (const [bi, b] of s.bands.entries()) {
      const e = bandOf(host, s, b);
      const d = areaPath(
        mk(e.high),
        mk(e.low),
        s.curve,
        s.missing === 'connect',
        {},
      );
      parts.push(
        svg`<path class="band" part="band" data-band=${bi} d=${d} fill=${b.color ?? s.color} fill-opacity=${b.opacity ?? 0.15}></path>`,
      );
    }
  return parts;
}
