import type { TransferListHost } from './transfer-list-host.js';
import { getTransferListInternals } from './transfer-list-internals.js';

/** Executes perf for WarTransferList. */
export function handlePerf(host: TransferListHost, type: string, ms: number, count: number): void {
  const internals = getTransferListInternals(host);
  if (!host.perfOverlay && !host.onPerfSample) return;
  if (
    ++internals.perfN %
      Math.max(1, Math.round(1 / Math.max(0.0001, host.perfSampleRate))) !==
    0
  )
    return;
  const sample = {
    type,
    ms,
    count,
    mounted: host.mountedCount('source'),
    ts: Date.now(),
  };
  internals.perfLog.push(sample);
  if (internals.perfLog.length > 100) internals.perfLog.shift();
  host.onPerfSample?.(sample);
}

/** Executes getPerfSnapshot for WarTransferList. */
export function getPerfSnapshot(host: TransferListHost): { samples: Array<Record<string, unknown>>; enabled: boolean; } {
  const internals = getTransferListInternals(host);
  return {
    samples: [...internals.perfLog],
    enabled: host.perfOverlay || Boolean(host.onPerfSample),
  };
}
