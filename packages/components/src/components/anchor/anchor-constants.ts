import { type WarAnchorEasing } from './anchor-types.js';

/** Converts a boolean attribute that defaults to true, synchronously when the attribute changes. @exception sync-public-contract */
export const defaultTrue = {
  fromAttribute: (value: string | null) => value !== 'false',
  toAttribute: (value: boolean) => (value ? null : 'false'),
};

/** The public easing curves of the scroll glide. @exception sync-public-contract */
export const EASINGS: Record<WarAnchorEasing, (t: number) => number> = {
  linear: (t) => t,
  'ease-out': (t) => 1 - (1 - t) ** 3,
  'ease-in-out': (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2),
};

export const VIRTUAL_ROW = 32;
