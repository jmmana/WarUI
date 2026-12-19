import type { WarStackTheme } from './stack-geometry.js';

/** Types and option lists of WarStack. */
export type Roving = typeof import('./features/roving-focus.js');
export type ResolvedTheme = Exclude<WarStackTheme, 'auto'>;
export type ThemeColors = Record<string, string>;

/** Divider inset modes. */
export const DIVIDER_INSETS = ['none', 'inset', 'middle'] as const;
export type WarStackDividerInset = (typeof DIVIDER_INSETS)[number];

/** Layout presets. */
export const STACK_VARIANTS = ['plain', 'card', 'toolbar'] as const;
export type WarStackVariant = (typeof STACK_VARIANTS)[number];

/** Measured position of one divider, in pixels relative to the stack. */
export interface DividerBox {
  pos: number;
  start: number;
  len: number;
  off: boolean;
}

/** Detail of `war-items-change`. */
export interface WarStackItemsChangeDetail {
  count: number;
  previousCount: number;
}
