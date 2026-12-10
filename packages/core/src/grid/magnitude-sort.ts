export interface MagnitudeSortOptions {
  readonly direction?: 'asc' | 'desc';
  /** Where null, undefined and NaN go. Defaults to last. */
  readonly nulls?: 'first' | 'last';
}

const missing = (v: unknown) =>
  v === null || v === undefined || (typeof v === 'number' && Number.isNaN(v));
const magnitude = (v: number | bigint) =>
  typeof v === 'bigint' ? (v < 0n ? -v : v) : Math.abs(v);

/** Stable: equal magnitudes (including -0 and 0, or -8 and 8) keep their input order. */
export function sortByMagnitude<T extends number | bigint | null | undefined>(
  values: readonly T[],
  options: MagnitudeSortOptions = {},
): T[] {
  const sign = options.direction === 'desc' ? -1 : 1;
  const nullsFirst = options.nulls === 'first';
  return values
    .map((value, index) => ({ value, index }))
    .sort((a, b) => {
      const ma = missing(a.value);
      const mb = missing(b.value);
      if (ma || mb) {
        if (ma && mb) return a.index - b.index;
        return (ma ? 1 : -1) * (nullsFirst ? -1 : 1);
      }
      const x = magnitude(a.value as number | bigint);
      const y = magnitude(b.value as number | bigint);
      const order = x < y ? -1 : x > y ? 1 : 0;
      return order !== 0 ? order * sign : a.index - b.index;
    })
    .map((e) => e.value);
}

export function assertMagnitudeSort(capabilities: {
  magnitudeSort?: boolean;
}): void {
  if (!capabilities.magnitudeSort)
    throw new Error('This data source does not support sorting by magnitude.');
}
