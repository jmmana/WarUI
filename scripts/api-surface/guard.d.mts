import type { ApiSnapshot, ReleaseGuardResult } from './compare.mjs';

export function snapshotOfRef(
  ref: string,
  options: { component: string; recipes?: string[] },
): ApiSnapshot;

export function formatReport(result: ReleaseGuardResult): string;
