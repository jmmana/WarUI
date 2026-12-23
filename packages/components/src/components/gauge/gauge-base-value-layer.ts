import { renderSvgTitle } from '../../base/svg-title.js';
import type { WarGaugeGeometry } from './gauge-geometry.js';
import { svg, nothing } from 'lit';
import { getGaugeHost } from './gauge-host.js';
import { GaugeBaseStaticLayer } from './gauge-base-static-layer.js';

/** Fill, needle, thumb and value layer of the gauge. */
export abstract class GaugeBaseValueLayer extends GaugeBaseStaticLayer {
  private valueLayer(g: WarGaugeGeometry) {
    const host = getGaugeHost(this);
    const shown = host.shown;
    const to = host.ratio(shown);
    const from =
      host.originValue === undefined ? 0 : host.ratio(host.originValue);
    const cap = host.corner(g.thickness);
    const rangeColor =
      host.rangeMode === 'fill' ? host.rangeOf(shown)?.color : undefined;
    const color = host.fillUrl
      ? `url(#${host.fillUrl})`
      : (rangeColor ??
        (host.gradientStops?.length && host.gradientMode === 'value'
          ? host.mix(to)
          : undefined));
    const out: unknown[] = [];
    if (host.loading) {
      return [
        g.linear
          ? host.path('fill', g.band(0.35, 0.65, g.inner, g.outer, cap))
          : svg`<g class="busy">${host.path('fill', g.band(0, 0.25, g.inner, g.outer, cap))}</g>`,
      ];
    }
    if (host.value === null || host.error) return out;
    if (host.rings) {
      this.renderRings(g, out);
      return out;
    }
    this.renderFill(g, out, to, from, color);
    this.renderSubValue(g, out);
    this.renderMarkers(g, out);
    this.renderPeak(g, out);
    this.renderOverflow(g, out);
    this.renderNeedle(g, out, to);
    this.renderThumb(g, out, to);
    return out;
  }

  private renderRings(g: WarGaugeGeometry, out: unknown[]) {
    const host = getGaugeHost(this);
    const rings = host.rings ?? [];
    const width =
      (g.outer - g.inner + 30 - host.ringGap * (rings.length - 1)) /
      rings.length;
    rings.forEach((ring, i) => {
      const o1 = g.outer - i * (width + host.ringGap);
      out.push(
        host.path('track', g.band(0, 1, o1 - width, o1)),
        host.path(
          'fill ring',
          g.band(0, host.ratio(ring.value), o1 - width, o1, host.corner(width)),
          ring.color,
        ),
      );
    });
  }

  private renderFill(
    g: WarGaugeGeometry,
    out: unknown[],
    to: number,
    from: number,
    color: string | undefined,
  ) {
    const host = getGaugeHost(this);
    const cap = host.corner(g.thickness);
    const segments = host.option('segments');
    if (segments > 0) this.renderSegments(g, out, to, color);
    else if (host.gradientStops?.length && host.gradientMode === 'arc')
      this.renderArcGradient(g, out, to);
    else {
      let [a, b] = [Math.min(from, to), Math.max(from, to)];
      if (host.option('capStyle') === 'square' && b > a) {
        const extend = g.thickness / 2 / (g.linear ? 200 : g.outer * 4.7);
        a = Math.max(0, a - extend);
        b = Math.min(1, b + extend);
      }
      out.push(host.path('fill', g.band(a, b, g.inner, g.outer, cap), color));
    }
  }

  private renderSegments(
    g: WarGaugeGeometry,
    out: unknown[],
    to: number,
    color: string | undefined,
  ) {
    const host = getGaugeHost(this);
    const segments = host.option('segments');
    const gap = host.segmentGap / (g.linear ? 200 : 270);
    for (let i = 0; i < segments; i++) {
      const a = i / segments + (i ? gap / 2 : 0);
      const b = (i + 1) / segments - (i < segments - 1 ? gap / 2 : 0);
      const lit = to >= (i + 1) / segments - 1e-6;
      out.push(
        host.path(
          lit ? 'fill segment' : 'track segment',
          g.band(a, b, g.inner, g.outer, host.cornerRadius),
          lit
            ? host.gradientStops?.length
              ? host.mix((i + 0.5) / segments)
              : color
            : undefined,
        ),
      );
      if (host.partialSegmentFill && !lit && to > a)
        out.push(
          host.path(
            'fill segment',
            g.band(a, Math.min(b, to), g.inner, g.outer),
            color,
          ),
        );
    }
  }

  private renderArcGradient(g: WarGaugeGeometry, out: unknown[], to: number) {
    const host = getGaugeHost(this);
    const slices = 48;
    for (let i = 0; i < slices; i++) {
      const a = i / slices;
      if (a >= to) break;
      out.push(
        host.path(
          'fill',
          g.band(a, Math.min((i + 1.15) / slices, to), g.inner, g.outer),
          host.mix(a + 0.5 / slices),
        ),
      );
    }
  }

  private renderSubValue(g: WarGaugeGeometry, out: unknown[]) {
    const host = getGaugeHost(this);

    if (host.subValue !== undefined) {
      const r = host.ratio(host.subValue);
      if (host.subValueType === 'arc')
        out.push(
          host.path(
            'sub-value',
            g.linear
              ? g.band(0, r, g.outer + 1, g.outer + 5)
              : g.band(0, r, g.inner - 7, g.inner - 3),
            'var(--war-color-secondary)',
          ),
        );
      else {
        const [x1, y1] = g.point(
          r,
          host.subValueType === 'needle' && !g.linear ? 0 : g.inner - 3,
        );
        const [x2, y2] = g.point(r, g.outer + 3);
        out.push(
          svg`<line part="sub-value" x1=${x1} y1=${y1} x2=${x2} y2=${y2} stroke="var(--war-color-secondary)" stroke-width="3" stroke-dasharray="3 2">${renderSvgTitle(host.subValueLabel)}</line>`,
        );
      }
    }
  }

