import type { Tab } from './tabs-types.js';
import type { TabsHost } from './tabs-host.js';
import type { WarTabs } from './war-tabs.js';

/** Executes resize for WarTabs. */
export function resize(host: TabsHost, width: number): void {
  host.toggleAttribute('data-narrow', width < 320);
  if (host.responsive) {
    const { accordion = 0, select = 0 } = host.breakpoints;
    host.layout =
      width < select ? 'select' : width < accordion ? host.fallback : 'tabs';
  }
  host.reveal();
}

/** Executes reveal for WarTabs. */
export function reveal(host: TabsHost): void {
  host.button(host.current())?.scrollIntoView?.({
    block: 'nearest',
    inline: 'nearest',
  });
  const list = host.renderRoot.querySelector<HTMLElement>('.list');
  if (!list) return;
  host.toggleAttribute(
    'data-overflow-end',
    list.scrollWidth - list.clientWidth - Math.abs(list.scrollLeft) > 1,
  );
  if (list.scrollWidth > list.clientWidth + 1 && list.clientWidth)
    host.fire('overflow', {
      hidden: list.scrollWidth - list.clientWidth,
    });
  const mark = host.renderRoot.querySelector<HTMLElement>('.indicator');
  const button = host.button(host.current())?.parentElement;
  if (mark && button) {
    mark.style.setProperty('width', `${button.offsetWidth}px`);
    mark.style.setProperty('transform', `translateX(${button.offsetLeft}px)`);
  }
}

/** Executes scrollList for WarTabs. */
export function scrollList(host: TabsHost, direction: 1 | -1): void {
  const list = host.renderRoot.querySelector<HTMLElement>('.list');
  if (!list) return;
  const sign = host.direction === 'rtl' ? -direction : direction;
  list.scrollBy?.({
    left: sign * Math.max(80, list.clientWidth * 0.8),
    behavior: 'smooth',
  });
}

/** Executes checkStuck for WarTabs. */
export function checkStuck(host: TabsHost): void {
  if (!host.sticky) return;
  const top = host.getBoundingClientRect().top;
  host.toggleAttribute('data-stuck', top < host.offsetTop);
}

/** Executes actions for WarTabs. */
export function actions(host: TabsHost, value: string): [string, () => void][] {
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
export function placeMenu(self: TabsHost): void {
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

/** Executes renderMenu for WarTabs. */
export function renderMenu(host: TabsHost, hidden: Tab[]) {
  return host.renderFeature('menu', hidden);
}

/** Executes visible for WarTabs. */
export function visible(host: TabsHost, current: string): { tabs: Tab[]; hidden: Tab[] } {
  const collapsed = new Set(
    host.groups.filter((group) => group.collapsed).map((group) => group.id),
  );
  const all = host.tabs().filter(
    (tab) =>
      !tab.hidden &&
      (!tab.group || !collapsed.has(tab.group) || tab.value === current),
  );
  const limit =
    host.overflow === 'menu' ? host.maxVisible || 5 : host.maxRendered;
  if (!limit || all.length <= limit) return { tabs: all, hidden: [] };
  const at = all.findIndex((tab) => tab.value === current);
  let tabs: Tab[];
  if (host.overflow === 'menu') {
    // The current tab is promoted into the last visible place.
    tabs =
      at < limit
        ? all.slice(0, limit)
        : [...all.slice(0, limit - 1), all[at]!];
  } else {
    const start = Math.max(
      0,
      Math.min(at - Math.floor(limit / 2), all.length - limit),
    );
    tabs = all.slice(start, start + limit);
  }
  return { tabs, hidden: all.filter((tab) => !tabs.includes(tab)) };
}
