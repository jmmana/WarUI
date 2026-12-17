import type { WarListBoxSource } from './list-box-types.js';
import type { ListBoxHost } from './list-box-host.js';
import type { WarListBox } from './war-list-box.js';

/** Computes activeIndex for WarListBox. */
export function activeIndex(host: ListBoxHost): number {
  return host.navigable.findIndex((e) => e.value === host.activeValue);
}

/** Updates activeIndex on WarListBox. */
export function setActiveIndex(host: ListBoxHost, index: number): void {
  const entry = host.navigable[index];
  if (entry) host.setActive(entry.value);
}

/** Executes setActive for WarListBox. */
export function setActive(host: ListBoxHost, value: string, scroll = true): void {
  host.activeValue = value;
  host.dismissedTooltip = false;
  host.tooltipFor = value;
  host.requestUpdate();
  if (scroll) void host.updateComplete.then(() => host.scrollTo_(value));
}

/** Executes scrollTo_ for WarListBox. */
export function scrollTo_(host: ListBoxHost, value: string): void {
  const list = host.renderRoot.querySelector<HTMLElement>('.list');
  if (!list) return;
  if (host.virtual) {
    const index = host.shown.findIndex((e) => e.value === value);
    const top = index * host.itemHeight;
    if (top < list.scrollTop) list.scrollTop = top;
    else if (top + host.itemHeight > list.scrollTop + list.clientHeight)
      list.scrollTop = top + host.itemHeight - list.clientHeight;
    host.scrollTopValue = list.scrollTop;
    host.requestUpdate();
    return;
  }
  const node = list.querySelector<HTMLElement>(
    `[data-value="${CSS.escape(value)}"]`,
  );
  node?.scrollIntoView?.({ block: 'nearest' });
}

/** Executes scrollToValue for WarListBox. */
export function scrollToValue(host: ListBoxHost, value: string): void {
  host.setActive(value);
}

/** Executes focus for WarListBox. */
export function focus(host: ListBoxHost, options?: FocusOptions): void {
  host.renderRoot.querySelector<HTMLElement>('.list')?.focus(options);
}

/** Executes activate for WarListBox. */
export function activate(host: ListBoxHost, value: string, source: WarListBoxSource): void {
  const entry = host.entry(value);
  if (!host.enabled(entry) || host.disabled) return;
  host.send('activate', { value, item: entry!.item, source });
  if (host.preset === 'commands') host.send('run', { value });
  if (host.preset === 'files') host.send('open', { value });
  if (host.preset === 'activity') host.markRead(value);
  if (entry!.childValues.length) host.expand(value);
}

/** Executes expand for WarListBox. */
export function expand(host: ListBoxHost, value: string, open?: boolean): void {
  const keys = new Set(host.expandedKeys ?? []);
  if (open ?? !keys.has(value)) keys.add(value);
  else keys.delete(value);
  host.expandedKeys = [...keys];
}

/** Executes toggleGroup for WarListBox. */
export function toggleGroup(host: ListBoxHost, name: string): void {
  if (host.collapsed.has(name)) host.collapsed.delete(name);
  else host.collapsed.add(name);
  host.requestUpdate();
}

/** Executes onFocus for WarListBox. */
export function onFocus(host: ListBoxHost): void {
  host.loadLazy();
  if (!host.entry(host.activeValue)) {
    const first =
      host.navigable.find((e) => host.value.includes(e.value)) ??
      host.navigable[0];
    if (first) host.setActive(first.value);
  } else host.setActive(host.activeValue!);
}

/** Executes onScroll for WarListBox. */
export function onScroll(host: ListBoxHost, event: Event): void {
  const list = event.target as HTMLElement;
  host.scrollTopValue = list.scrollTop;
  host.send('list-scroll', { top: list.scrollTop });
  if (host.virtual) host.requestUpdate();
  if (
    host.loadMore &&
    list.scrollTop + list.clientHeight >= list.scrollHeight - 4 &&
    (host.totalCount === null || host.items.length < host.totalCount)
  )
    void host.more();
}
