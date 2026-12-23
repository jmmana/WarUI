import type { WarRadarChartIndicator } from './radar-chart-types.js';
import { niceTicks } from '../bar-chart/bar-chart-layout.js';
import { position, polarPoint, smoothClosed } from './radar-math.js';
import { linePath } from '../sparkline/sparkline-core.js';
import { type SVGTemplateResult, svg, nothing } from 'lit';
import { getRadarChartHost } from './radar-chart-host.js';
import { RadarChartBaseData } from './radar-chart-base-data.js';

/** Extent, angles and polygon geometry of the radar chart. */
export abstract class RadarChartBaseGeometry extends RadarChartBaseData {
  private extent(axis: WarRadarChartIndicator): [number, number] {
    const host = getRadarChartHost(this);
    const own = this.marks.filter((m) => m.label === axis.name);
    // With no per-axis limits all axes share one scale.
    const pool = host.scaling === 'minmax' ? own : this.marks;
    const totals = host.stacked
      ? host.axes.map((a) =>
          this.marks
            .filter((m) => m.label === a.name)
            .reduce((s, m) => s + m.value, 0),
        )
      : pool.map((m) => m.value);
    const data = totals.length ? totals : [0];
    const low = host.option('min', host.min, Math.min(0, ...data));
    const high = host.option('max', host.max, Math.max(...data));
    const nice = niceTicks(low, high, host.option('rings', host.rings, 4));
    return [
      axis.min ?? (axis.levels ? 0 : low),
      axis.max ??
        (axis.levels
          ? axis.levels.length - 1
          : host.max === undefined
            ? Math.max(high, nice.at(-1)!)
            : high),
    ];
  }


  /** Distance from the centre, 0 to 1, of a value on an axis. */
  private fraction(axis: WarRadarChartIndicator, value: number): number {
    const host = getRadarChartHost(this);
    if (host.scaling === 'share') return value / 100;
    const [low, high] = this.extent(axis);
    return position(value, low, high, axis.scale, axis.inverted);
  }


  private angle(index: number): number {
    const host = getRadarChartHost(this);
    const sign = host.counterClockwise !== (this.direction === 'rtl') ? -1 : 1;
    return host.startAngle + (sign * index * 360) / host.axes.length;
  }


  private point(index: number, fraction: number): [number, number] {
    const host = getRadarChartHost(this);
    const [cx, cy, r] = host.centre;
    return polarPoint(cx, cy, r * Math.max(0, fraction), this.angle(index));
  }


  private outline(points: [number, number][]): string {
    const host = getRadarChartHost(this);
    return host.curve === 'smooth'
      ? smoothClosed(points)
      : `${linePath(points)}Z`;
  }


  private polygon(
    values: (number | null)[],
    color: string,
    options: { fill?: boolean; dashed?: boolean; part?: string },
  ): SVGTemplateResult {
    const host = getRadarChartHost(this);
    const points = values.flatMap((v, i) =>
      v === null ? [] : [this.point(i, this.fraction(host.axes[i]!, v))],
    );
    const broken = host.nullHandling === 'gap' && values.includes(null);
    let d = this.outline(points);
    if (broken) {
      // Draw only the edges between neighbouring axes that both have values.
      d = values
        .map((v, i) => {
          const j = (i + 1) % values.length;
          const w = values[j]!;
          return v === null || w === null
            ? ''
            : linePath([
                this.point(i, this.fraction(host.axes[i]!, v)),
                this.point(j, this.fraction(host.axes[j]!, w)),
              ]);
        })
        .join('');
    }
    const fill = options.fill === false || broken ? 'none' : color;
    return svg`<path part=${options.part ?? 'series'} aria-hidden="true" d=${d}
      fill=${fill} fill-opacity=${host.fillOpacity} stroke=${color} stroke-width="var(--war-chart-line-width, 2px)" stroke-dasharray=${options.dashed ? '5 4' : nothing}></path>`;
  }
}
