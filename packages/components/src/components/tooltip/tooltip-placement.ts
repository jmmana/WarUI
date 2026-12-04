import {
  arrow,
  detectOverflow,
  flip,
  offset,
  shift,
  size,
  type Boundary,
  type Middleware,
  type Placement,
  type VirtualElement,
} from '@floating-ui/dom';
import {
  resolveTooltipElement,
  type WarTooltipPoint,
} from './tooltip-geometry.js';

export interface WarTooltipRectangle extends WarTooltipPoint {
  width?: number;
  height?: number;
}
export type WarTooltipVirtualAnchor =
  WarTooltipRectangle | Range | readonly HTMLElement[];
export const defaultTrue = (value: string | null): boolean => value !== 'false';
export const opposite = {
  top: 'bottom',
  right: 'left',
  bottom: 'top',
  left: 'right',
} as const;

export function finite(
  value: unknown,
  fallback: number,
  min: number,
  max: number,
): number {
  return typeof value === 'number' && Number.isFinite(value)
    ? Math.max(min, Math.min(max, value))
    : fallback;
}
export function placementFor(
  value: string,
  logical: boolean,
  dir = 'ltr',
  mode = 'horizontal-tb',
): Placement {
  const vertical = /^(vertical|sideways)-/.test(mode);
  const rtl = dir === 'rtl';
  const inlineStart = vertical
    ? rtl !== (mode === 'sideways-lr')
      ? 'bottom'
      : 'top'
    : rtl
      ? 'right'
      : 'left';
  const blockStart = vertical
    ? mode.endsWith('-rl')
      ? 'right'
      : 'left'
    : 'top';
  const sides = {
    'block-start': blockStart,
    'block-end': opposite[blockStart],
    'inline-start': inlineStart,
    'inline-end': opposite[inlineStart],
  };
  const match =
    /^(block-start|block-end|inline-start|inline-end|top|right|bottom|left)(?:-(start|end))?$/.exec(
      value,
    );
  const side = sides[match?.[1] as keyof typeof sides] ?? match?.[1] ?? 'top';
  let align = match?.[2];
  if (!align) return side as Placement;
  const horizontalEdge = side === 'top' || side === 'bottom';
  const reverse = horizontalEdge
    ? vertical
      ? blockStart === 'right'
      : inlineStart === 'right'
    : vertical && inlineStart === 'bottom';
  if (logical && reverse) align = align === 'start' ? 'end' : 'start';
  return `${side}-${align}` as Placement;
}
export function virtualReference(
  value: WarTooltipVirtualAnchor | null,
  context?: HTMLElement,
): VirtualElement | undefined {
  if (!value || typeof value !== 'object') return undefined;
  if (Array.isArray(value)) {
    const elements = value.filter(
      (item: unknown): item is HTMLElement =>
        item instanceof HTMLElement &&
        (!context || item.ownerDocument === context.ownerDocument),
    );
    const first = elements.find((item) => item.isConnected);
    if (!first) return undefined;
    return {
      contextElement: context ?? first,
      getBoundingClientRect() {
        const boxes = elements
          .filter((item) => item.isConnected)
          .map((item) => item.getBoundingClientRect());
        if (!boxes.length) return DOMRect.fromRect();
        const x = Math.min(...boxes.map((b) => b.left)),
          y = Math.min(...boxes.map((b) => b.top));
        return DOMRect.fromRect({
          x,
          y,
          width: Math.max(...boxes.map((b) => b.right)) - x,
          height: Math.max(...boxes.map((b) => b.bottom)) - y,
        });
      },
    };
  }
  if (value instanceof Range) {
    if (value.collapsed) return undefined;
    const node = value.commonAncestorContainer;
    return {
      contextElement:
        context ??
        (node instanceof HTMLElement
          ? node
          : (node.parentElement ?? undefined)),
      getBoundingClientRect: () => value.getBoundingClientRect(),
      getClientRects: () => value.getClientRects(),
    };
  }
  const rect = value as WarTooltipRectangle;
  if (!Number.isFinite(rect.x) || !Number.isFinite(rect.y)) return undefined;
  return {
    contextElement: context,
    getBoundingClientRect: () =>
      DOMRect.fromRect({
        x: rect.x,
        y: rect.y,
        width: finite(rect.width, 0, 0, 1e6),
        height: finite(rect.height, 0, 0, 1e6),
      }),
  };
}
export function boundaryFor(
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
export function addLayer(document: Document, layer: Layer) {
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
type Bounds = ReturnType<typeof boundaryFor> & { padding: number };
interface Box {
  left: number;
  right: number;
  top: number;
  bottom: number;
}
function overlaps(a: Box, b: Box): boolean {
  return (
    a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top
  );
}
export function avoidance(
  bounds: Bounds,
  obstacles: () => {
    elements: HTMLElement[];
    earlier: Layer[];
    closeOldest: boolean;
  },
): Middleware {
  return {
    name: 'tooltipAvoid',
    async fn(state) {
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
      if (!boxes.some((item) => overlaps(box, item))) return {};
      const overflow = await detectOverflow(state, bounds);
      const sx = client.width / (width || 1) || 1,
        sy = client.height / (height || 1) || 1;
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
          if (!boxes.some((b) => overlaps(moved, b)))
            best = { x: x + dx / sx, y: y + dy / sy, distance };
        }
      }
      if (best) return { x: best.x, y: best.y };
      return closeOldest && earlier[0]?.dismiss() ? { reset: true } : {};
    },
  };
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
export function middlewareFor(o: PositionOptions): Middleware[] {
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
