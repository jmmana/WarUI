/** Returns a valid CSS block size, or undefined when the value is not one. @exception default-path */
export function getBlockSize(value: number | string | undefined): string | undefined {
  if (typeof value === 'number')
    return Number.isFinite(value) && value > 0 ? `${value}px` : undefined;
  return value &&
    /^(?:\d+(?:\.\d+)?|\.\d+)(?:px|%|rem|em|vh|dvh|svh|lvh|vmin|vmax|vw)$/.test(
      value,
    )
    ? value
    : undefined;
}

/** Returns the value when it is a positive finite number, else the fallback. */
export function getPositiveNumber(value: number | undefined, fallback: number): number {
  return typeof value === 'number' && Number.isFinite(value) && value > 0
    ? value
    : fallback;
}
