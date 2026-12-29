import { getSummary, isNoisy } from './stats.js';
import type { Result, Scenario } from './types.js';

export interface RunOptions {
  host: HTMLElement;
  iterations: number;
  seed: number;
  onProgress?: (scenario: Scenario, done: number) => void;
}

/** Runs one scenario: a warm-up sample that is thrown away, then the counted ones. */
async function getResult(
  scenario: Scenario,
  { host, iterations, seed, onProgress }: RunOptions,
): Promise<Result> {
  const doc = host.ownerDocument;
  let hidden = doc.hidden;
  const watch = (): void => void (hidden ||= doc.hidden);
  doc.addEventListener('visibilitychange', watch);
  const samples: number[] = [];
  try {
    await scenario.measure(host, seed);
    for (let done = 0; done < iterations; done += 1) {
      onProgress?.(scenario, done);
      const sample = await scenario.measure(host, seed);
      if (sample === null) break;
      samples.push(sample);
    }
  } finally {
    doc.removeEventListener('visibilitychange', watch);
    host.replaceChildren();
  }
  const summary = getSummary(scenario.id, samples);
  if (!samples.length) return { ...summary, unsupported: true };
  const warnings = [
    ...(hidden ? ['the tab was hidden while measuring'] : []),
    ...(isNoisy(summary) ? ['high variance'] : []),
  ];
  return warnings.length ? { ...summary, warnings } : summary;
}

/** Runs the scenarios one after another. */
export async function getResults(
  scenarios: readonly Scenario[],
  options: RunOptions,
): Promise<Result[]> {
  const results: Result[] = [];
  for (const scenario of scenarios)
    results.push(await getResult(scenario, options));
  return results;
}
