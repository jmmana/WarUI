import { formatNumber } from './line-chart-path-text.js';

/** SVG path text of a marker shape centred on x, y. */
export function getMarkerPath(
  shape: string,
  x: number,
  y: number,
  r: number,
): string {
  if (shape === 'cross')
    return `M${formatNumber(x - r)} ${formatNumber(y - r)}L${formatNumber(x + r)} ${formatNumber(y + r)}M${formatNumber(x - r)} ${formatNumber(y + r)}L${formatNumber(x + r)} ${formatNumber(y - r)}`;
  if (shape === 'triangleDown')
    return `M${formatNumber(x)} ${formatNumber(y + r * 1.2)}L${formatNumber(x + r * 1.1)} ${formatNumber(y - r * 0.9)}L${formatNumber(x - r * 1.1)} ${formatNumber(y - r * 0.9)}z`;
  if (shape === 'square')
    return `M${formatNumber(x - r)} ${formatNumber(y - r)}h${formatNumber(2 * r)}v${formatNumber(2 * r)}h${formatNumber(-2 * r)}z`;
  if (shape === 'diamond')
    return `M${formatNumber(x)} ${formatNumber(y - r * 1.3)}L${formatNumber(x + r * 1.3)} ${formatNumber(y)}L${formatNumber(x)} ${formatNumber(y + r * 1.3)}L${formatNumber(x - r * 1.3)} ${formatNumber(y)}z`;
  return `M${formatNumber(x)} ${formatNumber(y - r * 1.2)}L${formatNumber(x + r * 1.1)} ${formatNumber(y + r * 0.9)}L${formatNumber(x - r * 1.1)} ${formatNumber(y + r * 0.9)}z`;
}

export { getMarkerPath as markerPath };
