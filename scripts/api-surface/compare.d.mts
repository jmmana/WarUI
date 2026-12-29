export type ApiChangeClassification = 'patch' | 'minor' | 'major';

export interface ApiEntry {
  kind: 'property' | 'method' | 'event' | 'type' | 'member';
  type: string[];
  optional: boolean;
  direction: 'input' | 'output' | 'both';
  default?: string;
  parameters?: { type: string[]; optional: boolean }[];
  returns?: string[];
}
export interface ApiSnapshot {
  component: string;
  entries: Record<string, ApiEntry>;
}
export interface ApiDifference {
  name: string;
  severity: ApiChangeClassification;
  explanation: string;
  needsReview: boolean;
}
export interface ReleaseGuardResult {
  isAllowed: boolean;
  proposedBump: ApiChangeClassification;
  requiredBump: ApiChangeClassification;
  differences: ApiDifference[];
  offending: ApiDifference[];
}
export const BUMPS: readonly ApiChangeClassification[];
export function compareApiSnapshots(
  previous: ApiSnapshot,
  current: ApiSnapshot,
): ApiDifference[];
export function releaseGuard(
  previous: ApiSnapshot,
  current: ApiSnapshot,
  proposedBump: ApiChangeClassification,
): ReleaseGuardResult;
export function draftChangelog(
  result: ReleaseGuardResult,
  packageName: string,
): string;
