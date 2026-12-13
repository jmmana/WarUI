import { describe, expect, it } from 'vitest';
import {
  generateChunked,
  renderedRowBound,
  runWithTimeout,
} from './bench-large-scenario.js';

describe('large scenario', () => {
  it('generates in chunks and can be cancelled', async () => {
    const r = await generateChunked(10, (i) => i, {
      chunkSize: 4,
      yieldFn: () => Promise.resolve(),
    });
    expect(r.chunks).toBe(3);
    expect(r.rows).toHaveLength(10);
    let n = 0;
    const c = await generateChunked(10, (i) => i, {
      chunkSize: 4,
      yieldFn: () => Promise.resolve(),
      cancelled: () => n++ >= 1,
    });
    expect(c.cancelled).toBe(true);
  });
  it('bounds rendered rows', () => {
    expect(renderedRowBound(30, 5)).toBe(40);
  });
  it('times out instead of hanging', async () => {
    expect(
      await runWithTimeout(() => new Promise(() => undefined), 10),
    ).toEqual({ status: 'timed-out' });
    expect(await runWithTimeout(() => Promise.resolve(1), 100)).toEqual({
      status: 'ok',
      value: 1,
    });
  });
});
