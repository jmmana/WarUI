export interface WarGridModuleTestEntry {
  readonly module: string;
  readonly tests: readonly string[];
  readonly coverage?: number;
}

/** Finds modules that lack tests, follow the naming convention or fall below the coverage threshold. */
export function auditGridModuleTestMap(
  entries: readonly WarGridModuleTestEntry[],
  threshold = 80,
) {
  return {
    untested: entries.filter((e) => e.tests.length === 0).map((e) => e.module),
    misnamed: entries
      .filter((e) => e.tests.some((t) => t !== `${e.module}.test.ts`))
      .map((e) => e.module),
    belowThreshold: entries
      .filter((e) => (e.coverage ?? 100) < threshold)
      .map((e) => e.module),
  };
}
