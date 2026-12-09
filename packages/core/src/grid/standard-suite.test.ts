import { describe, expect, it } from 'vitest';
import { createGrid, GridConfigError } from './create-grid.js';
import {
  createStandardDataset,
  operationTimingMarkers,
  runStandardSuite,
  serializeStandardDataset,
  standardOperations,
} from './standard-suite.js';

const noPaint = () => Promise.resolve();

describe('standard dataset', () => {
  it('is byte-identical for the same seed and differs for another', () => {
    const a = serializeStandardDataset(
      createStandardDataset({ datasetSeed: 7, rows: 500 }),
    );
    const b = serializeStandardDataset(
      createStandardDataset({ datasetSeed: 7, rows: 500 }),
    );
    const c = serializeStandardDataset(
      createStandardDataset({ datasetSeed: 8, rows: 500 }),
    );
    expect(a).toBe(b);
    expect(a).not.toBe(c);
  });

  it('has 20 columns and mixes of different numeric share', () => {
    const count = (mix: 'text-heavy' | 'numeric-heavy' | 'mixed') => {
      const ds = createStandardDataset({ mix, rows: 10 });
      expect(ds.columns).toHaveLength(20);
      return ds.columnTypes.filter((t) => t === 'numeric').length;
    };
    expect(count('text-heavy')).toBeLessThan(count('mixed'));
    expect(count('mixed')).toBeLessThan(count('numeric-heavy'));
  });

  it('hits the filter, group and null targets', () => {
    const ds = createStandardDataset({ rows: 2000 });
    const grid = createGrid({
      rows: ds.rows,
      columns: ds.columns,
      batching: 'sync',
      development: false,
      getRowId: (r) => r.id,
    });
    grid.setPipeline({ filterText: { columnId: 'c0', text: 'amber' } });
    expect(grid.getRowCount()).toBeGreaterThan(140);
    expect(grid.getRowCount()).toBeLessThan(260);
    expect(new Set(ds.rows.map((r) => r.c2)).size).toBe(50);
    expect(ds.rows.some((r) => r.c1 === null)).toBe(true);
    grid.dispose();
  });

  it('rejects invalid options', () => {
    expect(() => createStandardDataset({ rows: -1 })).toThrow(GridConfigError);
  });
});

describe('runStandardSuite', () => {
  it('runs all operations in order and reaches every end marker', async () => {
    const marks: string[] = [];
    const result = await runStandardSuite({
      rows: 300,
      iterations: 3,
      warmup: 1,
      nextPaint: noPaint,
      onMarker: (m) => marks.push(m),
    });
    expect(result.status).toBe('complete');
    expect(result.results.map((r) => r.operation)).toEqual([
      ...standardOperations,
    ]);
    for (const r of result.results) {
      expect(r.summary.count).toBe(3);
      expect(r.summary.p50).toBeDefined();
      expect(r.summary.p95).toBeGreaterThanOrEqual(r.summary.p50 as number);
      expect(marks).toContain(operationTimingMarkers[r.operation].end);
    }
    for (const op of standardOperations) {
      const start = marks.indexOf(operationTimingMarkers[op].start);
      const end = marks.indexOf(operationTimingMarkers[op].end);
      expect(start).toBeGreaterThanOrEqual(0);
      expect(end).toBeGreaterThan(start);
    }
  });

  it('supports a subset of operations', async () => {
    const result = await runStandardSuite({
      rows: 100,
      iterations: 1,
      warmup: 0,
      operations: ['group', 'sort'],
      nextPaint: noPaint,
    });
    expect(result.results.map((r) => r.operation)).toEqual(['sort', 'group']);
  });

  it('handles a filter with zero matches', async () => {
    const result = await runStandardSuite({
      rows: 200,
      iterations: 1,
      warmup: 0,
      operations: ['filter'],
      filterText: 'no-such-text',
      nextPaint: noPaint,
    });
    expect(result.results[0]?.resultRows).toBe(0);
    expect(result.results[0]?.summary.count).toBe(1);
  });

  it('handles a group column with all distinct values', async () => {
    const result = await runStandardSuite({
      rows: 200,
      iterations: 1,
      warmup: 0,
      operations: ['group'],
      groupColumn: 'c0',
      nextPaint: noPaint,
    });
    expect(result.results[0]?.resultRows).toBe(200);
  });

  it('sorts a numeric column that contains nulls', async () => {
    const result = await runStandardSuite({
      rows: 500,
      iterations: 1,
      warmup: 0,
      operations: ['sort'],
      nextPaint: noPaint,
    });
    expect(result.results[0]?.summary.errorCount).toBe(0);
    expect(result.results[0]?.resultRows).toBe(500);
  });

  it('rejects unknown or empty operations', async () => {
    await expect(runStandardSuite({ operations: [] })).rejects.toBeInstanceOf(
      GridConfigError,
    );
    await expect(
      runStandardSuite({ operations: ['nope' as 'sort'] }),
    ).rejects.toBeInstanceOf(GridConfigError);
  });
});
