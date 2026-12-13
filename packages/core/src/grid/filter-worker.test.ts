import { describe, expect, it } from 'vitest';
import { createGridFilterEvaluation } from './filter-worker.js';

describe('filter evaluation', () => {
  it('filters in chunks with progress', async () => {
    const progress: number[] = [];
    const e = createGridFilterEvaluation(
      [1, 2, 3, 4, 5],
      (n) => n % 2 === 1,
      2,
    );
    expect(await e.run((d) => progress.push(d))).toEqual([1, 3, 5]);
    expect(progress).toEqual([2, 4, 5]);
  });
  it('cancels between chunks', async () => {
    const e = createGridFilterEvaluation([1, 2, 3, 4], () => true, 2);
    const p = e.run(() => e.cancelFilterEvaluation());
    expect(await p).toBeUndefined();
  });
});
