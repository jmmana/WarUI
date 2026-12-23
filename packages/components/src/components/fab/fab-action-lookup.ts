import type { WarFabActionItem } from './fab-dial.js';
import type { FabHost } from './fab-host.js';

/** Executes listButtons for WarFab. */
export function getListButtons(host: FabHost, list: Element | null): HTMLElement[] {
  return Array.from(list?.children ?? []).flatMap((item) =>
    Array.from(item.children).filter((child): child is HTMLElement =>
      child.hasAttribute('data-action'),
    ),
  );
}

/** Executes topButtons for WarFab. */
export function getTopButtons(host: FabHost): HTMLElement[] {
  return getListButtons(host, host.renderRoot.querySelector('.list[data-level="0"]'));
}

/** Executes actionButton for WarFab. */
export function getActionButton(host: FabHost, id: string): HTMLElement | undefined {
  return Array.from(
    host.renderRoot.querySelectorAll<HTMLElement>('[data-action]'),
  ).find((button) => button.dataset.id === id);
}

/** Executes shownLists for WarFab. */
export function getShownLists(host: FabHost): { items: WarFabActionItem[]; level: number }[] {
  const lists = [{ items: host.items, level: 0 }];
  for (const [index, id] of host.path.entries()) {
    const parent = lists[index]?.items.find((item) => item.id === id);
    if (!parent?.children.length) break;
    lists.push({ items: parent.children, level: index + 1 });
  }
  return lists;
}
