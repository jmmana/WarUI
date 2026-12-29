import type { ApiSnapshot } from './compare.mjs';

export function apiSnapshot(options: {
  root: string;
  component: string;
  recipes?: string[];
}): ApiSnapshot;
