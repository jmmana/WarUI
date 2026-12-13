import { describe, expect, it } from 'vitest';
import {
  GridPivotCompute,
  gridChooseComputeMode,
  gridComputeAgg,
} from './pivot-compute-mode.js';

describe('compute mode', () => {
  it('worker and main give identical results (same pure function)', () => {
    const v = [3, 1, 2];
    expect(gridComputeAgg(v, 'sum')).toBe(6);
    expect(gridComputeAgg(v, 'avg')).toBe(2);
  });
  it('falls back with warning', () => {
    expect(gridChooseComputeMode('worker', 'sum', [], 'w.js')).toEqual({
      mode: 'worker',
    });
    expect(
      gridChooseComputeMode('worker', 'myfn', [], 'w.js').warning,
    ).toContain('myfn');
    expect(gridChooseComputeMode('worker', 'myfn', ['myfn'], 'w.js').mode).toBe(
      'worker',
    );
    expect(gridChooseComputeMode('worker', 'sum').warning).toContain(
      'workerUrl',
    );
  });
  it('cancel restores previous state', () => {
    const c = new GridPivotCompute('old');
    c.start();
    c.cancelPivotCompute();
    expect(c.state).toBe('old');
    c.start();
    c.finish('new');
    expect(c.state).toBe('new');
  });
});
