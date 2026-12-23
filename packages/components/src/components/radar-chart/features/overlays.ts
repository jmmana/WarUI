/** Zones, range band, comparison ghosts, average, references and notes of the radar chart. */
import { renderSvgTitle } from '../../../base/svg-title.js';
import { svg, type SVGTemplateResult } from 'lit';
import { field } from '../../chart-kit/chart-element.js';
import type { WarChartMark } from '../../chart-kit/chart-types.js';
import type { RadarChartHost } from '../radar-chart-host.js';
import { closed } from '../radar-chart-presets.js';
import type { WarRadarChartSeries } from '../radar-chart-types.js';

/** The ring polygon at a distance from the centre. */
function getRingPath(host: RadarChartHost, f: number): string {
  return closed(host.axes.map((_, i) => host.point(i, f)));
}

/** Draws the shaded zones between two values of the first axis. */
export function renderZones(host: RadarChartHost): SVGTemplateResult[] {
  return (host.zones ?? []).map((zone) => {
    const first = host.axes[0]!;
    const a = host.fraction(first, zone.from);
    const b = host.fraction(first, zone.to);
    return svg`<path part="zone" fill-rule="evenodd" d="${getRingPath(host, b)}${a > 0 ? getRingPath(host, a) : ''}" fill="${zone.color}" opacity="0.15">${renderSvgTitle(zone.label ?? '')}</path>`;
  });
}

/** Shades between the lowest and highest series on each axis. */
export function renderRange(host: RadarChartHost, marks: WarChartMark[], shown: string[]): SVGTemplateResult[] {
  if (!(host.range && shown.length > 1)) return [];
  const edge = (pick: (...v: number[]) => number) =>
    closed(
      host.axes.map((axis, i) => {
        const values = marks
          .filter((m) => m.label === axis.name)
          .map((m) => m.value);
        return host.point(i, host.fraction(axis, pick(...values)));
      }),
    );
  return [
    svg`<path part="range" fill-rule="evenodd" d="${edge(Math.max)}${edge(Math.min)}" fill="var(--war-color-on-surface)" opacity="0.12"></path>`,
  ];
}

/** Draws the comparison ghost of every shown series. */
function renderGhosts(host: RadarChartHost, marks: WarChartMark[], shown: string[]): SVGTemplateResult[] {
  if (!host.compareData) return [];
  return shown.flatMap((name) => {
    const own = marks.find((m) => m.series === name);
    if (!own) return [];
    const values = host.axes.map(
      (a) => host.compareValue({ ...own, label: a.name }) ?? null,
    );
    return [
      host.polygon(values, own.color, { fill: false, dashed: true, part: 'ghost' }),
    ];
  });
}

/** Draws the comparison ghosts, the average and the reference polygons. */
export function renderOverlays(host: RadarChartHost, marks: WarChartMark[], shown: string[]): SVGTemplateResult[] {
  const out = renderGhosts(host, marks, shown);
  if (host.average && shown.length) {
    const means = host.axes.map((a) => {
      const own = marks.filter((m) => m.label === a.name);
      return own.reduce((s, m) => s + m.value, 0) / (own.length || 1);
    });
    out.push(
      host.polygon(means, 'var(--war-color-on-surface)', {
        fill: false,
        dashed: true,
        part: 'average',
      }),
    );
  }
  for (const reference of host.references ?? [])
    out.push(
      host.polygon(
        host.axes.map((a, i) => host.readValue(reference, a, i)),
        reference.color ?? 'var(--war-color-danger)',
        { fill: false, dashed: true, part: 'reference' },
      ),
    );
  return out;
}

/** Draws each note beside its axis. */
export function renderAnnotations(host: RadarChartHost): SVGTemplateResult[] {
  return (host.annotations ?? []).flatMap((note) => {
    const i = host.axes.findIndex((a) => a.name === note.axis);
    if (i < 0) return [];
    const [x, y] = host.point(i, 0.6);
    return [
      svg`<text part="annotation" x=${x} y=${y} text-anchor="middle" paint-order="stroke" stroke="var(--war-color-surface)" stroke-width="3px">${note.text}</text>`,
    ];
  });
}

/** The value of a mark in `compareData`, given as series or as records. */
export function getComparedValue(host: RadarChartHost, mark: WarChartMark): number | undefined {
  if (!host.compareData) return undefined;
  const list = host.compareData as WarRadarChartSeries[];
  const own = field(list[0], 'values')
    ? (list.find((s) => s.name === mark.series) ?? list[0]!)
    : {
        name: '',
        values: Object.fromEntries(
          host.readRecords(list).map((m) => [m.label, m.value]),
        ),
      };
  const index = host.axes.findIndex((a) => a.name === mark.label);
  return host.readValue(own, host.axes[index]!, index) ?? undefined;
}
