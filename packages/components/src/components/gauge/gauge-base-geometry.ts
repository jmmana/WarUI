import { type WarGaugeGeometry, type WarGaugeShape, gaugeGeometry } from './gauge-geometry.js';
import { missingShapes, emptyGeometry } from './gauge-shapes.js';
import { devWarn } from '../../base/dev-warn.js';
import { getGaugeHost } from './gauge-host.js';
import { GaugeBaseExport } from './gauge-base-export.js';

/** Shape geometry and colour mixing of the gauge. */
export abstract class GaugeBaseGeometry extends GaugeBaseExport {
  /* ---------- geometry ---------- */

  private geometry(): WarGaugeGeometry {
    const host = getGaugeHost(this);
    const pad = host.padding;
    const labels = host.option('showTickLabels');
    const extra =
      host.autoFitLabels && labels && host.option('tickPosition') !== 'inside'
        ? host.tickLabelOffset + 10
        : host.option('majorTickInterval') &&
            host.option('tickPosition') !== 'inside'
          ? host.majorTickLength
          : 0;
    const shape: WarGaugeShape =
      host.option('type') === 'linear' ? 'linear' : 'radial';
    const thickness =
      shape === 'linear'
        ? (host.barThickness ?? 16)
        : (host.option('thickness') ??
          (host.innerRadius !== undefined
            ? host.radius * (1 - host.innerRadius)
            : 14));
    const mirror =
      this.direction === 'rtl' && (shape === 'linear' || host.rtlMirrorRadial);
    const build = gaugeGeometry(shape);
    if (!build) {
      // The module of this shape was not imported: draw nothing, say why.
      if (!missingShapes.has(shape)) {
        missingShapes.add(shape);
        devWarn(
          'war-gauge',
          `type="${shape}" needs its module: import '@warlockcode/warui/components/gauge/${shape}'.`,
        );
      }
      return emptyGeometry(shape === 'linear', thickness);
    }
    return build({
      pad,
      extra,
      thickness,
      mirror,
      reverse: (host.sweepDirection === 'counterclockwise') !== mirror,
      vertical: host.orientation === 'vertical',
      radius: host.radius,
      variant: String(host.option('variant') ?? 'arch'),
      startAngle: host.startAngle,
      endAngle: host.endAngle,
    });
  }


  /* ---------- rendering ---------- */

  private corner(thickness: number): number {
    const host = getGaugeHost(this);
    return host.option('capStyle') === 'round'
      ? thickness / 2
      : host.cornerRadius;
  }


  private mix(ratio: number): string {
    const host = getGaugeHost(this);
    const stops = [...host.gradientStops!].sort((a, b) => a.offset - b.offset);
    const next = stops.findIndex((s) => s.offset >= ratio);
    if (next === 0) return stops[0]!.color;
    if (next < 0) return stops.at(-1)!.color;
    const a = stops[next - 1]!;
    const b = stops[next]!;
    const share = Math.round(
      ((ratio - a.offset) / (b.offset - a.offset)) * 100,
    );
    return `color-mix(in srgb, ${b.color} ${share}%, ${a.color})`;
  }
}
