import { describe, expect, it } from 'vitest';
import {
  GridInstanceTracker,
  gridMountEffect,
  gridSimulateStrictMode,
} from './react-strictmode-safety.js';

describe('strict mode safety', () => {
  it('exactly one instance and no duplicate callbacks', () => {
    const t = new GridInstanceTracker();
    const bus = new Set<() => void>();
    let fired = 0;
    const cleanup = gridSimulateStrictMode(() =>
      gridMountEffect(t, bus, () => {
        fired += 1;
      }),
    );
    expect(t.getActiveInstanceCount()).toBe(1);
    bus.forEach((h) => h());
    expect(fired).toBe(1);
    cleanup();
    cleanup();
    expect(t.getActiveInstanceCount()).toBe(0);
    expect(t.warnings).toEqual([]);
  });
});
