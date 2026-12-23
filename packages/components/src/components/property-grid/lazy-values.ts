/** Properties whose value is loaded when their row is first opened. */
import { createNodeCopy, getPath, setPath } from './object-path.js';
import { getRowId, getState } from './grid-state.js';
import { parsePath } from './object-path.js';
import type { PropertyRow } from './property-row.js';
import type { WarPropertyGrid } from './war-property-grid.js';

export interface Load {
  status: 'loading' | 'done' | 'error';
  value?: unknown;
  readonly controller: AbortController;
}

/** Puts a loaded value in the clean copy, so it does not count as a change. */
function applyBaseline(
  host: WarPropertyGrid,
  path: readonly string[],
  value: unknown,
): void {
  const state = getState(host);
  state.baselines = state.baselines.map((baseline) =>
    setPath(baseline, path, createNodeCopy(value as object), false),
  );
}

/** The loader's answer, or a failure when it takes longer than the limit. */
function withTimeout(
  host: WarPropertyGrid,
  answer: PromiseLike<unknown>,
  controller: AbortController,
): Promise<unknown> {
  if (!host.loadTimeoutMs) return Promise.resolve(answer);
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      controller.abort();
      reject(new Error('timeout'));
    }, host.loadTimeoutMs);
    void answer.then(
      (value) => {
        clearTimeout(timer);
        resolve(value);
      },
      (error: unknown) => {
        clearTimeout(timer);
        reject(error instanceof Error ? error : new Error(String(error)));
      },
    );
  });
}

/** Loads the value of a row once; a late answer for other data is dropped. */
export async function startLoad(
  host: WarPropertyGrid,
  row: PropertyRow,
): Promise<void> {
  const state = getState(host);
  if (state.loads.has(row.id)) return;
  const controller = new AbortController();
  const load: Load = { status: 'loading', controller };
  state.loads.set(row.id, load);
  const parent = row.path.slice(0, -1);
  const owner = getPath(state.targets[0], parent);
  const isStale = () =>
    state.loads.get(row.id) !== load ||
    getPath(state.targets[0], parent) !== owner;
  let failure: unknown;
  try {
    const answer = row.descriptor.load!(controller.signal);
    load.value = await withTimeout(host, answer, controller);
  } catch (error) {
    failure = error;
  }
  if (isStale()) {
    if (state.loads.get(row.id) === load) state.loads.delete(row.id);
  } else if (failure === undefined) {
    load.status = 'done';
    if (typeof load.value === 'object' && load.value)
      applyBaseline(host, row.path, load.value);
  } else {
    load.status = 'error';
    host.onLoadError?.({ path: row.path, error: failure });
  }
  host.requestUpdate();
}

/** Closing a row that is still loading cancels the request. */
export function stopLoad(host: WarPropertyGrid, id: string): void {
  const state = getState(host);
  const load = state.loads.get(id);
  if (load?.status !== 'loading') return;
  load.controller.abort();
  state.loads.delete(id);
}

export function stopLoads(host: WarPropertyGrid): void {
  for (const id of getState(host).loads.keys()) stopLoad(host, id);
}

/** Forgets a failed (or old) load, so that the row loads again. */
export function retryLoad(
  host: WarPropertyGrid,
  path: string | readonly (string | number)[],
): void {
  const keys = parsePath(path, host.pathSyntax);
  if (!keys) return;
  const state = getState(host);
  state.loads.get(getRowId(keys))?.controller.abort();
  state.loads.delete(getRowId(keys));
  host.requestUpdate();
}

/**
 * Before a write below a loaded value, puts it in the object. False while the
 * value is not there yet: such a write is refused.
 */
export function applyLoaded(
  host: WarPropertyGrid,
  path: readonly string[],
): boolean {
  const state = getState(host);
  if (!state.loads.size) return true;
  for (let end = 1; end < path.length; end++) {
    const part = path.slice(0, end);
    const load = state.loads.get(getRowId(part));
    if (!load) continue;
    if (load.status !== 'done') return false;
    for (const target of state.targets)
      if (getPath(target, part) !== load.value)
        setPath(target, part, load.value, true);
  }
  return true;
}
