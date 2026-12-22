import { type WarGaugeGeometry, type WarGaugeShape } from './gauge-geometry.js';

export const missingShapes = new Set<WarGaugeShape>();

/** Stand-in when a shape's module is not loaded: nothing is drawn. @exception default-path */
export function emptyGeometry(linear: boolean, thickness: number): WarGaugeGeometry {
  return {
    linear,
    thickness,
    inner: 0,
    outer: thickness,
    view: { x: 0, y: 0, width: 200, height: linear ? 30 : 120 },
    point: () => [0, 0],
    band: () => '',
    angle: () => 0,
    ratioAt: () => 0,
  };
}
