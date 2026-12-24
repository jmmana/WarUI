/**
 * Scroll spy, scroll padding and toolbar arrow keys, loaded when one of them is
 * turned on (properties scrollSpy, syncScrollPadding, toolbarNavigation).
 */
import type { AppBarHost } from '../app-bar-host.js';

/** Executes spy for WarAppBar. */
export function updateSpy(host: AppBarHost): void {
  const top =
    (host.getScroller()?.getBoundingClientRect().top ?? 0) +
    host.scrollSpyOffset;
  let current = '';
  for (const item of host.items ?? []) {
    if (!item.href?.startsWith('#')) continue;
    const section = host.ownerDocument.querySelector(item.href);
    if (section && section.getBoundingClientRect().top <= top)
      current = item.href;
  }
  if (current && current !== host.active) {
    host.active = current;
    host.emitValue('spy-change', { id: current.slice(1) });
  }
}

/** Executes syncPadding for WarAppBar. */
export function syncPadding(host: AppBarHost): void {
  if (!host.syncScrollPadding) return;
  const root = host.ownerDocument.documentElement;
  host.previousPadding ??= root.style.scrollPaddingTop;
  root.style.scrollPaddingTop = `${host.getBoundingClientRect().height + 8}px`;
}

/** Executes restorePadding for WarAppBar. */
export function updatePadding(host: AppBarHost): void {
  if (host.previousPadding === undefined) return;
  host.ownerDocument.documentElement.style.scrollPaddingTop =
    host.previousPadding;
  host.previousPadding = undefined;
}

/** Executes toolbarItems for WarAppBar. */
export function computeToolbarItems(host: AppBarHost): HTMLElement[] {
  return [
    ...host.renderRoot.querySelectorAll<HTMLElement>(
      '[part="inner"] :is(button, a[href], input)',
    ),
  ];
}

/** Executes rove for WarAppBar. */
export function updateRove(host: AppBarHost, from?: HTMLElement): void {
  const items = host.getToolbarItems();
  const current =
    from ?? items.find((item) => item.tabIndex === 0) ?? items[0];
  for (const item of items) item.tabIndex = item === current ? 0 : -1;
}

/** Moves between the toolbar controls with arrows, Home and End. */
export function handleToolbarKey(host: AppBarHost, event: KeyboardEvent): void {
  if (!host.toolbarNavigation) return;
  const items = host.getToolbarItems();
  const index = items.indexOf(event.composedPath()[0] as HTMLElement);
  if (index < 0 || (event.composedPath()[0] as Element).matches('input'))
    return;
  const forward = host.direction === 'rtl' ? 'ArrowLeft' : 'ArrowRight';
  const back = host.direction === 'rtl' ? 'ArrowRight' : 'ArrowLeft';
  let next = index;
  if (event.key === forward) next = (index + 1) % items.length;
  else if (event.key === back)
    next = (index - 1 + items.length) % items.length;
  else if (event.key === 'Home') next = 0;
  else if (event.key === 'End') next = items.length - 1;
  else return;
  event.preventDefault();
  host.applyRove(items[next]);
  items[next]!.focus();
}
