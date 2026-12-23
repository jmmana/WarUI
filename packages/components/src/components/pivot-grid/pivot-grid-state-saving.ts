import type { PivotGridHost } from './pivot-grid-host.js';
import type { WarPivotGridStorageAdapter } from './pivot-grid-state-types.js';
import { changedSlices, clone } from './pivot-state.js';
import type { WarPivotGridStateEnvelope } from './pivot-state.js';

/** Executes scheduleState for WarPivotGrid. */
export function handleScheduleState(host: PivotGridHost): void {
  if (!host.stateLast) return;
  clearTimeout(host.stateTimerA);
  host.stateTimerA = setTimeout(
    () => host.flushState(),
    host.stateOptions?.stateChangeDebounceMs ?? 50,
  );
}

/** Executes flushState for WarPivotGrid. */
export function handleFlushState(host: PivotGridHost): boolean {
  clearTimeout(host.stateTimerA);
  if (host.stateSilent || !host.stateLast) return false;
  const now = host.getStatePayload();
  const prev = host.stateLast;
  const slices = changedSlices(prev, now);
  host.stateLast = now;
  if (!slices.length) {
    host.statePending.clear();
    host.stateLabel = undefined;
    return false;
  }
  const reasons = host.statePending.size ? [...host.statePending] : ['user'];
  host.statePending.clear();
  const label = host.stateLabel ?? `Change ${slices.join(', ')}`;
  host.stateLabel = undefined;
  const skip = [
    'undo',
    'redo',
    'history',
    'rollback',
    'restore',
    'url',
    'external',
    'view',
  ];
  if (
    (host.stateOptions?.history?.enabled ?? false) &&
    !reasons.some((r) => skip.includes(r))
  ) {
    host.stateHistory.record(prev, label, reasons[0] ?? 'user');
    host.emitHistory();
  }
  host.emit('state-changed', {
    changedSlices: slices,
    reasons,
    state: clone(now),
    previous: clone(prev),
  });
  host.afterChange(reasons);
  return true;
}

/** Executes storage for WarPivotGrid. */
export function handleStorage(host: PivotGridHost): WarPivotGridStorageAdapter | undefined {
  const a = host.stateOptions?.persistence?.adapter;
  if (!a) return undefined;
  if (a !== 'localStorage') return a;
  return {
    load: (k) => {
      const t = globalThis.localStorage?.getItem(k);
      return t ? (JSON.parse(t) as unknown) : undefined;
    },
    save: (k, v) => globalThis.localStorage?.setItem(k, JSON.stringify(v)),
    remove: (k) => globalThis.localStorage?.removeItem(k),
  };
}

/** Executes storageKey for WarPivotGrid. */
export function handleStorageKey(host: PivotGridHost, suffix = ''): string {
  return `${host.stateOptions?.persistence?.key ?? 'war-pivot-grid'}${suffix}`;
}

/** Executes setPersistStatus for WarPivotGrid. */
export function setPersistStatus(host: PivotGridHost, status: string): void {
  if (host.persistStatus === status) return;
  host.persistStatus = status;
  host.emit('persistence-status', { status });
}

/** Executes getPersistenceStatus for WarPivotGrid. */
export function getPersistenceStatus(host: PivotGridHost): string {
  return host.persistStatus;
}

/** Executes queueSave for WarPivotGrid. */
export function handleQueueSave(host: PivotGridHost, env: WarPivotGridStateEnvelope, suffix = ''): void {
  const adapter = host.storage();
  if (!adapter) return;
  const job = { env, suffix };
  host.pendingJobs.set(suffix, job);
  if (host.savingNow) return;
  host.savingNow = (async () => {
    // Yield first: a synchronous adapter (localStorage) that throws would
    // otherwise finish host loop before `savingNow` is assigned, leaving a
    // stale promise that whenSaved() awaits forever.
    await Promise.resolve();
    while (host.pendingJobs.size) {
      const [s, j] = host.pendingJobs.entries().next().value as [
        string,
        { env: WarPivotGridStateEnvelope; suffix: string },
      ];
      host.pendingJobs.delete(s);
      host.setPersistStatus('saving');
      try {
        await adapter.save(host.storageKey(j.suffix), j.env);
        host.setPersistStatus('saved');
      } catch (error) {
        host.setPersistStatus('error');
        host.emit('persistence-error', { error: String(error), op: 'save' });
      }
    }
    host.savingNow = undefined;
    host.setPersistStatus('idle');
  })();
}

/** Executes whenSaved for WarPivotGrid. */
export async function handleWhenSaved(host: PivotGridHost): Promise<void> {
  while (host.savingNow) await host.savingNow;
}

/** Executes clearPersistedState for WarPivotGrid. */
export async function handleClearPersistedState(host: PivotGridHost): Promise<void> {
  const a = host.storage();
  if (!a) return;
  try {
    await a.remove(host.storageKey());
  } catch (error) {
    host.emit('persistence-error', { error: String(error), op: 'remove' });
  }
}
