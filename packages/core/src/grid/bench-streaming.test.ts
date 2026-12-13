import { describe, expect, it } from 'vitest';
import {
  saturationPoint,
  simulateStreaming,
  streamUpdates,
} from './bench-streaming.js';

describe('streaming', () => {
  it('is deterministic', () => {
    const mix = { update: 8, add: 1, remove: 1 };
    expect(streamUpdates(20, 100, 5, mix)).toEqual(
      streamUpdates(20, 100, 5, mix),
    );
  });
  it('separates throughput from offered rate', () => {
    expect(simulateStreaming(100, 1000, 5, 1000).throughputPerSec).toBe(100);
    expect(simulateStreaming(2000, 1000, 10, 1500).stoppedAt).not.toBeNull();
  });
  it('finds the saturation point', () => {
    const rs = [100, 500, 1000, 2000].map((o) => ({
      offeredPerSec: o,
      throughputPerSec: Math.min(o, 1000),
    }));
    expect(saturationPoint(rs)).toBe(2000);
    expect(saturationPoint(rs.slice(0, 3))).toBeNull();
  });
});
