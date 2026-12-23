import type { Tab } from './tabs-types.js';
import type { TabsHost } from './tabs-host.js';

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
