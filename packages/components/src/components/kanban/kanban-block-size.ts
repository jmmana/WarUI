/** Returns a valid CSS block size, or undefined when the value is not one. @exception default-path */
export function getBlockSize(
  value: number | string | undefined,
): string | undefined {
  if (typeof value === 'number')
    return Number.isFinite(value) && value > 0 ? `${value}px` : undefined;
  return value && /^\d*\.?\d+(?:px|%|r?em|[dsl]?vh|vmin|vmax|vw)$/.test(value)
    ? value
    : undefined;
}
