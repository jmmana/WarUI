import { afterEach, expect, test, vi } from 'vitest';
import schema from '../data/benchmark-results.schema.json';
import data from '../data/code-editor-benchmarks.json';
import manifest from '../data/code-editor-benchmark-scenarios.json';
import example from '../examples/code-editor/CODE-A20-F26.js';
import { getRegressions } from './benchmark/compare.js';
import { getBrowserName, getReport } from './benchmark/panel.js';
import type { Release } from './benchmark/releases.js';
import { getResults } from './benchmark/run.js';
import { getSummary, isNoisy } from './benchmark/stats.js';
import type { Scenario, ScenarioInfo } from './benchmark/types.js';
import { getDocument, getScenarios } from './code-editor-benchmark.js';
import { findSchemaErrors, type JsonSchema } from './json-schema-check.js';

afterEach(() => {
  document.body.replaceChildren();
  vi.unstubAllGlobals();
});

const scenarios = manifest.scenarios as ScenarioInfo[];

test('the published data follows its schema and covers five releases', () => {
  expect(findSchemaErrors(data, schema as JsonSchema)).toEqual([]);
  expect(data.releases).toHaveLength(5);
});

test('every published number comes with its raw samples', () => {
  for (const release of data.releases as Release[])
    for (const run of release.runs ?? [])
      for (const result of run.results) {
        expect(scenarios.map((s) => s.id).concat('bundle')).toContain(
          result.scenario,
        );
        expect(result.raw).toHaveLength(result.samples);
        if (result.samples)
          expect(getSummary(result.scenario, result.raw!).median).toBeCloseTo(
            result.median,
            1,
          );
      }
});

test('a release without numbers says why', () => {
  for (const release of data.releases)
    expect('runs' in release || 'note' in release).toBe(true);
});

test('the generated document is the same for the same seed', () => {
  expect(getDocument(200, 7)).toBe(getDocument(200, 7));
  expect(getDocument(200, 7)).not.toBe(getDocument(200, 8));
  expect(getDocument(200, 7).split('\n')).toHaveLength(200);
});

test('summaries give median, p95 and an interval, and flag a wide spread', () => {
  const summary = getSummary('a', [5, 1, 3, 2, 4]);
  expect(summary).toMatchObject({ samples: 5, median: 3, p95: 5 });
  expect(summary.low).toBeLessThanOrEqual(summary.median);
  expect(summary.high).toBeGreaterThanOrEqual(summary.median);
  expect(isNoisy(summary)).toBe(true);
  expect(isNoisy(getSummary('a', [10, 10, 11]))).toBe(false);
});

test('a regression needs a slower median and separate intervals', () => {
  const info = [{ ...scenarios[0]!, id: 'a', limit: 0.25 }];
  const at = (...samples: number[]) => [getSummary('a', samples)];
  expect(getRegressions(info, at(10, 10, 10), at(20, 20, 20))).toHaveLength(1);
  expect(getRegressions(info, at(10, 10, 10), at(11, 11, 11))).toEqual([]);
  expect(getRegressions(info, at(10, 10, 40), at(14, 14, 30))).toEqual([]);
  expect(getRegressions(info, [], at(20))).toEqual([]);
});

test('a run drops the warm-up and marks what cannot be measured', async () => {
  let calls = 0;
  const base = { ...scenarios[0]!, title: 'x' };
  const list: Scenario[] = [
    { ...base, id: 'ok', measure: async () => (calls += 1) },
    { ...base, id: 'none', measure: async () => null },
  ];
  const host = document.body.appendChild(document.createElement('div'));
  const [ok, none] = await getResults(list, { host, iterations: 3, seed: 1 });
  expect(ok!.raw).toEqual([2, 3, 4]);
  expect(none).toMatchObject({ unsupported: true, samples: 0 });
});

test('the runner asks the network for nothing', async () => {
  const fetch = vi.fn();
  const request = vi.fn();
  vi.stubGlobal('fetch', fetch);
  vi.stubGlobal('XMLHttpRequest', request);
  await import('@warlockcode/warui/components/code-editor/war-code-editor');
  const host = document.body.appendChild(document.createElement('div'));
  const small = scenarios
    .filter((s) => s.id === 'open' || s.id === 'type')
    .map((s) => ({ ...s, size: 50 }));
  const results = await getResults(getScenarios(small), {
    host,
    iterations: 1,
    seed: manifest.seed,
  });
  expect(results.map((r) => r.samples)).toEqual([1, 1]);
  expect(fetch).not.toHaveBeenCalled();
  expect(request).not.toHaveBeenCalled();
});

test('the exported report follows the published run shape', () => {
  const report = getReport(
    window,
    { seed: 1 } as never,
    [getSummary('open', [1, 2])],
  );
  expect(report).toMatchObject({ schemaVersion: 1, seed: 1 });
  expect(report.results[0]!.raw).toEqual([1, 2]);
  expect(getBrowserName('Mozilla Firefox/1')).toBe('firefox');
  expect(getBrowserName('Chrome/1 Safari/1')).toBe('chromium');
  expect(getBrowserName('Version/18 Safari/1')).toBe('webkit');
});

test('the page has the controls and a table per published browser', async () => {
  const target = document.body.appendChild(document.createElement('div'));
  await example.render(target, {});
  expect(target.querySelectorAll('fieldset input')).toHaveLength(6);
  expect(target.querySelector('[role="status"]')?.textContent).toBe(
    'Not run yet.',
  );
  const captions = [...target.querySelectorAll('caption')].map(
    (c) => c.textContent,
  );
  expect(captions).toContain(
    'Published results per release, chromium (lower is better)',
  );
  expect(target.textContent).toContain('not measured');
});
