import { arcBox, clamp, polar, sectorPath } from './gauge-core.js';
import {
  registerGaugeGeometry,
  type WarGaugeGeometryInput,
} from './gauge-geometry.js';

/** Start and end angle, in degrees, of each arc variant. */
export const RADIAL_VARIANTS: Record<string, [number, number]> = {
  full: [0, 360],
  semicircle: [-90, 90],
  arch: [-135, 135],
  'quadrant-tl': [-90, 0],
  'quadrant-tr': [0, 90],
  'quadrant-br': [90, 180],
  'quadrant-bl': [180, 270],
};

/** Geometry of the arc and ring gauge. Importing this module registers the shape. */
export function radialGeometry(input: WarGaugeGeometryInput) {
  const { pad, extra, thickness, mirror, reverse, radius } = input;
  const at = (ratio: number) => (reverse ? 1 - ratio : ratio);
  const [a0, a1] = RADIAL_VARIANTS[input.variant] ?? RADIAL_VARIANTS.arch!;
  let start = input.startAngle ?? a0;
  let end = input.endAngle ?? a1;
  if (mirror) [start, end] = [-end, -start];
  const outer = radius;
  const inner = Math.max(1, outer - thickness);
  const angle = (ratio: number) => start + at(ratio) * (end - start);
  const box = arcBox(outer + extra, start, end, inner * 0.6);
  const view = {
    x: box.x - pad,
    y: box.y - pad,
    width: box.width + 2 * pad,
    height: box.height + 2 * pad,
  };
  return {
    linear: false as const,
    thickness,
    inner,
    outer,
    view,
    /** `offset` is the distance from the centre. */
    point: (ratio: number, offset: number) => polar(0, 0, offset, angle(ratio)),
    band: (from: number, to: number, o0: number, o1: number, corner = 0) =>
      sectorPath(0, 0, o0, o1, angle(from), angle(to), corner),
    angle,
    ratioAt: (x: number, y: number) => {
      let degrees = (Math.atan2(y, x) * 180) / Math.PI + 90;
      const middle = (start + end) / 2;
      degrees = ((((degrees - middle + 180) % 360) + 360) % 360) + middle - 180;
      return at(clamp((degrees - start) / (end - start), 0, 1));
    },
  };
}

registerGaugeGeometry('radial', radialGeometry);
