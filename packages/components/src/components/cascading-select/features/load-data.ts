// Lazy children, remote search and value resolving; loaded once one of their functions is set.
import { cascadingSelectBuildTree, cascadingSelectFormatMessage, cascadingSelectWalk, type CascadingNode } from '../cascading-model.js';
import type { CascadingLoader } from '../cascading-select-types.js';
import type { CascadingSelectHost } from '../cascading-select-host.js';
import { getCascadingSelectInternals } from '../cascading-select-internals.js';
import { handleIdle } from '../cascading-select-loading.js';
import { getConfig, syncFromValue } from '../cascading-select-state.js';
import { lang, say } from '../cascading-select-theme.js';

/** Merges freshly loaded raw items into the node's children. */
function applyLoaded(host: CascadingSelectHost, node: CascadingNode, raw: readonly unknown[], append: boolean): void {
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

/** Executes handleQueue for WarCascadingSelect. */
export function handleQueue<T>(host: CascadingSelectHost, job: () => Promise<T>): Promise<T> {
  const internals = getCascadingSelectInternals(host);
  return new Promise<T>((resolve, reject) => {
    const run = () => {
      internals.running += 1;
      job()
        .then(resolve, reject)
        .finally(() => {
          internals.running -= 1;
          internals.queue.shift()?.();
          handleIdle(host);
        });
    };
    if (internals.running < Math.max(1, host.maxConcurrent)) run();
    else internals.queue.push(run);
  });
}

/** Runs one load of a node's children through the queue and merges the result. */
export async function handleLoad(
  host: CascadingSelectHost,
  node: CascadingNode,
  loadData: CascadingLoader,
  signal: AbortSignal,
  append: boolean,
): Promise<void> {
  const internals = getCascadingSelectInternals(host);
  const offset = append ? node.children.length : 0;
  const result = await handleQueue(host, () =>
    Promise.resolve(loadData(node, signal, { offset, limit: host.pageSize })),
  );
  if (signal.aborted || internals.disposed) return;
  const raw = Array.isArray(result)
    ? (result as readonly unknown[])
    : (result as { items: readonly unknown[] }).items;
  const total = Array.isArray(result)
    ? undefined
    : (result as { total?: number }).total;
  if (total !== undefined) internals.totals.set(node.key, total);
  applyLoaded(host, node, raw, append);
}

/** Executes handleRemote for WarCascadingSelect. */
export async function handleRemote(host: CascadingSelectHost, text: string): Promise<void> {
  const internals = getCascadingSelectInternals(host);
  host.emit('searchrequest', { text });
  for (const c of internals.controllers) c.abort();
  const controller = new AbortController();
  internals.controllers.add(controller);
  internals.remoteLoading = true;
  host.requestUpdate();
  try {
    const raw = await Promise.resolve(
      host.remoteSearch!(text, controller.signal),
    );
    if (controller.signal.aborted || text !== internals.query) return;
    const found = cascadingSelectBuildTree(raw, getConfig(host));
    const leaves: CascadingNode[] = [];
    cascadingSelectWalk(found.roots, (n) => {
      if (n.children.length === 0) leaves.push(n);
    });
    internals.remote = leaves;
    internals.active = leaves[0];
  } catch (error) {
    if (!controller.signal.aborted)
      host.emit('loaderror', { node: undefined, error });
  } finally {
    internals.controllers.delete(controller);
    // An aborted search was replaced or cancelled; the flag is no longer its own.
    if (!controller.signal.aborted) internals.remoteLoading = false;
    host.requestUpdate();
    handleIdle(host);
  }
}

/** Executes resolvePending for WarCascadingSelect. */
export async function resolvePending(host: CascadingSelectHost, pending: unknown[]): Promise<void> {
  const internals = getCascadingSelectInternals(host);
  for (const item of pending) {
    try {
      const path = await host.resolveValue!(item);
      const node = await host.expandTo(path, false);
      if (node) {
        internals.checked.add(node.key);
        host.emit('valueresolved', { value: item, path });
      }
    } catch (error) {
      host.emit('loaderror', { node: undefined, error });
    }
  }
  host.requestUpdate();
}
