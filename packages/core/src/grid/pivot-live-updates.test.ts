import { describe, expect, it } from 'vitest';
import { GridLivePivot } from './pivot-live-updates.js';

describe('live pivot', () => {
  it('equals full recompute after random transactions', () => {
    let seed = 7;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const base = Array.from({ length: 20 }, (_, i) => ({
      g: String(i % 4),
      v: i,
    }));
    const p = new GridLivePivot(base, 'g', 'v');
    const live = [...base];
    for (let i = 0; i < 50; i += 1) {
      if (rnd() < 0.5 && live.length) {
        const r = live.splice(Math.floor(rnd() * live.length), 1)[0];
        if (r) p.applyTransaction({ remove: [r] });
      } else {
        const r = {
          g: String(Math.floor(rnd() * 5)),
          v: Math.floor(rnd() * 100),
        };
        live.push(r);
        p.applyTransaction({ add: [r] });
      }
      if (i % 7 === 0) p.flush();
    }
    p.flush();
    const full = p.fullResult();
    for (const [k, v] of Object.entries(full))
      expect(p.result()[k] ?? 0).toBe(v);
  });
  it('coalesces within the batch window and reports', () => {
    const p = new GridLivePivot([{ g: 'a', v: 1 }], 'g', 'v');
    p.applyTransaction({ add: [{ g: 'a', v: 2 }] });
    p.applyTransaction({ add: [{ g: 'b', v: 3 }] });
    p.flush();
    expect(p.recomputes).toHaveLength(1);
    expect(p.recomputes[0]).toMatchObject({
      mode: 'incremental',
      transactions: 2,
    });
    expect(p.result()).toEqual({ a: 3, b: 3 });
  });
});
