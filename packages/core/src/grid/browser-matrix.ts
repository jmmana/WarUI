export interface WarGridBrowserTarget {
  readonly browser: string;
  readonly minVersion: number;
}
export interface WarGridKnownIssue {
  readonly browser: string;
  readonly maxVersion?: number;
  readonly feature: string;
  readonly workaround: string;
}

/** Browser support matrix with a registry of known issues. */
export function createGridBrowserMatrix(
  targets: readonly WarGridBrowserTarget[],
  issues: readonly WarGridKnownIssue[] = [],
) {
  return {
    supports: (browser: string, version: number) =>
      targets.some((t) => t.browser === browser && version >= t.minVersion),
    knownIssues: (browser: string, version: number) =>
      issues.filter(
        (i) =>
          i.browser === browser &&
          (i.maxVersion === undefined || version <= i.maxVersion),
      ),
  };
}
