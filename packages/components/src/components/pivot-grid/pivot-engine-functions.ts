import type { WarPivotGridRecord } from './pivot-schema.js';
import type { PivotEngineConfig, WarPivotGridResult } from './pivot-engine-types.js';
import { PivotEngine } from './pivot-engine-results.js';
import { getCellKey, getNow } from './pivot-engine-keys.js';

/** Creates a pivot engine for a set of records and a layout. */
export function createPivotEngine(config: PivotEngineConfig = {}): PivotEngine {
  return new PivotEngine(config);
}


/** Reads one cell from a plain result (also one made by a worker or provider). */
export function getResultCell(
  result: WarPivotGridResult,
  rowPath: readonly string[],
  colPath: readonly string[],
  valueIndex = 0,
): unknown {
  return result.cells[getCellKey(rowPath, colPath)]?.[valueIndex];
}


/** Median and p95 compute time over `iterations` full computations. */
export function measurePivot(
  records: readonly WarPivotGridRecord[],
  config: PivotEngineConfig,
  iterations = 5,
): { median: number; p95: number; iterations: number; samples: number[] } {
  const samples: number[] = [];
  for (let i = 0; i < iterations; i += 1) {
    const e = createPivotEngine(config);
    const t = getNow();
    e.setData(records);
    e.compute();
    samples.push(getNow() - t);
    e.dispose();
  }
  const s = [...samples].sort((a, b) => a - b);
  const at = (p: number) =>
    s[Math.min(s.length - 1, Math.ceil(p * s.length) - 1)] ?? 0;
  return { median: at(0.5), p95: at(0.95), iterations, samples };
}
