import { describe, expect, it } from 'vitest';
import {
  WorkerExportCancelledError,
  handleExportMessage,
  runWorkerExport,
  type ExportBuilder,
  type ExportWorkerLike,
  type ExportWorkerMessage,
} from './export-worker.js';

const build: ExportBuilder<number[]> = (rows, progress) => {
  progress(rows.length, rows.length);
  return Uint8Array.from(rows);
};
/** A worker that runs the real handler on a later tick, like a thread would. */
const fakeWorker = (): ExportWorkerLike & { terminated: boolean } => {
  const listeners: Record<string, ((e: { data?: unknown }) => void)[]> = {};
  const w = {
    terminated: false,
    addEventListener: (t: string, l: (e: { data?: unknown }) => void) =>
      void (listeners[t] = [...(listeners[t] ?? []), l]),
    terminate() {
      w.terminated = true;
    },
    postMessage(m: unknown) {
      setTimeout(() => {
        if (w.terminated) return;
        handleExportMessage(
          m as { input: number[] },
          build,
          (msg: ExportWorkerMessage) =>
            listeners['message']?.forEach((l) => l({ data: msg })),
        );
      }, 5);
    },
  };
  return w;
};

describe('GRID-A20-F44 export in a worker', () => {
  it('produces identical bytes in the worker and on the main thread', async () => {
    const main = await runWorkerExport([1, 2, 3], { build }).result;
    const seen: number[] = [];
    const run = runWorkerExport([1, 2, 3], {
      build,
      exportWorker: true,
      createWorker: fakeWorker,
      onProgress: (d) => seen.push(d),
    });
    expect(run.mode).toBe('worker');
    expect([...(await run.result)]).toEqual([...main]);
    expect(seen).toEqual([3]);
  });
  it('terminates the worker on cancel and rejects', async () => {
    const w = fakeWorker();
    const run = runWorkerExport([1], {
      build,
      exportWorker: 'worker.js',
      createWorker: () => w,
    });
    run.cancel();
    await expect(run.result).rejects.toBeInstanceOf(WorkerExportCancelledError);
    expect(w.terminated).toBe(true);
  });
  it('falls back to the main thread without workers or when the worker fails to start', async () => {
    expect(runWorkerExport([1], { build, exportWorker: true }).mode).toBe(
      'main',
    );
    const failing = runWorkerExport([4], {
      build,
      exportWorker: true,
      createWorker: () => {
        throw new Error('CSP');
      },
    });
    expect([...(await failing.result)]).toEqual([4]);
    const crashing = (): ExportWorkerLike => {
      const l: ((e: { data?: unknown }) => void)[] = [];
      return {
        postMessage: () => setTimeout(() => l.forEach((f) => f({})), 1),
        addEventListener: (t, f) => void (t === 'error' && l.push(f)),
        terminate: () => undefined,
      };
    };
    expect([
      ...(await runWorkerExport([5], {
        build,
        exportWorker: true,
        createWorker: crashing,
      }).result),
    ]).toEqual([5]);
  });
  it('reports builder errors', async () => {
    const bad = runWorkerExport([1], {
      build: () => {
        throw new Error('boom');
      },
    });
    await expect(bad.result).rejects.toThrow('boom');
  });
});