  private renderMarkers(g: WarGaugeGeometry, out: unknown[]) {
    const host = getGaugeHost(this);
    for (const marker of host.markers ?? []) {
      const r = host.ratio(marker.value);
      const color_ = marker.color ?? 'var(--war-color-on-surface)';
      const title = renderSvgTitle(
        `${marker.label ?? host.text.targetLabel}: ${host.format(marker.value)}`,
      );
      if (marker.shape === 'dot' || marker.shape === 'triangle') {
        const [x, y] = g.point(r, g.linear ? -3 : g.outer + 8);
        out.push(
          marker.shape === 'dot'
            ? svg`<circle part="marker" cx=${x} cy=${y} r="3.5" style="fill:${color_}">${title}</circle>`
            : svg`<path part="marker" d="M ${x} ${y + 5} l -5 -9 h 10 Z" style="fill:${color_}" transform="rotate(${g.linear ? 0 : g.angle(r)} ${x} ${y})">${title}</path>`,
        );
      } else {
        const [x1, y1] = g.point(r, g.linear ? -3 : g.inner - 3);
        const [x2, y2] = g.point(r, g.outer + (g.linear ? 3 : 5));
        out.push(
          svg`<line part="marker" x1=${x1} y1=${y1} x2=${x2} y2=${y2} style="stroke:${color_}" stroke-width="3">${title}</line>`,
        );
      }
    }
  }

  private renderPeak(g: WarGaugeGeometry, out: unknown[]) {
    const host = getGaugeHost(this);
    if (host.showPeak && host.peak !== null) {
      const [x1, y1] = g.point(host.ratio(host.peak), g.inner);
      const [x2, y2] = g.point(host.ratio(host.peak), g.outer);
      out.push(
        svg`<line part="peak" x1=${x1} y1=${y1} x2=${x2} y2=${y2} stroke="var(--war-color-danger)" stroke-width="2.5"></line>`,
      );
    }
  }

  private renderOverflow(g: WarGaugeGeometry, out: unknown[]) {
    const host = getGaugeHost(this);
    const { min } = host.domain;
    if (host.value === null) return;
    const mid = (g.inner + g.outer) / 2;
    if (host.showOverflowIndicator) {
      const { max } = host.domain;
      if (host.value > max || host.value < min) {
        const r = host.value > max ? 1 : 0;
        const [x, y] = g.point(r, mid);
        out.push(
          svg`<g part="overflow"><circle cx=${x} cy=${y} r="7" fill="var(--war-color-danger)"></circle><text x=${x} y=${y} text-anchor="middle" dominant-baseline="central" font-size="10" fill="var(--war-color-on-danger)">!</text></g>`,
        );
      }
    }
  }

  private renderNeedle(g: WarGaugeGeometry, out: unknown[], to: number) {
    const host = getGaugeHost(this);
    if (host.option('showNeedle')) {
      const length = g.linear ? g.thickness + 4 : g.outer * host.needleLength;
      const tail = host.needleTailLength;
      const shape = {
        tapered: `M -3 ${tail} L -1 ${-length} L 1 ${-length} L 3 ${tail} Z`,
        line: `M -1 ${tail} V ${-length} H 1 V ${tail} Z`,
        arrow: `M -1.5 ${tail} V ${-length + 12} H -6 L 0 ${-length} L 6 ${-length + 12} H 1.5 V ${tail} Z`,
        triangle: `M -7 ${tail} L 0 ${-length} L 7 ${tail} Z`,
      }[host.needleShape];
      if (g.linear) {
        const [x, y] = g.point(to, g.thickness + 2);
        const d =
          host.orientation === 'vertical'
            ? `M ${x} ${y} l 9 -6 v 12 Z`
            : `M ${x} ${y} l -6 9 h 12 Z`;
        if (host.canvasDraw) host.scene.push({ k: 'path', part: 'needle', d });
        else out.push(svg`<path part="needle" d=${d}></path>`);
      } else if (host.canvasDraw) {
        host.scene.push(
          { k: 'needle', d: shape, angle: g.angle(to) },
          { k: 'circle', part: 'needle', x: 0, y: 0, r: host.needleCapRadius },
        );
      } else
        out.push(
          svg`<g class="needle" style="transform:rotate(${g.angle(to)}deg);will-change:transform"><path part="needle" d=${shape}></path></g><circle part="needle needle-cap" r=${host.needleCapRadius}></circle>`,
        );
    }
  }

  private renderThumb(g: WarGaugeGeometry, out: unknown[], to: number) {
    const host = getGaugeHost(this);
    const mid = (g.inner + g.outer) / 2;
    if (host.option('showThumb') || (host.interactive && !host.showNeedle)) {
      const [x, y] = g.point(to, mid);
      if (host.canvasDraw)
        host.scene.push({
          k: 'circle',
          part: 'thumb',
          x,
          y,
          r: host.thumbRadius ?? g.thickness * 0.65,
          fill: host.thumbColor,
        });
      else
        out.push(
          svg`<circle part="thumb" cx=${x} cy=${y} r=${host.thumbRadius ?? g.thickness * 0.65} stroke-width=${host.thumbBorderWidth} style=${host.thumbColor ? `fill:${host.thumbColor}` : nothing}></circle>`,
        );
    }
  }
}
