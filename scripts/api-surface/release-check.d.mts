import type { ApiChangeClassification } from './compare.mjs';

export const GUARDED: readonly { component: string; recipes: string[] }[];
export function getBump(
  lastStable: string,
  requested: string,
): ApiChangeClassification;
export function findLastStable(tags: readonly string[]): string;
