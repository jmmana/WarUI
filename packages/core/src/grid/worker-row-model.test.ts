import { describe, expect, it } from 'vitest';
import { GridWorkerRowModel, gridBuildRowModel } from './worker-row-model.js';

const rows = [
  { id: 'a', k: 'z' },
  { id: 'b', k: 'y' },
  { id: 'c', k: 'z' },
];
const q = { groupBy: 'k', sortBy: 'k', stages: [] };
describe('worker row model', () => {
  it('worker equals synchronous result', async () => {
    const w = new GridWorkerRowModel((r, qq) =>
      Promise.resolve(gridBuildRowModel(r, qq)),
    );
    expect(await w.run(rows, q)).toEqual(gridBuildRowModel(rows, q));
  });
  it('a newer query supersedes an older completion', async () => {
    let release: () => void = () => undefined;
    const slow = new GridWorkerRowModel(
      (r, qq) =>
        new Promise((res) => {
          release = () => res(gridBuildRowModel(r, qq));
        }),
    );
    const first = slow.run(rows, q);
    slow.cancelRowModel();
    release();
    expect(await first).toBeUndefined();
  });
  it('callback stages fall back or error per policy', async () => {
    const errs: string[] = [];
    const cb = { ...q, stages: [{ name: 'custom', callback: true }] };
    const fb = new GridWorkerRowModel(() =>
      Promise.reject(new Error('unused')),
    );
    expect((await fb.run(rows, cb))?.total).toBe(3);
    const strict = new GridWorkerRowModel(
      () => Promise.reject(new Error('unused')),
      'error',
      (e) => errs.push(e.message),
    );
    expect(await strict.run(rows, cb)).toBeUndefined();
    expect(errs).toHaveLength(1);
  });
});
