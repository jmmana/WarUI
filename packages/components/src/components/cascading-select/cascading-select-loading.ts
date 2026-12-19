import { cascadingSelectBuildTree, cascadingSelectFindByPath, cascadingSelectFormatMessage, cascadingSelectNormalize, cascadingSelectPath, cascadingSelectWalk, type CascadingNode } from './cascading-model.js';
import type { CascadingSelectHost } from './cascading-select-host.js';
import { getCascadingSelectInternals } from './cascading-select-internals.js';
import type { WarCascadingSelect } from './war-cascading-select.js';
import { tree, problems, msgs, getConfig, syncFromValue } from './cascading-select-state.js';
import { lang, say } from './cascading-select-theme.js';
import { clear } from './cascading-select-form.js';
import { searchOptions } from './cascading-select-search.js';

/** Executes setOptions for WarCascadingSelect. */
export function setOptions(host: CascadingSelectHost, options: readonly unknown[]): void {
  host.options = options;
}

/** Merges freshly loaded raw items into the node's children. */
function mergeLoaded(host: CascadingSelectHost, node: CascadingNode, raw: readonly unknown[], append: boolean): void {
  const internals = getCascadingSelectInternals(host);
  const previous = append ? node.children : [];
  const config = getConfig(host);
  cascadingSelectBuildTree(
    raw,
    {
      ...config,
      idField: undefined as unknown as string,
      parentField: undefined as unknown as string,
    },
    { parent: node, nodes: internals.tree.nodes },
  );
  node.children = [...previous, ...node.children];
  node.lazy = false;
  node.leaf = node.children.length === 0;
  internals.loaded.set(node.key, Date.now());
  internals.index = undefined;
  syncFromValue(host);
  say(host, 
    cascadingSelectFormatMessage(
      host.msgs.loaded,
      { count: node.children.length },
      lang(host),
    ),
  );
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
  try {
    const offset = append ? node.children.length : 0;
    const result = await schedule(host, () =>
      Promise.resolve(
        host.loadData!(node, controller.signal, {
          offset,
          limit: host.pageSize,
        }),
      ),
    );
    if (controller.signal.aborted || internals.disposed) return;
    const raw = Array.isArray(result)
      ? (result as readonly unknown[])
      : (result as { items: readonly unknown[] }).items;
    const total = Array.isArray(result)
      ? undefined
      : (result as { total?: number }).total;
    if (total !== undefined) internals.totals.set(node.key, total);
    mergeLoaded(host, node, raw, append);
  } catch (error) {
    if (!controller.signal.aborted) {
      internals.errors.set(node.key, error);
      host.emit('loaderror', { node, error });
    }
  } finally {
    internals.controllers.delete(controller);
    internals.loading.delete(node.key);
    host.requestUpdate();
  }
}

/** Executes schedule for WarCascadingSelect. */
export function schedule<T>(host: CascadingSelectHost, job: () => Promise<T>): Promise<T> {
  const internals = getCascadingSelectInternals(host);
  return new Promise<T>((resolve, reject) => {
    const run = () => {
      internals.running += 1;
      job()
        .then(resolve, reject)
        .finally(() => {
          internals.running -= 1;
          internals.queue.shift()?.();
          if (internals.running === 0 && internals.loading.size === 0)
            for (const done of internals.idle.splice(0)) done();
        });
    };
    if (internals.running < Math.max(1, host.maxConcurrent)) run();
    else internals.queue.push(run);
  });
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

/** Executes cancelPending for WarCascadingSelect. */
export function cancelPending(host: CascadingSelectHost): void {
  const internals = getCascadingSelectInternals(host);
  abortAll(host);
  internals.queue = [];
}

/** Executes abortAll for WarCascadingSelect. */
export function abortAll(host: CascadingSelectHost): void {
  const internals = getCascadingSelectInternals(host);
  for (const c of internals.controllers) c.abort();
  internals.controllers.clear();
  internals.loading.clear();
  clearTimeout(internals.searchTimer);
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

/** Executes dispose for WarCascadingSelect. */
export function dispose(host: CascadingSelectHost): void {
  const internals = getCascadingSelectInternals(host);
  abortAll(host);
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
