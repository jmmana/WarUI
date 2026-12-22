import { cascadingSelectFindByPath, cascadingSelectNormalize, cascadingSelectPath, cascadingSelectWalk, type CascadingNode } from './cascading-model.js';
import { featureModule, loadFeature } from '../../base/features.js';
import type * as Loader from './features/load-data.js';
import type { CascadingSelectHost } from './cascading-select-host.js';
import { getCascadingSelectInternals } from './cascading-select-internals.js';
import { say } from './cascading-select-theme.js';
import './cascading-select-form.js';
import { searchOptions } from './cascading-select-search.js';

/** Executes setOptions for WarCascadingSelect. */
export function setOptions(host: CascadingSelectHost, options: readonly unknown[]): void {
  host.options = options;
}

/** Executes load for WarCascadingSelect. */
export async function load(host: CascadingSelectHost, node: CascadingNode, force = false, append = false,): Promise<void> {
  const internals = getCascadingSelectInternals(host);
  if (!host.loadData || internals.loading.has(node.key)) return;
  const at = internals.loaded.get(node.key);
  const fresh =
    at !== undefined &&
    (host.cacheTtl <= 0 || Date.now() - at < host.cacheTtl);
  if (fresh && host.cache && !force && node.children.length > 0) return;
  internals.loading.add(node.key);
  internals.errors.delete(node.key);
  say(host, host.msgs.loading);
  host.requestUpdate();
  const controller = new AbortController();
  internals.controllers.add(controller);
  const loadData = host.loadData;
  try {
    const run =
      featureModule<typeof Loader>(host, 'loadData') ??
      (await loadFeature<typeof Loader>(host, 'loadData'));
    if (!controller.signal.aborted) {
      if (!run) throw new Error('The loading code could not be loaded.');
      await run.handleLoad(host, node, loadData, controller.signal, append);
    }
  } catch (error) {
    if (!controller.signal.aborted) {
      internals.errors.set(node.key, error);
      host.emit('loaderror', { node, error });
    }
  } finally {
    internals.controllers.delete(controller);
    internals.loading.delete(node.key);
    host.requestUpdate();
    handleIdle(host);
  }
}

/** Releases the `whenIdle` waiters when nothing runs or loads. */
export function handleIdle(host: CascadingSelectHost): void {
  const internals = getCascadingSelectInternals(host);
  if (
    internals.running === 0 &&
    internals.loading.size === 0 &&
    !internals.remoteLoading
  )
    for (const done of internals.idle.splice(0)) done();
}

/** Executes loadMore for WarCascadingSelect. */
export function loadMore(host: CascadingSelectHost, path?: readonly unknown[]): void {
  const internals = getCascadingSelectInternals(host);
  const node = path
    ? cascadingSelectFindByPath(internals.tree.roots, path)
    : internals.path.at(-1);
  if (node) void load(host, node, true, true);
}

/** Executes retry for WarCascadingSelect. */
export function retry(host: CascadingSelectHost): void {
  const internals = getCascadingSelectInternals(host);
  for (const key of [...internals.errors.keys()]) {
    const node = internals.tree.nodes.get(key);
    if (node) void load(host, node, true);
  }
}

/** Executes reload for WarCascadingSelect. */
export function reload(host: CascadingSelectHost, path?: readonly unknown[]): void {
  const internals = getCascadingSelectInternals(host);
  const node = path
    ? cascadingSelectFindByPath(internals.tree.roots, path)
    : internals.path.at(-1);
  if (node) void load(host, node, true);
}

/** Executes invalidate for WarCascadingSelect. */
export function invalidate(host: CascadingSelectHost, path?: readonly unknown[]): void {
  const internals = getCascadingSelectInternals(host);
  if (!path) return host.clearCache();
  const node = cascadingSelectFindByPath(internals.tree.roots, path);
  if (!node) return;
  internals.loaded.delete(node.key);
  node.children = [];
  node.lazy = true;
  host.requestUpdate();
}

/** Executes clearCache for WarCascadingSelect. */
export function clearCache(host: CascadingSelectHost): void {
  const internals = getCascadingSelectInternals(host);
  internals.loaded.clear();
}

/** Executes handleCancel for WarCascadingSelect. */
export function handleCancel(host: CascadingSelectHost): void {
  const internals = getCascadingSelectInternals(host);
  handleAbort(host);
  internals.queue = [];
}

