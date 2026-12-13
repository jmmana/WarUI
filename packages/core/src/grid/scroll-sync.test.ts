import { describe, expect, it } from 'vitest';
import { GridScrollSync } from './scroll-sync.js';

describe('scroll sync', () => {
  it('syncs all panes to the source', () => {
    const s = new GridScrollSync();
    ['left', 'center', 'right'].forEach((p) => s.register(p));
    s.setScrollPosition({ top: 120 });
    expect(
      ['left', 'center', 'right'].every((p) => s.paneOffset(p)?.top === 120),
    ).toBe(true);
  });
  it('routes wheel and avoids feedback', () => {
    const calls: number[] = [];
    const s = new GridScrollSync((p) => calls.push(p.top));
    ['a', 'b'].forEach((p) => s.register(p));
    s.wheel(0, 50);
    s.paneScrolled('a', { top: 80, left: 0 });
    expect(calls).toEqual([50, 80]);
    expect(s.paneOffset('b')?.top).toBe(80);
    expect(s.handlerCalls).toBe(2);
  });
});
