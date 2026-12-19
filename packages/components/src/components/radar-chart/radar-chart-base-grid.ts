import { type SVGTemplateResult, svg } from 'lit';
import { closed } from './radar-chart-presets.js';
import { cssomText } from '../../base/cssom-style.js';
import type { WarRadarChartIndicator } from './radar-chart-types.js';
import { placeLabels, polarPoint } from './radar-math.js';
import { linePath } from '../sparkline/sparkline-core.js';
import { seriesColor } from '../chart-kit/chart-element.js';
import { getRadarChartHost } from './radar-chart-host.js';
import { RadarChartBaseGeometry } from './radar-chart-base-geometry.js';

/** Rings, spokes and axis labels of the radar chart. */
export abstract class RadarChartBaseGrid extends RadarChartBaseGeometry {
  private gridLayer(): SVGTemplateResult[] {
    const host = getRadarChartHost(this);
    const count = host.option('rings', host.rings, 4);
    const shared =
      host.scaling === 'none' &&
      host.axes.every(
        (a) => a.min === undefined && a.max === undefined && !a.levels,
      );
    return [
      ...this.renderZones(),
      ...this.renderRings(count),
      ...(shared ? this.renderTicks(count) : []),
      ...this.renderAxes(shared),
      ...this.renderAxisGroups(),
    ];
  }

  /** Draws the shaded zones between two values of the first axis. */
  private renderZones(): SVGTemplateResult[] {
    const host = getRadarChartHost(this);
    const out: SVGTemplateResult[] = [];
    const ring = (f: number) =>
      closed(host.axes.map((_, i) => host.point(i, f)));
    for (const zone of host.zones ?? []) {
      const first = host.axes[0]!;
      const a = host.fraction(first, zone.from);
      const b = host.fraction(first, zone.to);
      out.push(
        svg`<path part="zone" fill-rule="evenodd" d="${ring(b)}${a > 0 ? ring(a) : ''}" fill="${zone.color}" opacity="0.15"><title>${zone.label ?? ''}</title></path>`,
      );
    }
    return out;
  }

  /** Draws the circle and polygon rings, shaded in bands when asked. */
  private renderRings(count: number): SVGTemplateResult[] {
    const host = getRadarChartHost(this);
    const [cx, cy, r] = host.centre;
    const grid = host.option('grid', host.grid, 'polygon');
    const out: SVGTemplateResult[] = [];
    const ring = (f: number) =>
      closed(host.axes.map((_, i) => host.point(i, f)));
    for (let i = count; i > 0; i--) {
      const f = i / count;
      const shade =
        host.bands && i % 2
          ? 'fill:var(--war-color-border);fill-opacity:0.2'
          : 'fill:none';
      if (grid !== 'polygon')
        out.push(
          svg`<circle part="grid" class="grid-line" cx=${cx} cy=${cy} r=${r * f} style=${cssomText(shade)}></circle>`,
        );
      if (grid !== 'circle')
        out.push(
          svg`<path part="grid" class="grid-line" d=${ring(f)} style=${cssomText(shade)}></path>`,
        );
    }
    return out;
  }

  /** Writes the value of each ring next to the first spoke. */
  private renderTicks(count: number): SVGTemplateResult[] {
    const host = getRadarChartHost(this);
    const out: SVGTemplateResult[] = [];
    const [low, high] = host.extent(host.axes[0]!);
    for (let i = 1; i <= count; i++) {
      const [x, y] = host.point(0, i / count);
      out.push(
        svg`<text part="tick" aria-hidden="true" x=${x + 3} y=${y + 10} opacity="0.75" font-size="0.85em">${host.axisText(host.axes[0]!, Math.round((low + ((high - low) * i) / count) * 100) / 100)}</text>`,
      );
    }
    return out;
  }

  /** Formats the range shown after an axis name; empty on a shared scale. */
  private formatAxisEnds(axis: WarRadarChartIndicator, shared: boolean): string {
    const host = getRadarChartHost(this);
    return shared
      ? ''
      : axis.levels
        ? ` (${axis.levels.at(-1)})`
        : ` (${host.axisText(axis, host.extent(axis)[axis.inverted ? 0 : 1])})`;
  }

