import type { WarAccordion } from './war-accordion.js';
import { settleAll } from './accordion-devtools-suite.js';

export interface WarAccordionBenchOptions {
  items?: number;
  runs?: number;
  keepMounted?: boolean;
  host?: ParentNode;
}


export interface WarAccordionTiming { median: number; p95: number }


export interface WarAccordionBenchResult {
  items: number;
  keepMounted: boolean;
  render: WarAccordionTiming;
  toggle: WarAccordionTiming;
  expandAll: WarAccordionTiming;
  /** Item updates caused by toggling a single item. */
  rendersPerToggle: number;
  environment: { userAgent: string; hidden: boolean; cpu: number };
}



/** Runs get timing. */
const getTiming = (samples: number[]): WarAccordionTiming => {
  const sorted = [...samples].sort((a, b) => a - b);
  const at = (q: number) => sorted[Math.min(sorted.length - 1, Math.ceil(q * sorted.length) - 1)] ?? 0;
  return { median: at(0.5), p95: at(0.95) };
};



/** Documented budgets in milliseconds, by item count. */
export const WAR_ACCORDION_BUDGETS: Readonly<Record<number, { render: number; toggle: number; expandAll: number }>> = {
  10: { render: 50, toggle: 20, expandAll: 50 },
  100: { render: 250, toggle: 30, expandAll: 250 },
  500: { render: 1000, toggle: 50, expandAll: 1000 },
  1000: { render: 2000, toggle: 80, expandAll: 2000 },
};



/** Opens one item and counts how many item updates it triggers. */
async function getCountUpdatesPerToggle(el: WarAccordion): Promise<number> {
  let updates = 0;
  for (const item of el.getItems()) {
    const original = (item as unknown as { update: (c: unknown) => void }).update;
    (item as unknown as { update: (c: unknown) => void }).update = function (changed) {
      updates += 1;
      original.call(this, changed);
    };
  }
  el.open('i1');
  await settleAll(el);
  return updates;
}

/** Measures render, toggle and expand-all latency in the current browser. */
export async function measureAccordion(options: WarAccordionBenchOptions = {}): Promise<WarAccordionBenchResult> {
  const count = options.items ?? 100;
  const runs = Math.max(1, options.runs ?? 5);
  const renders: number[] = [];
  const toggles: number[] = [];
  const expands: number[] = [];
  let perToggle = 0;
  for (let run = 0; run < runs; run += 1) {
    const el = document.createElement('war-accordion-list') as unknown as WarAccordion;
    el.items = Array.from({ length: count }, (_, i) => ({ value: `i${i}`, header: `Item ${i}`, content: `Content ${i}` }));
    el.testMode = true;
    el.keepMounted = options.keepMounted ?? false;
    el.expandMode = 'multiple';
    const t0 = performance.now();
    ((options.host as Element | undefined) ?? document.body).append(el);
    await settleAll(el);
    renders.push(performance.now() - t0);
    const t1 = performance.now();
    el.open('i0');
    await settleAll(el);
    toggles.push(performance.now() - t1);
    perToggle = await getCountUpdatesPerToggle(el);
    const t2 = performance.now();
    el.expandAll();
    await settleAll(el);
    expands.push(performance.now() - t2);
    el.remove();
  }
  return {
    items: count,
    keepMounted: options.keepMounted ?? false,
    render: getTiming(renders),
    toggle: getTiming(toggles),
    expandAll: getTiming(expands),
    rendersPerToggle: perToggle,
    environment: {
      userAgent: typeof navigator === 'undefined' ? '' : navigator.userAgent,
      hidden: typeof document !== 'undefined' && document.visibilityState === 'hidden',
      cpu: typeof navigator === 'undefined' ? 0 : navigator.hardwareConcurrency,
    },
  };
}



/** Fails (returns messages) when a metric exceeds its budget or regresses more than 10% against the baseline median. */
export function getBenchmarkVerdict(
  result: WarAccordionBenchResult,
  baseline?: Pick<WarAccordionBenchResult, 'render' | 'toggle' | 'expandAll'>,
  tolerance = 0.1,
): string[] {
  const failures: string[] = [];
  const budget = WAR_ACCORDION_BUDGETS[result.items];
  for (const metric of ['render', 'toggle', 'expandAll'] as const) {
    if (budget && result[metric].median > budget[metric])
      failures.push(`${metric} median ${result[metric].median.toFixed(1)}ms exceeds budget ${budget[metric]}ms`);
    if (baseline && result[metric].median > baseline[metric].median * (1 + tolerance))
      failures.push(`${metric} regressed more than ${tolerance * 100}% against baseline`);
  }
  if (result.environment.hidden) failures.push('warning: background tab, timings are unreliable');
  return failures;
}
export { measureAccordion as benchmarkAccordion };
export { getBenchmarkVerdict as checkBenchmark };
