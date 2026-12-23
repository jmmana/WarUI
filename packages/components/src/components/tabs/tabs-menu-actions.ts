import type { Tab } from './tabs-types.js';
import type { TabsHost } from './tabs-host.js';

/** Executes actions for WarTabs. */
export function getMenuActions(host: TabsHost, value: string): [string, () => void][] {
  const tab = host.find(value);
  if (!tab) return [];
  const at = host.indexIn(host.raw(), value);
  const others = (list: Tab[]) => {
    for (const other of list) void host.close(other.value);
  };
  return [
    [host.text('tabsDuplicate'), () => host.duplicate(value)],
    [host.text('tabsMoveLeft'), () => host.move(value, at - 1)],
    [host.text('tabsMoveRight'), () => host.move(value, at + 1)],
    [
      host.text(tab.pinned ? 'tabsUnpin' : 'tabsPin'),
      () => host.pin(value, !tab.pinned),
    ],
    ...(host.renamable
      ? [
          [host.text('tabsRename'), () => (host.editing = value)] as [
            string,
            () => void,
          ],
        ]
      : []),
    ...(host.detachable
      ? [
          [host.text('tabsDetach'), () => host.detach(value)] as [
            string,
            () => void,
          ],
        ]
      : []),
    [host.text('tabsCloseTab'), () => void host.close(value)],
    [
      host.text('tabsCloseOthers'),
      () => others(host.tabs().filter((other) => other.value !== value)),
    ],
    [
      host.text('tabsCloseAfter'),
      () => {
        const tabs = host.tabs();
        others(tabs.slice(tabs.findIndex((o) => o.value === value) + 1));
      },
    ],
  ];
}

/** Executes placeMenu for WarTabs. */
export function setMenuPosition(self: TabsHost): void {
  if (self.menu?.type !== 'actions') return;
  const popup = self.renderRoot.querySelector<HTMLElement>('.menu');
  const tab = self.button(self.menu.value);
  if (!popup || !tab) return;
  popup.style.left = popup.style.top = '0px';
  const origin = popup.getBoundingClientRect();
  const anchor = tab.getBoundingClientRect();
  const host = self.getBoundingClientRect();
  const left = Math.max(
    host.left,
    Math.min(anchor.left, host.right - origin.width),
  );
  popup.style.left = `${left - origin.left}px`;
  popup.style.top = `${anchor.bottom - origin.top}px`;
}
