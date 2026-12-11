import { describe, expect, test } from 'vitest';
import { createStreamSmoother } from './smoothing.js';

describe('createStreamSmoother (CHAT-A02-F08)', () => {
  test('releases a burst at a steady rate', () => {
    const s = createStreamSmoother({ rate: 100, maxLag: 100000 });
    s.push('x'.repeat(400));
    const a = s.tick(100).length;
    const b = s.tick(100).length;
    expect(a).toBe(10);
    expect(b).toBe(20);
  });

  test('visible text never lags the received text by more than maxLag', () => {
    const s = createStreamSmoother({ rate: 20, maxLag: 500 });
    let t = 0;
    const arrivals: { at: number; upTo: number }[] = [];
    let received = 0;
    for (let frame = 0; frame < 300; frame += 1) {
      if (frame % 42 === 0) {
        s.push('y'.repeat(400));
        received += 400;
        arrivals.push({ at: t, upTo: received });
      }
      s.tick(16);
      t += 16;
      for (const a of arrivals)
        if (t - a.at > 500 + 16) expect(s.visible.length).toBeGreaterThanOrEqual(a.upTo);
    }
    // After maxLag with no new data the whole burst is on screen.
    s.push('z'.repeat(400));
    for (let i = 0; i < Math.ceil(500 / 16) + 1; i += 1) s.tick(16);
    expect(s.backlog).toBe(0);
  });

  test('flushes the buffer within 300 ms after the end', () => {
    const s = createStreamSmoother({ rate: 10, maxLag: 100000 });
    s.push('a'.repeat(2000));
    s.tick(16);
    s.end();
    let elapsed = 0;
    while (s.backlog > 0) {
      s.tick(16);
      elapsed += 16;
    }
    expect(elapsed).toBeLessThanOrEqual(300);
    expect(s.done).toBe(true);
  });

  test('stop shows everything received at once', () => {
    const s = createStreamSmoother({ rate: 5 });
    s.push('hello world');
    s.tick(16);
    expect(s.flushNow()).toBe('hello world');
    expect(s.backlog).toBe(0);
  });

  test('smoothing off renders text in the frame it arrives, also mid-stream', () => {
    const s = createStreamSmoother({ rate: 5, maxLag: 100000 });
    s.push('slow text');
    s.setEnabled(false);
    expect(s.tick(16)).toBe('slow text');
    s.push(' more');
    expect(s.tick(16)).toBe('slow text more');
  });

  test('rate scales up for a long fast stream and never splits a surrogate pair', () => {
    const s = createStreamSmoother({ rate: 1, maxLag: 200 });
    s.push('😀'.repeat(50));
    for (let i = 0; i < 40; i += 1) {
      const v = s.tick(16);
      const last = v.charCodeAt(v.length - 1);
      expect(last >= 0xd800 && last <= 0xdbff).toBe(false);
    }
    expect(s.backlog).toBe(0);
  });
});
