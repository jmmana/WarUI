import type { Placement } from '@floating-ui/dom';

export type Direction = 'ltr' | 'rtl';
export type DirectionSetting = Direction | 'auto';
export type LogicalSide = 'start' | 'end';
export type PhysicalSide = 'left' | 'right';

type Side = 'top' | 'bottom' | LogicalSide;
export type LogicalPlacement = Side | `${Side}-${LogicalSide}`;

/**
 * Resolves the setting to a concrete direction. `auto` uses the closest
 * ancestor (crossing shadow roots) that has dir="ltr" or dir="rtl".
 */
export function resolveDirection(
  setting: DirectionSetting,
  host: Element,
): Direction {
  if (setting !== 'auto') return setting;
  let node: Element | null = host;
  while (node) {
    const value = node.getAttribute('dir');
    if (value === 'ltr' || value === 'rtl') return value;
    const root: Node = node.getRootNode();
    node = node.parentElement ?? (root instanceof ShadowRoot ? root.host : null);
  }
  return 'ltr';
}

/** Sets dir on a (possibly portaled) root using the host's direction, never the portal target's. */
export function applyDirection(
  root: HTMLElement,
  host: Element,
  setting: DirectionSetting = 'auto',
): Direction {
  const direction = resolveDirection(setting, host);
  root.dir = direction;
  return direction;
}

/** Maps start or end to the physical side for a direction. */
export function resolveSide(
  side: LogicalSide,
  direction: Direction,
): PhysicalSide {
  return (side === 'start') === (direction === 'ltr') ? 'left' : 'right';
}

/**
 * Maps logical main-axis sides to physical sides. Cross-axis alignment such
 * as bottom-start is left unchanged because Floating UI resolves it from the
 * floating element's direction.
 */
export function resolvePlacement(
  placement: LogicalPlacement,
  direction: Direction,
): Placement {
  const [side, alignment] = placement.split('-') as [
    Side,
    LogicalSide | undefined,
  ];
  const physical =
    side === 'start' || side === 'end' ? resolveSide(side, direction) : side;
  return (alignment ? `${physical}-${alignment}` : physical) as Placement;
}

/**
 * Returns the change in preview pane size (+1 grows, -1 shrinks, 0 ignored)
 * for an arrow key. Arrows follow the visual direction: the divider moves
 * toward the pressed arrow.
 */
export function splitterDelta(
  key: string,
  direction: Direction,
  previewPosition: LogicalSide = 'end',
): -1 | 0 | 1 {
  if (key !== 'ArrowLeft' && key !== 'ArrowRight') return 0;
  const movesRight = key === 'ArrowRight';
  const previewOnLeft = resolveSide(previewPosition, direction) === 'left';
  return movesRight === previewOnLeft ? 1 : -1;
}