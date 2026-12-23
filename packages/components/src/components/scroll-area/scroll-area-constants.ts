import type { WarScrollAreaEasing, WarScrollAreaCommand } from './scroll-area-types.js';

export const css = (value: string | number) =>
  typeof value === 'number' || /^[\d.]+$/.test(value) ? `${value}px` : value;

export const EASINGS: Record<WarScrollAreaEasing, (t: number) => number> = {
  linear: (t) => t,
  'ease-out': (t) => 1 - (1 - t) ** 3,
  'ease-in-out': (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2),
};

export const KEYS: Record<string, WarScrollAreaCommand> = {
  ArrowUp: 'up',
  ArrowDown: 'down',
  ArrowLeft: 'start',
  ArrowRight: 'end',
  PageUp: 'page-up',
  PageDown: 'page-down',
  Home: 'top',
  End: 'bottom',
  ' ': 'page-down',
};

/** Capture fails for pointers that are already gone; dragging still works. */
export const capture = (node: HTMLElement, pointer: number) => {
  try {
    node.setPointerCapture?.(pointer);
  } catch {
    // No active pointer with this id.
  }
};

let ids = 0;

/** Returns the next unique viewport id for WarScrollArea. */
export function nextScrollAreaId(): string {
  return `war-scroll-${++ids}`;
}
