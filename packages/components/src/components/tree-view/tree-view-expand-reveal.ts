/** Opening the way to a node, and the loading of branches not yet asked for. */
import type { TreeNode } from './tree-view-data.js';
import type {
  WarTreeBulkOptions,
  WarTreeExpandReason,
  WarTreeRevealOptions,
  WarTreeRevealResult,
} from './tree-view-expand-types.js';
import type { TreeViewHost } from './tree-view-host.js';

/** The ancestors of a node, asking `resolvePath` for one that is not here. */
export async function loadPath(
  host: TreeViewHost,
  key: string,
): Promise<readonly string[] | undefined> {
  host.getExpandedKeys(); // Takes data given a moment ago.
  const model = host.data.model;
  if (model.getNode(key)) return model.getAncestors(key).map((node) => node.id);
  try {
    return (await host.resolvePath?.(key))?.map(String);
  } catch {
    return undefined;
  }
}

/** Opens the path, level by level, until it ends or a node refuses. */
export async function openPath(
  host: TreeViewHost,
  path: readonly string[],
  reason: WarTreeExpandReason,
  isStale: () => boolean,
): Promise<{ expandedKeys: string[]; blockedAt?: string }> {
  const model = host.data.model;
  const expandedKeys: string[] = [];
  for (const id of path) {
    const node = model.getNode(id);
    if (!node) break;
    if (model.isLazy(node)) await model.loadNode(node);
    if (isStale()) break;
    if (model.expanded.has(node.id)) continue;
    if (!host.setOpen(node.id, true, reason))
      return { expandedKeys, blockedAt: node.id };
    expandedKeys.push(node.id);
    await host.updateComplete;
  }
  return { expandedKeys };
}

/** Selects, scrolls and focuses as asked, once the node is on screen. */
async function applyArrival(
  host: TreeViewHost,
  key: string,
  { scroll = true, focus, select, align }: WarTreeRevealOptions,
): Promise<boolean> {
  await host.updateComplete;
  if (!host.visibleRows().some((row) => row.key === key)) return false;
  // The virtual renderer always draws the focused row.
  const inner = host as unknown as {
    focusedKey: string;
    commitSelection(keys: string[]): void;
  };
  inner.focusedKey = key;
  if (select) inner.commitSelection([key]);
  host.requestUpdate();
  await host.updateComplete;
  const row = [...host.shadowRoot!.querySelectorAll<HTMLElement>('.row')].find(
    (element) => element.dataset.key === key,
  );
  if (focus) row?.focus({ preventScroll: true });
  else host.announce(host.message('treeView.revealed'));
  if (scroll)
    row?.scrollIntoView?.({ block: align ?? 'nearest', inline: 'nearest' });
  return true;
}

/** `revealNode`: a later call cancels the one under way. */
export async function openRevealed(
  host: TreeViewHost,
  key: string,
  options: WarTreeRevealOptions,
  isStale: () => boolean,
): Promise<WarTreeRevealResult> {
  const path = await loadPath(host, key);
  if (!path || isStale()) return { found: false, expandedKeys: [] };
  const opened = await openPath(host, path, 'reveal', isStale);
  const found =
    !opened.blockedAt &&
    !isStale() &&
    !!host.data.model.getNode(key) &&
    (await applyArrival(host, key, options));
  return { found, ...opened };
}

/** Loads every branch in reach, a few at a time, without opening any. */
export async function loadBranches(
  host: TreeViewHost,
  { rootKey, concurrency = 4 }: WarTreeBulkOptions,
  depth = Infinity,
): Promise<void> {
  const model = host.data.model;
  const tried = new Set<TreeNode>();
  const getNext = () => {
    let next: TreeNode | undefined;
    model.forEachNode((node) => {
      if (next || tried.has(node) || node.level >= depth) return;
      let above = rootKey === undefined ? undefined : node.parent;
      while (above && above.id !== rootKey) above = above.parent;
      if (rootKey !== undefined && !above) return;
      if (model.isLazy(node) && node.loadState !== 'error') next = node;
    });
    return next;
  };
  const running = new Set<Promise<void>>();
  for (;;) {
    const node = running.size < Math.max(1, concurrency) && getNext();
    if (node) {
      tried.add(node);
      const load: Promise<void> = model
        .loadNode(node)
        .finally(() => running.delete(load));
      running.add(load);
    } else if (running.size) await Promise.race(running);
    else return;
  }
}
