import { seededRandom } from './bench-standard-suite.js';

export interface WarGridSimRequest {
  readonly page: number;
  readonly latencyMs: number;
  readonly cancelled: boolean;
  readonly attempt: number;
  readonly failed: boolean;
}

/** Seeded simulated server: latency with jitter, injected errors, and supersession counting. */
export function simulateRemoteRequests(
  pages: readonly number[],
  options: {
    seed: number;
    latencyMs: number;
    jitterMs: number;
    errorRate?: number;
    maxRetries?: number;
  },
): { timeline: WarGridSimRequest[]; networkWaitMs: number; cancelled: number } {
  const rnd = seededRandom(options.seed);
  const timeline: WarGridSimRequest[] = [];
  pages.forEach((page, i) => {
    const superseded =
      i < pages.length - 1 && pages[i + 1] !== page && i % 2 === 1;
    for (let attempt = 0; attempt <= (options.maxRetries ?? 2); attempt++) {
      const latencyMs = Math.round(
        options.latencyMs + (rnd() * 2 - 1) * options.jitterMs,
      );
      const failed = rnd() < (options.errorRate ?? 0);
      timeline.push({
        page,
        latencyMs,
        cancelled: superseded,
        attempt,
        failed,
      });
      if (!failed || superseded) break;
    }
  });
  return {
    timeline,
    networkWaitMs: timeline.reduce((a, r) => a + r.latencyMs, 0),
    cancelled: timeline.filter((r) => r.cancelled).length,
  };
}

/** Grid overhead excludes the simulated network wait. */
export function gridOverheadMs(totalMs: number, networkWaitMs: number): number {
  return Math.max(0, totalMs - networkWaitMs);
}
