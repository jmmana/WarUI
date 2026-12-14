/** Percent column: stored as a ratio (0.25), displayed and edited as a percentage (25). */
export function formatGridPercent(ratio: number, precision = 0): string {
  return `${(ratio * 100).toFixed(precision)}%`;
}

/** Parses edited text in percent units (or with %) back to a ratio, clamped to an optional range and stepped. */
export function parseGridPercent(
  text: string,
  options: {
    precision?: number;
    step?: number;
    min?: number;
    max?: number;
  } = {},
): number | undefined {
  const n = Number(text.trim().replace('%', ''));
  if (text.trim() === '' || Number.isNaN(n)) return undefined;
  let pct = options.step ? Math.round(n / options.step) * options.step : n;
  pct = Math.min(
    options.max ?? Infinity,
    Math.max(options.min ?? -Infinity, pct),
  );
  return Number((pct / 100).toFixed((options.precision ?? 0) + 2));
}
