import {
  arrow,
  flip,
  offset,
  shift,
  size,
  type Middleware,
  type Placement,
} from '@floating-ui/dom';
import type { getBoundary } from './tooltip-placement-avoidance.js';

type Bounds = ReturnType<typeof getBoundary> & { padding: number };

/** The 2.0.0 list of middleware, built without the lazy positioning loader. */
interface PositionOptions {
  bounds: Bounds;
  gap: number;
  cross: number;
  fallbacks: Placement[];
  flip: boolean;
  shift: boolean;
  collision?: Middleware;
  arrow?: { element: HTMLElement; padding: number };
}
/** The positioning middleware of a tooltip, without the lazy loader. */
export function createMiddlewareList(o: PositionOptions): Middleware[] {
  return [
    offset({ mainAxis: o.gap, crossAxis: o.cross }),
    ...(o.flip
      ? [
          flip({
            ...o.bounds,
            ...(o.fallbacks.length ? { fallbackPlacements: o.fallbacks } : {}),
          }),
        ]
      : []),
    ...(o.shift ? [shift(o.bounds)] : []),
    size({
      ...o.bounds,
      apply({ availableWidth, elements }) {
        elements.floating.style.setProperty(
          '--_tip-available',
          `${Math.max(1, availableWidth)}px`,
        );
      },
    }),
    ...(o.collision ? [o.collision] : []),
    ...(o.arrow ? [arrow(o.arrow)] : []),
  ];
}
