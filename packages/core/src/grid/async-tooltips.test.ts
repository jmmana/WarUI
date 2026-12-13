import { describe, expect, it } from 'vitest';
import { createGridTooltipLoader } from './async-tooltips.js';

describe('async tooltips', () => {
  it('caches and de-duplicates by key', async () => {
    let calls = 0;
    const l = createGridTooltipLoader(() => {
      calls++;
      return Promise.resolve('tip');
    });
    const [a, b] = await Promise.all([l.load('k'), l.load('k')]);
    expect([a, b, calls]).toEqual(['tip', 'tip', 1]);
  });
  it('reports errors and retries later', async () => {
    const errors: string[] = [];
    let fail = true;
    const l = createGridTooltipLoader(
      () => (fail ? Promise.reject(new Error('x')) : Promise.resolve('ok')),
      (k) => errors.push(k),
    );
    expect(await l.load('k')).toBeUndefined();
    fail = false;
    expect(await l.load('k')).toBe('ok');
    expect(errors).toEqual(['k']);
  });
});
