/** Parses a value into a whole number of at least 1, or the fallback. */
export const parsePositiveInteger = (value: unknown, fallback: number): number =>
  typeof value === 'number' && Number.isFinite(value) && value >= 1
    ? Math.floor(value)
    : fallback;
