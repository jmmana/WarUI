export interface GridRowStripes {
  readonly period: number;
  readonly color?: string;
}

/** Stripe index of a visible row; stripes follow visible row order, not data order. */
export function gridStripeIndex(
  visibleIndex: number,
  opts: GridRowStripes,
): number {
  return visibleIndex % Math.max(1, opts.period);
}

/** The first row of each stripe cycle uses the stripe background. */
export function gridIsStripedRow(
  visibleIndex: number,
  opts: GridRowStripes,
): boolean {
  return opts.period > 1
    ? gridStripeIndex(visibleIndex, opts) === opts.period - 1
    : visibleIndex % 2 === 1;
}

export function gridStripeStyle(opts: GridRowStripes): Record<string, string> {
  return { '--war-row-stripe-bg': opts.color ?? 'var(--war-color-surface-2)' };
}

/** Period and color are saved in view state. */
export function gridSerializeStripes(opts: GridRowStripes): string {
  return JSON.stringify(opts);
}

export function gridRestoreStripes(json: string): GridRowStripes {
  const v = JSON.parse(json) as Partial<GridRowStripes>;
  return { period: v.period ?? 2, ...(v.color ? { color: v.color } : {}) };
}
