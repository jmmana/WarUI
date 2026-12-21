import type { WarTransferListHost } from './transfer-host.js';

/** Emits perf. */
export function emitPerf(host: WarTransferListHost, type: string, ms: number, count: number): void {
    if (!host.perfOverlay && !host.onPerfSample) return;
    if (
      ++host.perfN %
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
    host.perfLog.push(sample);
    if (host.perfLog.length > 100) host.perfLog.shift();
    host.onPerfSample?.(sample);
  }

/** The recorded render, filter and transfer samples. */
export function getPerfSnapshot(host: WarTransferListHost): {
    samples: Array<Record<string, unknown>>;
    enabled: boolean;
  } {
    return {
      samples: [...host.perfLog],
      enabled: host.perfOverlay || Boolean(host.onPerfSample),
    };
  }
