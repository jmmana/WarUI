import type { ApiSnapshot } from './compare.mjs';

export function snapshotOfRef(
  ref: string,
  options: { component: string; recipes?: string[] },
): ApiSnapshot;
