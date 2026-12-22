import { composedParent } from './tooltip-geometry.js';

import type { WarTooltip } from './war-tooltip.js';
import type { WarTooltipProvider } from './war-tooltip-provider.js';

export type WarTooltipDefaults = WarTooltipProvider['defaults'];

export type WarTooltipPattern = Exclude<WarTooltip['pattern'], ''>;

export type WarTooltipChartPoint = WarTooltip['chartPoints'][number];

export interface WarTooltipPositionDetail {
  x: number;
  y: number;
  placement: string;
  middleware: readonly string[];
}

export function nearestTooltipPoint(
  points: readonly WarTooltipChartPoint[],
  x: number,
  y: number,
  bounds: Pick<DOMRect, 'width' | 'height'>,
): WarTooltipChartPoint | undefined {
  let closest: WarTooltipChartPoint | undefined;
  let distance = Infinity;
  for (const point of points) {
    if (
      !point ||
      !Number.isFinite(point.x) ||
      !Number.isFinite(point.y) ||
      point.x < 0 ||
      point.x > 1 ||
      point.y < 0 ||
      point.y > 1
    )
      continue;
    const next = Math.hypot(
      point.x * bounds.width - x,
      point.y * bounds.height - y,
    );
    if (next < distance) {
      closest = point;
      distance = next;
    }
  }
  return closest;
}

/** Nearest ancestor matching the predicate, crossing shadow roots. */
export function tooltipAncestor<T extends Element>(
  node: Node | null | undefined,
  predicate: (element: Element) => element is T,
): T | undefined {
  while (node) {
    if (node instanceof Element && predicate(node)) return node;
    node = composedParent(node);
  }
  return undefined;
}
