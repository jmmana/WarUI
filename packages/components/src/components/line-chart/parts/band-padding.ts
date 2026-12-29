/** `xAxis.bandPadding` as the scene and the pointer both read it. */

/** The slots left free at each end: undefined when unset, 0 for a bad value. */
export function getBandPadding(
  padding: number | undefined,
): number | undefined {
  if (padding === undefined) return undefined;
  return Number.isFinite(padding) ? Math.max(0, padding) : 0;
}
