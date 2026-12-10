/**
 * What a gauge shape needs to draw itself. The radial and the linear shape each
 * live in their own module and register here, so an application that uses one
 * shape does not ship the other (`components/gauge/radial`, `components/gauge/linear`).
 */
export interface WarGaugeGeometryInput {
  pad: number;
  /** Space the ticks and their labels need outside the bar or arc. */
  extra: number;
  thickness: number;
  /** Direction is mirrored (right to left) before `reverse` is applied. */
  mirror: boolean;
  reverse: boolean;
  vertical: boolean;
  /** Radial only. */
  radius: number;
  variant: string;
  startAngle?: number;
  endAngle?: number;
}

export interface WarGaugeGeometry {
  linear: boolean;
  thickness: number;
  inner: number;
  outer: number;
  view: { x: number; y: number; width: number; height: number };
  /** Point at `ratio` along the scale, `offset` from the centre or the far side. */
  point(ratio: number, offset: number): [number, number];
  band(
    from: number,
    to: number,
    o0: number,
    o1: number,
    corner?: number,
  ): string;
  angle(ratio: number): number;
  ratioAt(x: number, y: number): number;
}

export type WarGaugeShape = 'radial' | 'linear';
export type WarGaugeGeometryBuilder = (
  input: WarGaugeGeometryInput,
) => WarGaugeGeometry;

const builders = new Map<WarGaugeShape, WarGaugeGeometryBuilder>();

export function registerGaugeGeometry(
  shape: WarGaugeShape,
  builder: WarGaugeGeometryBuilder,
): void {
  builders.set(shape, builder);
}

export function gaugeGeometry(
  shape: WarGaugeShape,
): WarGaugeGeometryBuilder | undefined {
  return builders.get(shape);
}

/** Shapes whose module is loaded, for diagnostics. */
export function loadedGaugeShapes(): WarGaugeShape[] {
  return [...builders.keys()];
}
