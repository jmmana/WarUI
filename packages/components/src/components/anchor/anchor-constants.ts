import { type WarAnchorEasing } from './anchor-types.js';

export const defaultTrue = {
  /** Stays in the core because the public API reads fromAttribute synchronously. @exception sync-public-contract */
  fromAttribute: (value: string | null) => value !== 'false',
  /** Stays in the core because the public API reads toAttribute synchronously. @exception sync-public-contract */
  toAttribute: (value: boolean) => (value ? null : 'false'),
};

export const EASINGS: Record<WarAnchorEasing, (t: number) => number> = {
  /** Stays in the core because the public API reads linear synchronously. @exception sync-public-contract */
  linear: (t) => t,
  /** Stays in the core because the public API reads 'ease-out' synchronously. @exception sync-public-contract */
  'ease-out': (t) => 1 - (1 - t) ** 3,
  /** Stays in the core because the public API reads 'ease-in-out' synchronously. @exception sync-public-contract */
  'ease-in-out': (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2),
};

export const VIRTUAL_ROW = 32;
