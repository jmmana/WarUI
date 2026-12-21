import { type WarAnchorEasing } from './anchor-types.js';

export const defaultTrue = {
  /** Converts or eases a value synchronously for the public EASINGS and attribute converters. @exception sync-public-contract */
  fromAttribute: (value: string | null) => value !== 'false',
  /** Converts or eases a value synchronously for the public EASINGS and attribute converters. @exception sync-public-contract */
  toAttribute: (value: boolean) => (value ? null : 'false'),
};

export const EASINGS: Record<WarAnchorEasing, (t: number) => number> = {
  /** Converts or eases a value synchronously for the public EASINGS and attribute converters. @exception sync-public-contract */
  linear: (t) => t,
  /** Converts or eases a value synchronously for the public EASINGS and attribute converters. @exception sync-public-contract */
  'ease-out': (t) => 1 - (1 - t) ** 3,
  /** Converts or eases a value synchronously for the public EASINGS and attribute converters. @exception sync-public-contract */
  'ease-in-out': (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2),
};

export const VIRTUAL_ROW = 32;
