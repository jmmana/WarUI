import type { WarSparklineShape } from './sparkline-core.js';
import type { WarSparkline } from './war-sparkline.js';

export const PALETTE = [
  'currentColor',
  'var(--war-color-primary)',
  'var(--war-color-success)',
  'var(--war-color-warning)',
  'var(--war-color-danger)',
  'var(--war-color-info)',
];

export const DASHES = ['', '4 2', '1 2', '6 2 1 2', '8 3', '2 2'];

export const SHAPES: readonly WarSparklineShape[] = [
  'circle',
  'square',
  'diamond',
  'triangle',
];

export const SYMBOLS = {
  arrows: ['▲', '▼', '▶'],
  line: ['↗', '↘', '→'],
  sign: ['+', '−', '='],
} as const;

export const sizes = new Map<string, Record<string, string>>();

export const groups = new Map<string, Set<WarSparkline>>();

export const live = new Set<WarSparkline>();

export const resized = new Map<Element, WarSparkline>();
