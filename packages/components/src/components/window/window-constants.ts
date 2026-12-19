import type { WarWindowEdge, WarWindowSize, WarWindowZone } from './window-geometry.js';

export const ALL_ZONES: readonly WarWindowZone[] = [
  'left',
  'right',
  'top',
  'top-left',
  'top-right',
  'bottom-left',
  'bottom-right',
];

export const EDGES: readonly WarWindowEdge[] = [
  'n',
  's',
  'e',
  'w',
  'ne',
  'nw',
  'se',
  'sw',
];

export const PRESETS: Record<string, WarWindowSize> = {
  small: { width: 280, height: 180 },
  medium: { width: 440, height: 300 },
  large: { width: 640, height: 440 },
};

export const ARROWS: Record<string, readonly [number, number]> = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
};

export const FOCUSABLE =
  'button:not([disabled]),[href],input:not([disabled]),select,textarea,[tabindex]:not([tabindex="-1"])';
