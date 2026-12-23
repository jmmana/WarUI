export const tokens = ['primary', 'success', 'warning', 'danger', 'info', 'secondary'];

/** Theme token colours; later rounds are mixed with the surface so they stay distinct. */
export function seriesColor(index: number): string {
  const base = `var(--war-color-${tokens[index % tokens.length]})`;
  const round = Math.floor(index / tokens.length) % 3;
  const own = round
    ? `color-mix(in srgb, ${base} ${100 - round * 30}%, var(--war-color-on-surface))`
    : base;
  return `var(--war-chart-color-${(index % 12) + 1}, ${own})`;
}
