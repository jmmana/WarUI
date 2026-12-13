import { describe, expect, it } from 'vitest';
import {
  gridBenchExitCode,
  gridBuildBenchResult,
  gridOverheadPercent,
} from './interop-benchmark.js';

describe('interop benchmark', () => {
  it('overhead percentage', () =>
    expect(gridOverheadPercent(100, 112)).toBe(12));
  it('budget verdicts and CI exit code', () => {
    const ok = gridBuildBenchResult(
      'react',
      [{ name: 'scroll', rawMs: 10, adapterMs: 11 }],
      { adapter: 'react', maxOverheadPercent: 15 },
    );
    expect(gridBenchExitCode(ok)).toBe(0);
    const bad = gridBuildBenchResult(
      'react',
      [{ name: 'scroll', rawMs: 10, adapterMs: 14 }],
      { adapter: 'react', maxOverheadPercent: 15 },
    );
    expect(gridBenchExitCode(bad)).toBe(1);
  });
  it('versioned JSON', () =>
    expect(
      (
        JSON.parse(
          JSON.stringify(
            gridBuildBenchResult('vue', [], {
              adapter: 'vue',
              maxOverheadPercent: 10,
            }),
          ),
        ) as { schemaVersion: number }
      ).schemaVersion,
    ).toBe(1));
});
