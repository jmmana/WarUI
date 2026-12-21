/** Bar rectangle type and datum reader of `war-bar-chart`. */
export interface BarShape {
  id: string;
  category: number;
  series: number;
  datum: unknown;
  value: number;
  x: number;
  y: number;
  width: number;
  height: number;
  /** Start of a floating range bar. */
  low?: number;
  /** Role of a waterfall bar. */
  kind?: 'increase' | 'decrease' | 'subtotal' | 'total';
}

export type Accessor = string | number | ((datum: unknown) => unknown);


/** Reads a dot path or applies a function to a datum. */
export function readPath(datum: unknown, accessor: Accessor): unknown {
  if (typeof accessor === 'function') return accessor(datum);
  return String(accessor)
    .split('.')
    .reduce<unknown>(
      (value, key) => (value as Record<string, unknown> | undefined)?.[key],
      datum,
    );
}
