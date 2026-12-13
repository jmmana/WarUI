/** Parses a decimal string into an exact BigInt; returns undefined for invalid input. */
export function parseGridBigInt(text: string): bigint | undefined {
  const t = text.trim().replace(/[_,\s]/g, '');
  return /^[+-]?\d+$/.test(t) ? BigInt(t) : undefined;
}

/** Serialises a BigInt as a string so JSON never loses precision. */
export const serializeGridBigInt = (v: bigint): string => v.toString();

/** Compares two BigInt values for sorting. */
export const compareGridBigInt = (a: bigint, b: bigint): number =>
  a < b ? -1 : a > b ? 1 : 0;
