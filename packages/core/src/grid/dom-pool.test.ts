import { describe, expect, it } from 'vitest';
import { GridDomPool } from './dom-pool.js';

const mk = () => ({
  cls: 'x',
  reset() {
    this.cls = '';
  },
});
describe('dom pool', () => {
  it('reuses after release and scrubs state', () => {
    const p = new GridDomPool(mk);
    const a = p.acquire();
    p.release(a);
    const b = p.acquire();
    expect(b).toBe(a);
    expect(b.cls).toBe('');
    expect(p.getPoolStats()).toEqual({
      created: 1,
      reused: 1,
      pooled: 0,
      destroyed: 0,
    });
  });
  it('trims to limit', () => {
    const p = new GridDomPool(mk, 5);
    const els = Array.from({ length: 8 }, () => p.acquire());
    els.forEach((e) => p.release(e));
    expect(p.getPoolStats().pooled).toBe(5);
    p.setLimit(2);
    expect(p.getPoolStats()).toMatchObject({ pooled: 2, destroyed: 6 });
  });
  it('disabled recycling never reuses', () => {
    const p = new GridDomPool(mk, 5, false);
    p.release(p.acquire());
    p.acquire();
    expect(p.getPoolStats().reused).toBe(0);
  });
});
