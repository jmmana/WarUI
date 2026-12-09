import { describe, expect, it } from 'vitest';
import {
  exportBenchResult,
  importBenchResult,
  rerunFromManifest,
} from './bench-manifest.js';
import { createBenchRunner, createScenarioRegistry } from './bench-runner.js';
import { linearTrend, runMemoryCheck } from './memory-check.js';
import {
  coefficientOfVariation,
  mannWhitneyPValue,
  significanceTest,
} from './noise-report.js';

describe('noise and significance (GRID-A28-F16)', () => {
  it('matches fixed vectors', () => {
    expect(coefficientOfVariation([2, 4, 4, 4, 5, 5, 7, 9])).toBeCloseTo(
      0.4276,
      4,
    );
    // Complete separation of 5 and 5 with the continuity correction.
    expect(mannWhitneyPValue([1, 2, 3, 4, 5], [6, 7, 8, 9, 10])).toBeCloseTo(
      0.01219,
      4,
    );
    expect(mannWhitneyPValue([3, 3], [3, 3])).toBe(1);
  });

  it('gives a verdict only for separated runs with enough samples', () => {
    const base = [10, 11, 10, 12, 11, 10, 11];
    const slow = [20, 21, 22, 20, 21, 22, 20];
    expect(significanceTest(base, slow).verdict).toBe('slower');
    expect(significanceTest(slow, base).verdict).toBe('faster');
    expect(significanceTest(base, base).verdict).toBe('inconclusive');
    expect(significanceTest([1, 2], [9, 10]).verdict).toBe('inconclusive');
  });
});

describe('result export (GRID-A28-F15)', () => {
  const registry = createScenarioRegistry();
  registry.register({
    id: 'noop',
    label: 'No-op',
    operation: 'render',
    rows: 0,
    columns: 0,
    mount: () => {},
  });
  const runner = createBenchRunner({
    registry,
    nextPaint: () => Promise.resolve(),
  });

  it('round-trips, reruns and rejects edited files', async () => {
    const file = exportBenchResult(
      await runner.run('noop', { iterations: 3 }),
      { data: 42 },
    );
    const text = JSON.stringify(file);
    const loaded = importBenchResult(text);
    expect(loaded.samples).toHaveLength(3);
    expect(loaded.manifest.seeds).toEqual({ data: 42 });
    const again = await rerunFromManifest(runner, loaded.manifest);
    expect(again.iterations).toHaveLength(3);
    expect(() =>
      importBenchResult(text.replace('"data":42', '"data":43')),
    ).toThrow(/manifestHash/);
    expect(() =>
      importBenchResult(
        text.replace('"resultSchemaVersion":1', '"resultSchemaVersion":9'),
      ),
    ).toThrow(/not supported/);
    expect(() => importBenchResult('{')).toThrow(/JSON/);
  });
});

describe('memory check (GRID-A28-F06)', () => {
  const mount = (container: HTMLElement) => {
    container.append(document.createElement('table'));
    return { destroy: () => container.replaceChildren() };
  };

  it('reports a leak from steady growth', async () => {
    let bytes = 0;
    const result = await runMemoryCheck({
      mount,
      leakCycles: 4,
      memoryProbe: () =>
        Promise.resolve({
          bytes: (bytes += 500_000),
          source: 'approximate' as const,
        }),
    });
    expect(result.leaking).toBe(true);
    expect(result.leftoverNodes).toBe(0);
    expect(linearTrend([1, 2, 3])).toEqual({ slope: 1, r2: 1 });
  });

  it('gives no verdict without a memory API and counts leftovers', async () => {
    const result = await runMemoryCheck({
      mount: (container) => {
        container.append(document.createElement('div'));
        return { destroy: () => {} };
      },
      memoryProbe: () =>
        Promise.resolve({ bytes: undefined, source: 'unavailable' as const }),
    });
    expect(result.leaking).toBeUndefined();
    expect(result.retainedDeltaBytes).toBeUndefined();
    expect(result.leftoverNodes).toBeGreaterThan(0);
  });
});
