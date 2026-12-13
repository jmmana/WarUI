export interface WarGridStatusBand {
  readonly max: number;
  readonly status: 'good' | 'warn' | 'bad';
  readonly label: string;
}

/** Traffic-light indicator from ascending threshold bands; the status is also returned as text for accessibility. */
export function getGridIndicator(
  value: number,
  bands: readonly WarGridStatusBand[],
) {
  const sorted = [...bands].sort((a, b) => a.max - b.max);
  const band = sorted.find((b) => value <= b.max) ?? sorted[sorted.length - 1];
  return band
    ? {
        status: band.status,
        label: band.label,
        text: `${band.label} (${value})`,
      }
    : undefined;
}
