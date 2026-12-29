/** Changes of many nodes at once, and what new data does to the open ones. */
import { devWarn, isDevMode } from '../../base/dev-warn.js';
import type { TreeNode, TreeViewRow } from './tree-view-data.js';
import type {
  WarTreeBulkOptions,
  WarTreeExpandReason,
  WarTreeNodeExpandDetail,
} from './tree-view-expand-types.js';
import type { TreeViewHost } from './tree-view-host.js';

type Change = [TreeNode, boolean, WarTreeNodeExpandDetail];

/** Whether the node is under `rootKey`; every node is when there is none. */
function isBelow(node: TreeNode, rootKey: string | undefined): boolean {
  if (rootKey === undefined) return true;
  let above = node.parent;
  while (above && above.id !== rootKey) above = above.parent;
  return !!above;
}

/** The nodes to change; a refused one is skipped with its descendants. */
function computeChanges(
  host: TreeViewHost,
  getWanted: (node: TreeNode) => boolean | undefined,
  reason: WarTreeExpandReason,
  { rootKey, emitPerNodeEvents }: WarTreeBulkOptions,
): Change[] {
  const model = host.data.model;
  const skipped = new Set<TreeNode>();
  const changes: Change[] = [];
  model.forEachNode((node) => {
    if (node.parent && skipped.has(node.parent)) return void skipped.add(node);
    const open = getWanted(node);
    if (open === undefined || model.expanded.has(node.id) === open) return;
    if (model.isLeafNode(node) || !isBelow(node, rootKey)) return;
    const item = host.data.item(node);
    if (!open && item.collapsible === false) return;
    const key = node.id;
    const level = node.level + 1;
    const detail = { key, node: item, item, level, reason };
    const name = open ? 'before-expand' : 'before-collapse';
    if (emitPerNodeEvents && !host.emitEvent(name, detail, true))
      return void skipped.add(node);
    changes.push([node, open, detail]);
  });
  return changes;
}

/**
 * One change of many nodes, told with one `war-expanded-change`: `getWanted`
 * says open, closed or leave. Says whether anything changed.
 */
export function setManyOpen(
  host: TreeViewHost,
  getWanted: (node: TreeNode) => boolean | undefined,
  reason: WarTreeExpandReason,
  options: WarTreeBulkOptions,
): boolean {
  host.getExpandedKeys(); // Takes data given a moment ago.
  const model = host.data.model;
  const emitPerNodeEvents = options.emitPerNodeEvents ?? host.emitPerNodeEvents;
  const given = { ...options, emitPerNodeEvents };
  const changes = computeChanges(host, getWanted, reason, given);
  if (!changes.length) return false;
  const next = new Set(model.expanded);
  for (const [node, open] of changes)
    if (open) next.add(node.id);
    else next.delete(node.id);
  const change = {
    key: options.rootKey ?? '',
    expanded: changes[0]![1],
    expandedKeys: [...next],
    reason,
  };
  if (!host.emitEvent('expanded-change', change, true)) return false;
  if (host.expandedKeys !== undefined) return true;
  applyChanges(host, changes, reason);
  if (emitPerNodeEvents)
    for (const [, open, detail] of changes)
      host.emitEvent(open ? 'expand' : 'collapse', detail);
  return true;
}

function applyChanges(
  host: TreeViewHost,
  changes: readonly Change[],
  reason: WarTreeExpandReason,
): void {
  const model = host.data.model;
  for (const open of [true, false]) {
    const ids = changes.filter((c) => c[1] === open).map((c) => c[0].id);
    if (ids.length) model.setMany(reason, open, ids);
  }
  if (host.abortOnCollapse !== false)
    for (const [node, open] of changes)
      if (!open) model.abortLoad(node, 'collapsed');
  host.data.loadExpanded();
  host.requestUpdate();
}

/**
 * Keeps or prunes the open keys that new data dropped, and gives the focus to
 * the previous sibling or the parent of a row that went away.
 */
export function handleDataUpdate(
  host: TreeViewHost,
  before: {
    open: readonly string[];
    rows: readonly TreeViewRow[];
    focused: string | undefined;
  },
): void {
  const model = host.data.model;
  const has = (key: string) => !!model.getNode(key);
  const asked = Array.from<string>(host.expandedKeys ?? []);
  const all = [...new Set([...before.open, ...asked])];
  const stale = all.filter((key) => !has(key));
  if (stale.length) {
    const policy = host.staleKeyPolicy ?? 'prune';
    host.emitEvent('stale-keys', { keys: stale, policy });
    if (policy === 'retain') for (const key of stale) model.expanded.add(key);
    else {
      const open = host.expandedKeys ? asked : [...model.expanded];
      host.emitEvent('expanded-change', {
        key: stale[0]!,
        expanded: false,
        expandedKeys: open.filter(has),
        reason: 'dataUpdate',
      });
    }
  }
  const { keyField, items } = host;
  if (isDevMode() && items.some((item) => item[keyField] === undefined))
    devWarn('war-tree-view', `items without "${keyField}" get keys by place.`);
  const { rows, focused } = before;
  const at = rows.findIndex((row) => row.key === focused);
  if (at < 0 || has(focused!)) return;
  const near = rows
    .slice(0, at)
    .reverse()
    .find((row) => row.level <= rows[at]!.level && has(row.key));
  // A tree without the focus does not take it.
  if (near && host.shadowRoot?.activeElement) host.focusKey(near.key);
  else if (near)
    (host as unknown as { focusedKey: string }).focusedKey = near.key;
  host.announce(host.message('treeView.nodeRemoved'));
}
