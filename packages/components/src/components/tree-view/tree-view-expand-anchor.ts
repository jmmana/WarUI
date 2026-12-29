/** Keeps the view on the same node when many open or close at once. */
import type { TreeViewHost } from './tree-view-host.js';

/**
 * Notes the focused row, or else the first in view, and returns what puts it
 * (or its nearest ancestor left on screen) back at the same height.
 */
export function getScrollAnchor(host: TreeViewHost): () => Promise<void> {
  const tree = host.shadowRoot?.querySelector<HTMLElement>('[part="tree"]');
  const getRows = () => [
    ...(tree?.querySelectorAll<HTMLElement>('.row') ?? []),
  ];
  const top = tree?.getBoundingClientRect().top ?? 0;
  const getOffset = (row: HTMLElement) => row.getBoundingClientRect().top - top;
  const focused = host.shadowRoot?.activeElement;
  const anchor =
    getRows().find((row) => row === focused && getOffset(row) >= 0) ??
    getRows().find((row) => getOffset(row) >= 0);
  const key = anchor?.dataset.key;
  if (!tree?.scrollTop || !anchor || !key) return async () => {};
  const offset = getOffset(anchor);
  const height = anchor.offsetHeight;
  return async () => {
    await host.updateComplete;
    const rows = host.visibleRows();
    let node = host.data.model.getNode(key);
    while (node && !rows.some((row) => row.key === node!.id))
      node = node.parent;
    const at = rows.findIndex((row) => row.key === node?.id);
    if (at < 0) return;
    // Brings the row into the drawn window, then sets its exact place.
    tree.scrollTop = at * height - offset;
    host.requestUpdate();
    await host.updateComplete;
    const row = getRows().find((entry) => entry.dataset.key === node!.id);
    if (row) tree.scrollTop += getOffset(row) - offset;
  };
}
