import type { PivotGridHost } from './pivot-grid-host.js';
import { decodeState } from './pivot-state.js';

/** Applies a state payload and reports whether it was accepted. */
function applyBootState(host: PivotGridHost, state: unknown, source: string): boolean {
  return host.setState(state, { source }).ok;
}

/** Restores the state from the URL, falling through on a bad link. */
function loadUrlState(host: PivotGridHost, next: () => void): void {
  const v = host.readUrl();
  if (v) {
    try {
      host.stateLast = host.getStatePayload();
      if (applyBootState(host, decodeState(v), 'url')) return host.finishBoot();
    } catch {
      /* a bad link falls through */
    }
  }
  return next();
}

/** Restores the state from the storage adapter, sync or async. */
function loadStorageState(host: PivotGridHost, adapter: NonNullable<ReturnType<PivotGridHost['storage']>>, next: () => void): void {
  host.setPersistStatus('loading');
  const done = (value: unknown) => {
    host.setPersistStatus('idle');
    host.stateLast = host.getStatePayload();
    if (value !== undefined && value !== null && applyBootState(host, value, 'restore'))
      return host.finishBoot();
    next();
  };
  const fail = (error: unknown) => {
    host.setPersistStatus('error');
    host.emit('persistence-error', { error: String(error), op: 'load' });
    next();
  };
  try {
    const got = adapter.load(host.storageKey());
    if (got && typeof (got as Promise<unknown>).then === 'function')
      void (got as Promise<unknown>).then(done, fail);
    else done(got);
  } catch (error) {
    fail(error);
  }
}

/** Restores the state from the default saved view. */
function loadDefaultViewState(host: PivotGridHost, next: () => void): void {
  const v = host.viewList.find((x) => x.id === host.defaultViewId);
  if (v) {
    host.stateLast = host.getStatePayload();
    host.activeViewId = v.id;
    if (applyBootState(host, v.state, 'view')) return host.finishBoot();
  }
  return next();
}

/** Runs one startup step and moves to the next when it does not apply. */
function handleBootStep(host: PivotGridHost, order: readonly string[], index: number): void {
  const step = order[index];
  if (step === undefined) {
    host.stateLast = host.getStatePayload();
    host.dirtyNow = host.isDirty();
    return;
  }
  const next = () => handleBootStep(host, order, index + 1);
  const adapter = host.storage();
  const p = host.stateOptions?.persistence;
  if (step === 'url' && host.stateOptions?.urlSync?.enabled)
    return loadUrlState(host, next);
  if (step === 'storage' && adapter && p?.autoRestore)
    return loadStorageState(host, adapter, next);
  if (step === 'defaultView' && host.defaultViewId)
    return loadDefaultViewState(host, next);
  if (step === 'initialState' && host.stateOptions?.initialState) {
    host.stateLast = host.getStatePayload();
    if (applyBootState(host, host.stateOptions.initialState, 'restore'))
      return host.finishBoot();
  }
  next();
}

/** Executes bootState for WarPivotGrid. */
export function handleBootState(host: PivotGridHost): void {
  if (host.stateBooted) return;
  host.stateBooted = true;
  host.stateInitial = host.getStatePayload();
  const p = host.stateOptions?.persistence;
  host.defaultViewId = host.stateOptions?.views?.defaultViewId;
  const order = p?.startupOrder ?? [
    'url',
    'storage',
    'defaultView',
    'initialState',
  ];
  handleBootStep(host, order, 0);
  host.setupUrlAndTabs();
}

/** Executes finishBoot for WarPivotGrid. */
export function handleFinishBoot(host: PivotGridHost): void {
  host.stateLast = host.getStatePayload();
  host.dirtyNow = host.isDirty();
}

/** Executes teardownState for WarPivotGrid. */
export function closeTeardownState(host: PivotGridHost): void {
  clearTimeout(host.stateTimerA);
  if (host.popHandler)
    globalThis.removeEventListener('popstate', host.popHandler);
  host.popHandler = undefined;
  host.channel?.close();
  host.channel = undefined;
}
