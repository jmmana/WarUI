import type { Boundary, Middleware, MiddlewareState, Placement } from '@floating-ui/dom';
import { getFloatingLibrary } from '../../controllers/overlay/floating-loader.js';
import { resolveTooltipElement } from './tooltip-geometry.js';
/** Resolves the boundary rectangle that keeps a tooltip on screen. */
export function getBoundary(
  host: HTMLElement,
  value: string | HTMLElement,
): { boundary: Boundary; rootBoundary: 'viewport'; altBoundary?: boolean } {
  if (value === 'clippingAncestors')
    return {
      boundary: 'clippingAncestors',
      rootBoundary: 'viewport',
      altBoundary: true,
    };
  return {
    boundary:
      (value === 'viewport' ? undefined : resolveTooltipElement(host, value)) ??
      [],
    rootBoundary: 'viewport',
  };
}

interface Layer {
  panel: HTMLElement;
  dismiss: () => boolean;
}

const layers = new WeakMap<Document, Set<Layer>>();
/** Registers a tooltip layer in its document and returns a handle to the layers opened before it. */
export function createLayerHandle(document: Document, layer: Layer) {
  let group = layers.get(document);
  if (!group) {
    group = new Set();
    layers.set(document, group);
  }
  const items = group;
  items.add(layer);
  return {
    previous() {
      const earlier: Layer[] = [];
      for (const item of items) {
        if (item === layer) return earlier;
        if (item.panel.isConnected && !item.panel.hidden) earlier.push(item);
      }
      return [];
    },
    remove() {
      items.delete(layer);
    },
  };
}

type Bounds = ReturnType<typeof getBoundary> & { padding: number };

interface Box {
  left: number;
  right: number;
  top: number;
  bottom: number;
}

function isOverlapping(a: Box, b: Box): boolean {
  return (
    a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top
  );
}
/** Creates the middleware that moves a tooltip away from obstacles and earlier tooltips. */
export function computeAvoidance(
  bounds: Bounds,
  obstacles: () => {
    elements: HTMLElement[];
    earlier: Layer[];
    closeOldest: boolean;
  },
): Middleware {
  return {
    name: 'tooltipAvoid',
    fn: (state) => computeTooltipAvoidance(state, bounds, obstacles),
  };
}

/** Moves the tooltip away from obstacles and earlier tooltips, or closes the oldest one. */
async function computeTooltipAvoidance(
  state: MiddlewareState,
  bounds: Bounds,
  obstacles: () => { elements: HTMLElement[]; earlier: Layer[]; closeOldest: boolean },
): Promise<Awaited<ReturnType<Middleware['fn']>>> {
  const { elements, earlier, closeOldest } = obstacles();
  const boxes = [...elements, ...earlier.map((item) => item.panel)].map(
    (node) => node.getBoundingClientRect(),
  );
  if (!boxes.length) return {};
  const { x, y, platform, elements: nodes, strategy, rects } = state;
  const { width, height } = rects.floating;
  const offsetParent: unknown = await platform.getOffsetParent?.(
    nodes.floating,
  );
  const client =
    (await platform.convertOffsetParentRelativeRectToViewportRelativeRect?.(
      {
        elements: nodes,
        rect: { x, y, width, height },
        strategy,
        offsetParent,
      },
    )) ?? { x, y, width, height };
  const box = {
    left: client.x,
    right: client.x + client.width,
    top: client.y,
    bottom: client.y + client.height,
  };
  if (!boxes.some((item) => isOverlapping(box, item))) return {};
  const overflow = await getFloatingLibrary()!.detectOverflow(state, bounds);
  const sx = client.width / (width || 1) || 1,
    sy = client.height / (height || 1) || 1;
  const best = computeFreeOffset(boxes, box, overflow, sx, sy, x, y);
  if (best) return { x: best.x, y: best.y };
  return closeOldest && earlier[0]?.dismiss() ? { reset: true } : {};
}

/** Finds the nearest offset that moves the tooltip off every obstacle while it stays on screen. */
function computeFreeOffset(
  boxes: Box[],
  box: Box,
  overflow: { left: number; right: number; top: number; bottom: number },
  sx: number,
  sy: number,
  x: number,
  y: number,
): { x: number; y: number; distance: number } | undefined {
  const horizontal = new Set([
    0,
    ...boxes.flatMap((b) => [
      b.left - box.right - 2,
      b.right - box.left + 2,
    ]),
  ]);
  const vertical = new Set([
    0,
    ...boxes.flatMap((b) => [
      b.top - box.bottom - 2,
      b.bottom - box.top + 2,
    ]),
  ]);
  let best: { x: number; y: number; distance: number } | undefined;
  for (const dx of horizontal) {
    if (dx / sx < overflow.left || dx / sx > -overflow.right) continue;
    for (const dy of vertical) {
      if (dy / sy < overflow.top || dy / sy > -overflow.bottom) continue;
      const distance = Math.hypot(dx, dy);
      if (best && distance >= best.distance) continue;
      const moved = {
        left: box.left + dx,
        right: box.right + dx,
        top: box.top + dy,
        bottom: box.bottom + dy,
      };
      if (!boxes.some((b) => isOverlapping(moved, b)))
        best = { x: x + dx / sx, y: y + dy / sy, distance };
    }
  }
  return best;
}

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
/** Creates the positioning middleware list for the given position options. */
export function createMiddleware(o: PositionOptions): Middleware[] {
  const { arrow, flip, offset, shift, size } = getFloatingLibrary()!;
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
