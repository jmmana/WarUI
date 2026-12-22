import type { WarScatterShape } from './scatter-types.js';

export const quantile = (sorted: readonly number[], q: number) => {
  const at = (sorted.length - 1) * q;
  const low = sorted[Math.floor(at)] ?? 0;
  return low + ((sorted[Math.ceil(at)] ?? low) - low) * (at - Math.floor(at));
};

export const shapes: WarScatterShape[] = [
  'circle',
  'square',
  'diamond',
  'triangle',
  'cross',
];