/** Executes handleAbort for WarCascadingSelect. */
export function handleAbort(host: CascadingSelectHost): void {
  const internals = getCascadingSelectInternals(host);
  for (const c of internals.controllers) c.abort();
  internals.controllers.clear();
  internals.loading.clear();
  clearTimeout(internals.searchTimer);
  internals.aborts += 1;
  // A search still waiting for its code is over now.
  if (!featureModule(host, 'loadData')) internals.remoteLoading = false;
  handleIdle(host);
}

/** Executes whenIdle for WarCascadingSelect. */
export function whenIdle(host: CascadingSelectHost): Promise<void> {
  const internals = getCascadingSelectInternals(host);
  return new Promise((resolve) => {
    if (
      internals.running === 0 &&
      internals.loading.size === 0 &&
      !internals.remoteLoading
    )
      resolve();
    else internals.idle.push(resolve);
  });
}

/** Executes handleDispose for WarCascadingSelect. */
export function handleDispose(host: CascadingSelectHost): void {
  const internals = getCascadingSelectInternals(host);
  handleAbort(host);
  internals.tree = { roots: [], nodes: new Map(), problems: [], size: 0 };
  internals.loaded.clear();
  internals.index = undefined;
  internals.disposed = true;
}

/** Executes memoryStats for WarCascadingSelect. */
export function memoryStats(host: CascadingSelectHost): { nodes: number; cached: number; controllers: number } {
  const internals = getCascadingSelectInternals(host);
  return {
    nodes: internals.tree.nodes.size,
    cached: internals.loaded.size,
    controllers: internals.controllers.size,
  };
}

/** Executes nodeStats for WarCascadingSelect. */
export function nodeStats(host: CascadingSelectHost): { built: number; loaded: number } {
  const internals = getCascadingSelectInternals(host);
  return { built: internals.tree.nodes.size, loaded: internals.loaded.size };
}

/** Executes pathValues for WarCascadingSelect. */
export function pathValues(host: CascadingSelectHost, node: CascadingNode): unknown[] {
  const internals = getCascadingSelectInternals(host);
  let found = internals.pathCache.get(node.key);
  if (!found) {
    found = cascadingSelectPath(node).map((n) => n.value);
    internals.pathCache.set(node.key, found);
  }
  return found;
}

/** Computes pathCacheSize for WarCascadingSelect. */
export function pathCacheSize(host: CascadingSelectHost): number {
  const internals = getCascadingSelectInternals(host);
  return internals.pathCache.size;
}

/** Executes clearPathCache for WarCascadingSelect. */
export function clearPathCache(host: CascadingSelectHost): void {
  const internals = getCascadingSelectInternals(host);
  internals.pathCache.clear();
}

/** Executes getMetrics for WarCascadingSelect. */
export function getMetrics(host: CascadingSelectHost): { renders: number; nodes: number; indexMs: number } {
  const internals = getCascadingSelectInternals(host);
  return {
    renders: internals.renders,
    nodes: internals.tree.size,
    indexMs: internals.indexStats.ms,
  };
}

/** Computes renderStats for WarCascadingSelect. */
export function renderStats(host: CascadingSelectHost): { renders: number; lastMs: number } {
  const internals = getCascadingSelectInternals(host);
  return { renders: internals.renders, lastMs: internals.renderMs };
}

/** Executes loadModule for WarCascadingSelect. */
export async function loadModule(host: CascadingSelectHost, name: string): Promise<void> {
  const internals = getCascadingSelectInternals(host);
  internals.modules.add(name);
  await Promise.resolve();
  host.emit('moduleloaded', { name });
}

/** Executes buildIndex for WarCascadingSelect. */
export function buildIndex(host: CascadingSelectHost): number {
  const internals = getCascadingSelectInternals(host);
  const start = performance.now();
  const options = searchOptions(host);
  internals.index = [];
  cascadingSelectWalk(internals.tree.roots, (node) =>
    internals.index!.push({
      node,
      hay: cascadingSelectNormalize(
        [node.label, ...node.keywords].join('\u0000'),
        options,
      ),
    }),
  );
  internals.indexStats = {
    entries: internals.index.length,
    ms: performance.now() - start,
  };
  return internals.index.length;
}

/** Computes indexStats for WarCascadingSelect. */
export function indexStats(host: CascadingSelectHost): { entries: number; ms: number } {
  const internals = getCascadingSelectInternals(host);
  return internals.indexStats;
}
