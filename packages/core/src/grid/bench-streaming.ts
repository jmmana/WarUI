import { seededRandom } from './bench-standard-suite.js';

/** Deterministic update stream: row indexes and kind per update for a seed. */
export function streamUpdates(
  count: number,
  rows: number,
  seed: number,
  mix: { update: number; add: number; remove: number },
) {
  const rnd = seededRandom(seed);
  const total = mix.update + mix.add + mix.remove;
  return Array.from({ length: count }, () => {
    const r = rnd() * total;
    const kind =
      r < mix.update ? 'update' : r < mix.update + mix.add ? 'add' : 'remove';
    return { kind, row: Math.floor(rnd() * rows) };
  });
}

/** Simulates a harness with a backlog cap; reports applied throughput versus offered rate. */
export function simulateStreaming(
  offeredPerSec: number,
  capacityPerSec: number,
  seconds: number,
  backlogCap: number,
) {
  let backlog = 0;
  let applied = 0;
  let stoppedAt: number | null = null;
  for (let s = 0; s < seconds; s++) {
    backlog += offeredPerSec;
    const done = Math.min(backlog, capacityPerSec);
    backlog -= done;
    applied += done;
    if (backlog > backlogCap) {
      stoppedAt = s + 1;
      break;
    }
  }
  const elapsed = stoppedAt ?? seconds;
  return {
    offeredPerSec,
    throughputPerSec: applied / elapsed,
    backlog,
    stoppedAt,
  };
}

/** Saturation point: first offered rate whose throughput falls below 95% of offered. */
export function saturationPoint(
  results: readonly { offeredPerSec: number; throughputPerSec: number }[],
  ratio = 0.95,
): number | null {
  return (
    results.find((r) => r.throughputPerSec < r.offeredPerSec * ratio)
      ?.offeredPerSec ?? null
  );
}
