import { describe, expect, it } from 'vitest';
import { gridOverheadMs, simulateRemoteRequests } from './bench-remote-sim.js';

const opts = { seed: 3, latencyMs: 100, jitterMs: 20, errorRate: 0.5 };
describe('remote simulation', () => {
  it('is deterministic per seed', () => {
    expect(simulateRemoteRequests([0, 1, 2], opts)).toEqual(
      simulateRemoteRequests([0, 1, 2], opts),
    );
  });
  it('shows retries on injected errors', () => {
    const r = simulateRemoteRequests([0, 1, 2, 3, 4, 5], {
      ...opts,
      errorRate: 0.9,
    });
    expect(r.timeline.some((t) => t.attempt > 0)).toBe(true);
  });
  it('counts superseded requests and subtracts network wait', () => {
    const r = simulateRemoteRequests([0, 1, 2, 3], {
      seed: 1,
      latencyMs: 10,
      jitterMs: 0,
    });
    expect(r.cancelled).toBeGreaterThan(0);
    expect(gridOverheadMs(100, r.networkWaitMs)).toBe(100 - r.networkWaitMs);
  });
});
