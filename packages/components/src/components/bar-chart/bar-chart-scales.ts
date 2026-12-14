/** Registry of custom value scales for `war-bar-chart`. */

export interface WarBarChartScale {
  /** Position of a value along the axis; must increase with the value. */
  map(value: number): number;
  /** Value at a position, the inverse of `map`. */
  invert(position: number): number;
  ticks(min: number, max: number, count: number): number[];
  /** Round domain covering `min` to `max`. */
  nice?(min: number, max: number): [number, number];
}

export type WarBarChartScaleFactory = (options: {
  min: number;
  max: number;
  /** Width of the linear zone around zero (symlog). */
  constant?: number;
}) => WarBarChartScale;

const registry = new Map<string, WarBarChartScaleFactory>();

export function registerScale(
  type: string,
  factory: WarBarChartScaleFactory,
): void {
  if (type === 'linear' || type === 'log')
    throw new Error(`war-bar-chart: "${type}" is built in`);
  registry.set(type, factory);
}

export const customScale = (type: string | undefined) =>
  type ? registry.get(type) : undefined;

/** Symmetric log scale: linear near zero, logarithmic beyond `constant`. */
export const symlogScale: WarBarChartScaleFactory = (options) => {
  const constant =
    options.constant && options.constant > 0 ? options.constant : 1;
  return {
    map: (v) => Math.sign(v) * Math.log10(1 + Math.abs(v) / constant),
    invert: (p) => Math.sign(p) * constant * (10 ** Math.abs(p) - 1),
    ticks(min, max) {
      const out = new Set<number>([0]);
      const reach = Math.max(Math.abs(min), Math.abs(max));
      for (let e = 0; constant * 10 ** e <= reach; e++) {
        if (constant * 10 ** e <= max) out.add(constant * 10 ** e);
        if (-constant * 10 ** e >= min) out.add(-constant * 10 ** e);
      }
      return [...out].sort((a, b) => a - b);
    },
  };
};
