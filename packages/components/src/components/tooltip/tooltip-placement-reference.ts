import type { WarTooltipPoint } from './tooltip-geometry.js';
import type { Placement, VirtualElement } from '@floating-ui/dom';

export interface WarTooltipRectangle extends WarTooltipPoint {
  width?: number;
  height?: number;
}

export type WarTooltipVirtualAnchor =
  WarTooltipRectangle | Range | readonly HTMLElement[];
/** Converter for boolean attributes that default to true and turn off only with the value false. */
export const parseDefaultTrue = (value: string | null): boolean => value !== 'false';

export const opposite = {
  top: 'bottom',
  right: 'left',
  bottom: 'top',
  left: 'right',
} as const;
/** Parses a value into a finite number clamped to a range, or the fallback when it is not finite. */
export function parseFiniteNumber(
  value: unknown,
  fallback: number,
  min: number,
  max: number,
): number {
  return typeof value === 'number' && Number.isFinite(value)
    ? Math.max(min, Math.min(max, value))
    : fallback;
}
/** Resolves the placement side, flipping it for right-to-left layouts when logical placement is on. */
export function resolvePlacement(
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
/** Creates a virtual positioning reference from an element, a point, a rectangle or a range. */
export function createVirtualReference(
  value: WarTooltipVirtualAnchor | null,
  context?: HTMLElement,
): VirtualElement | undefined {
  if (!value || typeof value !== 'object') return undefined;
  if (Array.isArray(value)) return createElementsReference(value, context);
  if (value instanceof Range) return createRangeReference(value, context);
  const rect = value as WarTooltipRectangle;
  if (!Number.isFinite(rect.x) || !Number.isFinite(rect.y)) return undefined;
  return {
    contextElement: context,
    getBoundingClientRect: () =>
      DOMRect.fromRect({
        x: rect.x,
        y: rect.y,
        width: parseFiniteNumber(rect.width, 0, 0, 1e6),
        height: parseFiniteNumber(rect.height, 0, 0, 1e6),
      }),
  };
}

/** Builds a virtual reference from a list of elements. */
function createElementsReference(value: readonly unknown[], context?: HTMLElement): VirtualElement | undefined {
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

/** Builds a virtual reference from a text range. */
function createRangeReference(value: Range, context?: HTMLElement): VirtualElement | undefined {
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
