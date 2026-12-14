import { describe, expect, it } from 'vitest';
import { GridResourceTracker, gridLeakAudit } from './disposal-diagnostics.js';

describe('disposal diagnostics', () => {
  it('100 cycles return to baseline', () =>
    expect(gridLeakAudit(100)).toEqual({
      diagnostics: { listeners: 0, observers: 0, timers: 0, interopRefs: 0 },
      leaked: false,
    }));
  it('detects a leak', () => {
    const t = new GridResourceTracker();
    t.acquire('timers');
    expect(t.getDiagnostics().timers).toBe(1);
  });
  it('double release is safe and onDestroyed fires', () => {
    const t = new GridResourceTracker();
    let fired = 0;
    t.onDestroyed.push(() => {
      fired += 1;
    });
    const r = t.acquire('listeners');
    r();
    r();
    t.destroy([]);
    expect(t.getDiagnostics().listeners).toBe(0);
    expect(fired).toBe(1);
  });
});