  /** Moves, wraps or hides axis labels that would overlap, by axis name. */
  private computeLabelSlots(shared: boolean) {
    const host = getRadarChartHost(this);
    const [cx, cy, r] = host.centre;
    if (!host.avoidOverlap) return undefined;
    return new Map(
      placeLabels(
        host.axes.map((axis, i) => {
          const [lx, ly] = polarPoint(cx, cy, r + 14, host.angle(i));
          const width = `${axis.name}${this.formatAxisEnds(axis, shared)}`.length * 7;
          const side = Math.abs(lx - cx) < 4 ? 0 : lx > cx ? 1 : -1;
          const lean =
            side === 0 ? 0 : side > 0 === (this.direction === 'ltr') ? 1 : -1;
          return {
            id: axis.name,
            x: lx + (lean * width) / 2,
            y: ly,
            width,
            height: 14,
            priority: host.axisPriority?.[axis.name] ?? 0,
          };
        }),
      ).map((p) => [p.id, p]),
    );
  }

  /** Draws the spokes and the axis labels. */
  private renderAxes(shared: boolean): SVGTemplateResult[] {
    const host = getRadarChartHost(this);
    const [cx, cy, r] = host.centre;
    const out: SVGTemplateResult[] = [];
    const placed = this.computeLabelSlots(shared);
    host.axes.forEach((axis, i) => {
      const [x, y] = host.point(i, 1);
      const [lx, home] = polarPoint(cx, cy, r + 14, host.angle(i));
      const spot = placed?.get(axis.name);
      const ly = spot ? spot.y : home;
      const side = Math.abs(lx - cx) < 4 ? 0 : lx > cx ? 1 : -1;
      const anchor =
        side === 0
          ? 'middle'
          : side > 0 === (this.direction === 'ltr')
            ? 'start'
            : 'end';
      const ends = this.formatAxisEnds(axis, shared);
      if (!host.noSpokes)
        out.push(
          svg`<line part="grid" class="grid-line" x1=${cx} y1=${cy} x2=${x} y2=${y}></line>`,
        );
      if (spot?.hidden) {
        out.push(
          svg`<g part="axis-label axis-label-hidden" data-axis=${axis.name} cursor="pointer"><circle cx=${lx} cy=${home} r="3" fill="currentColor"><title>${axis.name}${ends}</title></circle></g>`,
        );
        return;
      }
      out.push(svg`<g part="axis-label" data-axis=${axis.name} cursor="pointer">
        ${axis.icon ? svg`<image href=${axis.icon} x=${lx - 8} y=${ly - 22} width="16" height="16"></image>` : ''}
        <text x=${lx} y=${ly + 4} text-anchor=${anchor}>${axis.name}${ends}</text></g>`);
    });
    return out;
  }

  /** Draws a coloured arc outside the labels for each run of axes in one group. */
  private renderAxisGroups(): SVGTemplateResult[] {
    const host = getRadarChartHost(this);
    const [cx, cy, r] = host.centre;
    const out: SVGTemplateResult[] = [];
    const groups = new Map<string, number[]>();
    host.axes.forEach((a, i) => {
      if (a.group) groups.set(a.group, [...(groups.get(a.group) ?? []), i]);
    });
    [...groups].forEach(([name, indexes], at) => {
      const half = 180 / host.axes.length - 2;
      const from = host.angle(indexes[0]!);
      const to = host.angle(indexes.at(-1)!);
      const points = Array.from({ length: 25 }, (_, k) =>
        polarPoint(
          cx,
          cy,
          r + 4,
          Math.min(from, to) -
            half +
            ((Math.abs(to - from) + 2 * half) * k) / 24,
        ),
      );
      out.push(
        svg`<path part="axis-group" d=${linePath(points)} fill="none" stroke="${seriesColor(at + 2)}" stroke-width="4"><title>${name}</title></path>`,
      );
    });
    return out;
  }
}
