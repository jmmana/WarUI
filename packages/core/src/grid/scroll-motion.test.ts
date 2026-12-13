import { describe, expect, it } from 'vitest';
import { GridScrollAnimator } from './scroll-motion.js';

describe('scroll motion', () => {
  it('reduced motion makes scrolls instant', async () => {
    const a = new GridScrollAnimator({ reducedMotion: true });
    await a.scrollTo(500);
    expect(a.position).toBe(500);
    expect(a.inFlight).toBe(false);
  });
  it('smooth scroll animates and completes', async () => {
    const a = new GridScrollAnimator({ smoothScrollDuration: 100 });
    const p = a.scrollTo(100);
    a.frame(50);
    expect(a.position).toBeGreaterThan(0);
    expect(a.position).toBeLessThan(100);
    a.frame(60);
    await p;
    expect(a.position).toBe(100);
  });
  it('a new request supersedes the earlier one', async () => {
    const a = new GridScrollAnimator();
    const first = a.scrollTo(100);
    void a.scrollTo(200);
    await expect(first).rejects.toThrow('superseded');
  });
  it('cancel stops in place and long jumps skip ahead', () => {
    const a = new GridScrollAnimator({ skipAheadViewports: 2 }, 100);
    void a.scrollTo(10000);
    expect(a.position).toBe(9800);
    a.cancelScroll();
    expect(a.inFlight).toBe(false);
  });
});
