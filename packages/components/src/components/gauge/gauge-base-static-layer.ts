import type { WarGaugeGeometry } from './gauge-geometry.js';
import { svg, nothing } from 'lit';
import { getGaugeHost } from './gauge-host.js';
import { GaugeBaseCanvas } from './gauge-base-canvas.js';

/** Track, ticks, ranges and markers layer of the gauge. */
export abstract class GaugeBaseStaticLayer extends GaugeBaseCanvas {
  /** Track, range bands, guides and ticks: redrawn only when they change. @exception default-path */
  private staticLayer(g: WarGaugeGeometry) {
    const out: unknown[] = [];
    this.renderGridRings(g, out);
    this.renderTrack(g, out);
    this.renderRangeBands(g, out);
    this.renderTicks(g, out);
    return out;
  }

  private renderGridRings(g: WarGaugeGeometry, out: unknown[]) {
    const host = getGaugeHost(this);
    if (host.showGridRings && !g.linear)
      for (let i = 1; i <= host.gridRingCount; i++)
        if (host.canvasDraw)
          host.scene.push({
            k: 'circle',
            part: 'ring-guide',
            x: 0,
            y: 0,
            r: (g.inner * i) / (host.gridRingCount + 1),
          });
        else
          out.push(
            svg`<circle part="ring-guide" r=${(g.inner * i) / (host.gridRingCount + 1)}></circle>`,
          );
  }

  private renderTrack(g: WarGaugeGeometry, out: unknown[]) {
    const host = getGaugeHost(this);
    const cap = host.corner(g.thickness);
    const segments = host.option('segments');
    if (host.showTrack && !segments && !host.rings) {
      const color = host.trackUrl ? `url(#${host.trackUrl})` : host.trackColor;
      if (host.canvasDraw)
        host.scene.push({
          k: 'path',
          part: 'track',
          d: g.band(0, 1, g.inner, g.outer, cap),
          color: host.trackColor,
        });
      else
        out.push(
          svg`<path part="track" d=${g.band(0, 1, g.inner, g.outer, cap)} style=${
            `${color ? `fill:${color};` : ''}${host.trackShadow ? 'filter:drop-shadow(0 2px 2px color-mix(in srgb, var(--war-color-on-surface) 40%, transparent))' : ''}` ||
            nothing
          }></path>`,
        );
    }
  }

  private renderRangeBands(g: WarGaugeGeometry, out: unknown[]) {
    const host = getGaugeHost(this);
    for (const range of host.ranges ?? []) {
      if (host.rangeMode === 'fill') break;
      const band = host.rangeMode === 'band' && !g.linear;
      const o0 = band ? g.outer + 2 : g.inner;
      const o1 = band ? g.outer + 6 : g.outer;
      const d = g.band(host.ratio(range.start), host.ratio(range.end), o0, o1);
      const color = range.color ?? 'var(--war-color-secondary)';
      out.push(host.path('range', d, color));
      if (range.pattern && range.pattern !== 'none')
        out.push(host.path('pattern', d, `url(#${host.uid}-${range.pattern})`));
    }
  }

  private renderTicks(g: WarGaugeGeometry, out: unknown[]) {
    const host = getGaugeHost(this);
    const { min, max } = host.domain;
    const interval = host.option('majorTickInterval');
    if (interval && interval > 0 && (max - min) / interval <= 200) {
      const position = host.option('tickPosition');
      const minor = host.option('minorTicksPerInterval');
      const base = g.linear
        ? g.thickness
        : position === 'inside'
          ? g.inner
          : g.outer;
      const sign = !g.linear && position === 'inside' ? -1 : 1;
      const line = (value: number, length: number, kind: string) => {
        const r = host.ratio(value);
        const from = position === 'cross' ? base - length / 2 : base + sign * 1;
        const [x1, y1] = g.point(r, from);
        const [x2, y2] = g.point(r, from + sign * length);
        if (host.canvasDraw) {
          host.scene.push({ k: 'line', part: kind, x1, y1, x2, y2 });
          return nothing;
        }
        return svg`<line part="tick ${kind}" x1=${x1} y1=${y1} x2=${x2} y2=${y2}></line>`;
      };
      let previous: [number, number] | undefined;
      const count = Math.floor((max - min) / interval + 1e-9);
      for (let i = 0; i <= count; i++) {
        const value = min + i * interval;
        // A full circle would draw the last tick on top of the first.
        const closes =
          !g.linear && i === count && Math.abs(g.angle(1) - g.angle(0)) >= 360;
        if (!closes) out.push(line(value, host.majorTickLength, 'major'));
        for (let m = 1; m <= minor && i < count; m++)
          out.push(
            line(
              value + (interval * m) / (minor + 1),
              host.minorTickLength,
              'minor',
            ),
          );
        if (!host.option('showTickLabels') || closes) continue;
        previous =
          this.renderTickLabel(g, out, value, base, sign, previous) ?? previous;
      }
    }
  }

  private renderTickLabel(
    g: WarGaugeGeometry,
    out: unknown[],
    value: number,
    base: number,
    sign: number,
    previous: [number, number] | undefined,
  ): [number, number] | undefined {
    const host = getGaugeHost(this);
    const r = host.ratio(value);
    const distance =
      base +
      sign * (host.majorTickLength + host.tickLabelOffset) +
      (g.linear ? 2 : 0);
    const [x, y] = g.point(r, distance);
    if (
      host.hideOverlappingLabels &&
      previous &&
      Math.hypot(x - previous[0], y - previous[1]) < 18
    )
      return undefined;
    const turn = g.linear
      ? 0
      : host.tickLabelOrientation === 'tangential'
        ? g.angle(r)
        : host.tickLabelOrientation === 'radial'
          ? g.angle(r) - 90
          : 0;
    if (host.canvasDraw)
      host.scene.push({
        k: 'text',
        x,
        y,
        text: host.format(value),
        rotate: turn,
      });
    else
      out.push(
        svg`<text part="tick-label" x=${x} y=${y} text-anchor="middle" dominant-baseline="middle" transform=${turn ? `rotate(${turn} ${x} ${y})` : nothing}>${host.format(value)}</text>`,
      );
    return [x, y];
  }
}
