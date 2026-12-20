import { virtualScrollerGroupId } from './virtual-scroller-groups.js';
import type { VirtualScrollerHost } from './virtual-scroller-host.js';
import { handleKeyOf } from './virtual-scroller-physical-offsets.js';
import { setFocus } from './virtual-scroller-focus-state.js';
import { handleSelect_ } from './virtual-scroller-selection.js';

/** Executes onFound for WarVirtualScroller. */
export function handleFound(host: VirtualScrollerHost, index: number): void {
  host.activeIndex = index;
  host.send('fallbackchange', { strategy: 'hidden-until-found', index });
  void host.scrollToIndex(index, 'center').then(() =>
    host.focusItem(handleKeyOf(host, index)),
  );
}

/** Handles onViewportClick callback for WarVirtualScroller. */
export function handleViewportClick(host: VirtualScrollerHost, event: MouseEvent): void {
  if (
    host.swipeOpen !== undefined &&
    !(event.target as HTMLElement).closest('.swipeactions')
  ) {
    host.swipeOpen = undefined;
    host.requestUpdate();
  }
  if ((event.target as HTMLElement).closest('.swipeactions')) return;
  if (host.suppressClick) {
    host.suppressClick = false;
    return;
  }
  host.onClick(event);
  if (host.selectionMode !== 'none') handleItemClick(host, event);
}

/** Handles onClick callback for WarVirtualScroller. */
export function handleClick(host: VirtualScrollerHost, event: MouseEvent): void {
  const node = (event.target as HTMLElement).closest<HTMLElement>(
    '.item[data-kind="header"]',
  );
  if (!node || !host.collapsible) return;
  const row = host.rows?.[Number(node.dataset.index)];
  if (row) host.toggleGroup(virtualScrollerGroupId(row.path));
}

/** Executes contextPayload for WarVirtualScroller. */
export function handleContextPayload(host: VirtualScrollerHost, index: number, trigger: string, x: number, y: number, rect?: DOMRect,) {
  return {
    key: handleKeyOf(host, index),
    index,
    trigger,
    x,
    y,
    rect: rect ?? { x, y, width: 0, height: 0 },
    selection: host.getSelection(),
  };
}

/** Executes openMenu for WarVirtualScroller. */
export function openMenu(host: VirtualScrollerHost, index: number, trigger: string, x: number, y: number, native?: Event, rect?: DOMRect,): void {
  const key = handleKeyOf(host, index);
  if (host.contextMenuPolicy === 'select-target' && !host.isSelected(key))
    host.select(key);
  else if (host.contextMenuPolicy === 'add' && !host.isSelected(key))
    host.toggleSelection(key);
  const ok = host.send(
    'contextmenu',
    host.contextPayload(index, trigger, x, y, rect),
    true,
  );
  if (!ok) native?.preventDefault();
}

/** Handles onContext callback for WarVirtualScroller. */
export function handleContext(host: VirtualScrollerHost, event: MouseEvent): void {
  const node = (event.target as HTMLElement).closest<HTMLElement>('.item');
  if (!node) return;
  host.openMenu(
    Number(node.dataset.index),
    'mouse',
    event.clientX,
    event.clientY,
    event,
  );
}

/** Executes onItemClick for WarVirtualScroller. */
export function handleItemClick(host: VirtualScrollerHost, event: MouseEvent): boolean {
  const node = (event.target as HTMLElement).closest<HTMLElement>('.item');
  if (!node) return false;
  const index = Number(node.dataset.index);
  if ((event.target as HTMLElement).closest('.check')) {
    setFocus(host, index);
    host.toggleSelection(handleKeyOf(host, index));
    return true;
  }
  if (host.rows?.[index]?.kind === 'header') return false;
  handleSelect_(host, event, index);
  return true;
}
