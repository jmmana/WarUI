export interface WarGridColumnWindow {
  readonly first: number;
  readonly last: number;
  readonly count: number;
}

/** Rendered column window: viewport plus overscan, or all columns when virtualization is off. */
export function wideColumnWindow(
  scrollLeft: number,
  viewportWidth: number,
  columnWidth: number,
  totalColumns: number,
  options: { virtualization: boolean; overscan?: number },
): WarGridColumnWindow {
  if (!options.virtualization)
    return { first: 0, last: totalColumns - 1, count: totalColumns };
  const overscan = options.overscan ?? 2;
  const first = Math.max(0, Math.floor(scrollLeft / columnWidth) - overscan);
  const last = Math.min(
    totalColumns - 1,
    Math.ceil((scrollLeft + viewportWidth) / columnWidth) + overscan - 1,
  );
  return { first, last, count: last - first + 1 };
}

/** Disabling virtualization on a wide grid needs a confirmation. */
export function virtualizationOffNeedsConfirm(
  totalColumns: number,
  threshold = 100,
): boolean {
  return totalColumns > threshold;
}
