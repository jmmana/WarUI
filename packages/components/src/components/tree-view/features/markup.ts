/** Data written as a nested list inside the element (loaded when there is one). */
import type { ReactiveController } from 'lit';
import type { TreeViewHost } from '../tree-view-host.js';
import type { WarTreeItem } from '../tree-view-types.js';

const LISTS = ':scope > ul, :scope > ol';

/** The items a `<ul>` or `<ol>` describes. */
export function parseList(list: Element, path = ''): WarTreeItem[] {
  return [...list.querySelectorAll(':scope > li')].map((entry, index) => {
    const place = path ? `${path}/${index}` : String(index);
    const copy = entry.cloneNode(true) as Element;
    for (const nested of copy.querySelectorAll('ul, ol')) nested.remove();
    const link = copy.querySelector('a[href]');
    const children = entry.querySelector(LISTS);
    const data = (entry as HTMLElement).dataset;
    const item: WarTreeItem = {
      id: data.key ?? (entry.id || place),
      label: copy.textContent?.replace(/\s+/g, ' ').trim() ?? '',
    };
    if (link) item.href = link.getAttribute('href')!;
    if (link?.getAttribute('target'))
      item.target = link.getAttribute('target')!;
    if (data.icon) item.icon = data.icon;
    if (data.expanded !== undefined) item.expanded = true;
    if (entry.getAttribute('aria-disabled') === 'true' || 'disabled' in data)
      item.disabled = true;
    if (data.lazy !== undefined) item.hasChildren = true;
    if (children) item.children = parseList(children, place);
    return item;
  });
}

/** Keeps `items` in step with the list in the light DOM. */
export function createController(host: TreeViewHost): ReactiveController {
  let observer: MutationObserver | undefined;
  let own: readonly WarTreeItem[] | undefined;
  const read = () => {
    const list = host.querySelector(LISTS);
    // Items given by the application win over the markup.
    if (!list || (host.items.length && host.items !== own)) return;
    own = parseList(list);
    host.items = own;
  };
  return {
    hostConnected() {
      read();
      observer = new MutationObserver(read);
      observer.observe(host, {
        childList: true,
        subtree: true,
        characterData: true,
        attributes: true,
      });
    },
    hostDisconnected() {
      observer?.disconnect();
    },
  };
}
