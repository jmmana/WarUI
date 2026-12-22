/** Hands the current slice of `items` to the list named by `for`. */
import type { WarDataPagerHost } from '../data-pager-host.js';

/** Writes page, size and rows on the target list, table body or grid. @exception default-path */
export function syncPageTarget(host: WarDataPagerHost): void {
  const id = host.forId?.trim();
  if (!id || !host.items) return;
  const root = host.getRootNode() as Document | ShadowRoot;
  const target = root.getElementById?.(id) as
    (HTMLElement & { items?: unknown }) | null | undefined;
  if (!target) return;
  const state = host.state;
  target.dataset.page = String(state.page);
  target.dataset.pageSize = String(state.pageSize);
  if ('items' in target) target.items = host.pageItems;
  else if (['UL', 'OL', 'TBODY'].includes(target.tagName)) {
    const tag = target.tagName === 'TBODY' ? 'tr' : 'li';
    target.replaceChildren(
      ...host.pageItems.map((item) => {
        const row = target.ownerDocument.createElement(tag);
        row.textContent = String(item);
        return row;
      }),
    );
  }
}
