/** Registry of custom value scales for `war-bar-chart`. */
import { getSymlogScale } from '../../base/get-symlog-scale.js';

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
export const symlogScale: WarBarChartScaleFactory = (options) =>
  getSymlogScale(options.constant);
