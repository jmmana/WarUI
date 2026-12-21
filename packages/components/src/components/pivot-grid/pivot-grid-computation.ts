import { devWarn } from '../../base/dev-warn.js';
import { PivotEngine } from './pivot-engine.js';
import type { PivotGridHost } from './pivot-grid-host.js';
import { PivotWorkerClient } from './pivot-sources.js';

/** Executes recompute for WarPivotGrid. */
export async function handleRecompute(host: PivotGridHost): Promise<void> {
  if (host.dataSource?.provider) return host.providerLoad();
  const engine = host.engine;
  if (!engine) return;
  if (!host.guardOk()) return;
  if (host.timeSliceMs > 0) return host.slicedCompute();
  const rejected = engine.setLayout(host.currentLayout()).rejected;
  for (const r of rejected) devWarn('war-pivot-grid', r.reason, true);
  host.publish();
}

/** Executes workerCompute for WarPivotGrid. */
export async function handleWorkerCompute(host: PivotGridHost): Promise<void> {
  const id = ++host.seq;
  host.workerClient ??= new PivotWorkerClient({
    ...host.worker,
    onStatus: (s) => host.emit('worker-status', s),
    onProgress: (phase) => host.emit('compute-progress', { phase }),
  });
  const engine = host.engine as PivotEngine;
  const result = await host.workerClient.compute(
    {
      ...host.config(),
      fields: host.fields?.map((f) => ({ ...f, calculate: undefined })),
    },
    host.dataSource?.data ?? host.data ?? host.provided,
    host.currentLayout(),
    () => engine.compute(),
  );
  if (id === host.seq) host.result = host.post(result);
}

/** Executes slicedCompute for WarPivotGrid. */
export async function handleSlicedCompute(host: PivotGridHost): Promise<void> {
  const engine = host.engine;
  if (!engine) return;
  const rejected = engine.setLayout(host.currentLayout(), {
    deferRebuild: true,
  }).rejected;
  for (const r of rejected) devWarn('war-pivot-grid', r.reason, true);
  if (!engine.rebuildPending) return host.publish();
  host.sliceCancelled = false;
  host.sliceRunning = true;
  const ok = await engine.rebuildSliced({
    sliceMs: host.timeSliceMs,
    onProgress: (p) => host.emit('compute-progress', { progress: p }),
    isCancelled: () => host.sliceCancelled,
  });
  host.sliceRunning = false;
  if (!ok) {
    host.emit('compute-cancel', {});
    return;
  }
  host.publish();
}
