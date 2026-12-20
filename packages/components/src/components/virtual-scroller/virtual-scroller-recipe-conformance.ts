import type { WarRangeChangeDetail } from './virtual-scroller-core.js';

// -------------------------------------------------------- F15: parity

export interface WarConformanceScenario {
  id: string;
  count: number;
  estimateSize: number;
  overscan: number;
  viewport: number;
  offset: number;
}

/** At least 50 scenarios, built from fixed seeds so every run is the same. */
export function warConformanceScenarios(): WarConformanceScenario[] {
  const out: WarConformanceScenario[] = [];
  const counts = [0, 1, 10, 100, 10000, 1000000];
  const sizes = [24, 32, 48];
  const overscans = [0, 3, 20];
  let n = 0;
  for (const count of counts)
    for (const estimateSize of sizes)
      for (const overscan of overscans) {
        const viewport = 200 + (n % 4) * 150;
        const max = Math.max(0, count * estimateSize - viewport);
        out.push({
          id: `scenario-${String(++n).padStart(2, '0')}`,
          count,
          estimateSize,
          overscan,
          viewport,
          offset: Math.floor((max * ((n * 37) % 100)) / 100),
        });
      }
  return out;
}

/** A range as a comparable string, so any difference stands out. */
export const warRangeKey = (range: WarRangeChangeDetail): string =>
  `${range.start}-${range.end}/${range.visibleStart}-${range.visibleEnd}`;

export interface WarParityRow {
  scenario: string;
  keys: Record<string, string>;
  diverged: boolean;
}

/** Runs every adapter on the same input and reports where they differ. */
export function compareWarAdapters(
  adapters: Record<
    string,
    (scenario: WarConformanceScenario) => WarRangeChangeDetail
  >,
  scenarios: readonly WarConformanceScenario[] = warConformanceScenarios(),
): WarParityRow[] {
  return scenarios.map((scenario) => {
    const keys: Record<string, string> = {};
    for (const [name, run] of Object.entries(adapters))
      keys[name] = warRangeKey(run(scenario));
    return {
      scenario: scenario.id,
      keys,
      diverged: new Set(Object.values(keys)).size > 1,
    };
  });
}

/** The published parity matrix: every intentional difference, by adapter. */
export const warParityMatrix: Record<string, Record<string, string>> = {
  element: { events: 'CustomEvent, composed', cleanup: 'disconnectedCallback' },
  react: { events: 'callbacks', cleanup: 'ref callback and effect cleanup' },
  angular: { events: 'outputs and signals', cleanup: 'ngOnDestroy' },
  vue: { events: 'emits', cleanup: 'onScopeDispose' },
  svelte: { events: 'callback props', cleanup: 'action destroy' },
  solid: { events: 'callbacks', cleanup: 'onCleanup' },
};
