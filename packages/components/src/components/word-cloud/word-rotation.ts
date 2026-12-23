import { mulberry32 } from '../../base/reliability-kit.js';
import { type WarWordCloudRotation } from './word-layout-types.js';

/** Small deterministic random numbers, so one seed gives one picture. */
export function random(seed: number): () => number {
  return mulberry32(seed, true);
}

export const rotations: Record<string, number[]> = {
  horizontal: [0],
  orthogonal: [0, 90],
  angled: [-30, 0, 30],
  vertical: [90],
};

export const anglesFor = (
  mode: WarWordCloudRotation,
  custom: number[] | undefined,
) => (custom?.length ? custom : rotations[mode]!);
