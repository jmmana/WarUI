/** Which nodes can be edited, and where the focus goes afterwards. */
import type { TreeNode } from './tree-view-data.js';
import type { TreeViewHost } from './tree-view-host.js';

export interface EditRule {
  isEditable: boolean;
  reason: string;
}

/** Read at each start: the flag of the node or `isNodeEditable`, either one. */
export function getEditRule(host: TreeViewHost, node: TreeNode): EditRule {
  const item = host.data.item(node);
  const fallback = host.message('treeView.editReadOnly');
  if (host.disabled || host.data.isDisabled(node))
    return { isEditable: false, reason: fallback };
  if (host.readOnlyField && item[host.readOnlyField])
    return { isEditable: false, reason: fallback };
  try {
    const rule = host.isNodeEditable?.(item) ?? true;
    const isEditable = typeof rule === 'object' ? rule.editable : rule;
    const reason = typeof rule === 'object' ? rule.reason : undefined;
    return { isEditable, reason: reason ?? fallback };
  } catch (error) {
    console.error(error);
    return { isEditable: false, reason: fallback };
  }
}

/** The next node on show that can be edited, in the direction of `step`. */
export function getNextEditable(
  host: TreeViewHost,
  key: string,
  step: 1 | -1,
): string | undefined {
  const rows = host.visibleRows();
  let index = rows.findIndex((row) => row.key === key);
  if (index < 0) return undefined;
  while ((index += step) >= 0 && index < rows.length) {
    const row = rows[index]!;
    if (getEditRule(host, row.node).isEditable) return row.key;
  }
  return undefined;
}

/** Keys to try, best first, when the edited node is gone. */
export function getFallbackKeys(host: TreeViewHost, node: TreeNode): string[] {
  const list = node.parent ? node.parent.children : host.data.model.roots;
  const index = list.indexOf(node);
  return [node.id, list[index + 1]?.id, list[index - 1]?.id, node.parent?.id]
    .filter((key): key is string => key !== undefined)
    .map(String);
}

/** Moves the focus as `restoreFocus` says. */
export function setRestoredFocus(
  host: TreeViewHost,
  keys: readonly string[],
  reason: string,
): void {
  const { restoreFocus } = host;
  if (restoreFocus === 'none') return;
  const found = keys.find((key) => host.data.model.getNode(key));
  if (typeof restoreFocus === 'function') {
    const target = restoreFocus({ nodeId: keys[0]!, reason });
    if (typeof target === 'string') return host.focusKey(target);
    // After the update, or the tree would take the focus back.
    void host.updateComplete.then(() => target?.focus());
    return;
  }
  if (found !== undefined) return host.focusKey(found);
  void host.updateComplete.then(() =>
    host.shadowRoot?.querySelector<HTMLElement>('[tabindex="0"]')?.focus(),
  );
}
