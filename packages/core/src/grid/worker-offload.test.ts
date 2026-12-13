import { describe, expect, it } from 'vitest';
import {
  gridEstimateTextWidth,
  gridEvaluateWorkerCandidates,
  gridRunOffloaded,
} from './worker-offload.js';

const task = {
  name: 'sort',
  run: (a: number[]) => [...a].sort((x, y) => x - y),
};
describe('worker offload', () => {
  it('worker result equals main thread result', async () => {
    const input = [3, 1, 2];
    const w = await gridRunOffloaded(task, input, {
      enabled: true,
      startWorker: () => Promise.resolve((i) => Promise.resolve(task.run(i))),
    });
    const m = await gridRunOffloaded(task, input, { enabled: false });
    expect(w.result).toEqual(m.result);
    expect(w.via).toBe('worker');
  });
  it('falls back when the worker fails to start', async () => {
    const reasons: string[] = [];
    const r = await gridRunOffloaded(task, [2, 1], {
      enabled: true,
      startWorker: () => Promise.reject(new Error('no worker')),
      onWorkerFallback: (x) => reasons.push(x),
    });
    expect(r).toEqual({ result: [1, 2], via: 'main' });
    expect(reasons).toEqual(['no worker']);
  });
  it('marks estimates and decides ship/no-ship', () => {
    expect(gridEstimateTextWidth('abcd', 7).estimate).toBe(true);
    expect(
      gridEvaluateWorkerCandidates([
        { task: 'sort', benefitPct: 50, complexity: 'medium' },
        { task: 'measure', benefitPct: 5, complexity: 'high' },
      ]).map((d) => d.decision),
    ).toEqual(['ship', 'no-ship']);
  });
});
