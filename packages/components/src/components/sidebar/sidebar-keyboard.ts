import { flatten, pathTo, type WarSidebarItem } from './sidebar-model.js';
import type { SidebarHost } from './sidebar-host.js';

/** Handles onEscape callback for WarSidebar. */
export function onEscape(host: SidebarHost, event: KeyboardEvent): void {
  if (event.key !== 'Escape' || event.defaultPrevented) return;
  event.preventDefault();
  host.close();
}

/** Handles onShortcut callback for WarSidebar. */
export function handleShortcut(host: SidebarHost, event: KeyboardEvent): void {
  if (!host.shortcut || event.defaultPrevented) return;
  const target = event.composedPath()[0] as HTMLElement | undefined;
  if (target?.isContentEditable || target?.matches?.('input, textarea, select'))
    return;
  const parts = host.shortcut.toLowerCase().split('+');
  const wants = (name: string) => parts.includes(name);
  if (
    event.key.toLowerCase() !== parts.at(-1) ||
    (wants('mod') && !(event.metaKey || event.ctrlKey)) ||
    (wants('alt') && !event.altKey) ||
    (wants('shift') && !event.shiftKey)
  )
    return;
  event.preventDefault();
  host.toggle();
}

/** Executes move for WarSidebar. */
export function move(host: SidebarHost, id: string, step: number): void {
  const trail = pathTo(host.tree, (item) => item.id === id);
  const self = trail.at(-1);
  if (!self) return;
  const siblings = (trail.at(-2)?.children ?? host.tree).filter(
    (item) => (item.group ?? '') === (self.group ?? ''),
  );
  const at = siblings.findIndex((item) => item.id === id);
  const to = at + step;
  const other = siblings[to];
  if (!other) return;
  const order = flatten(host.tree).map((item) => item.id);
  const from = order.indexOf(id);
  order.splice(from, 1);
  order.splice(order.indexOf(other.id) + (step > 0 ? 1 : 0), 0, id);
  host.edit({ order }, id, 'reorder');
  host.say(
    host.text('sidebarMoved', { label: host.name(self), position: to + 1 }),
  );
}

/** Executes drop for WarSidebar. */
export function drop(host: SidebarHost, target: string): void {
  const id = host.dragged;
  host.dragged = '';
  if (!id || id === target) return;
  const order = flatten(host.tree).map((item) => item.id);
  const from = order.indexOf(id);
  const to = order.indexOf(target);
  if (from < 0 || to < 0) return;
  order.splice(from, 1);
  order.splice(to, 0, id);
  host.edit({ order }, id, 'reorder');
}

/** Closes the open menu or notifications on Escape, otherwise hides the key tips. */
function handleEscape(host: SidebarHost, event: KeyboardEvent): void {
  if (host.ui.menuFor || host.ui.showNotifications) {
    event.preventDefault();
    const id = host.ui.menuFor;
    host.put('menuFor', '');
    host.put('showNotifications', false);
    host.focus({ id });
    return;
  }
  host.put('tipsOff', true);
}

/** Expands, collapses or moves focus along the tree on horizontal arrows; returns whether it handled the key. */
function handleTreeArrow(
  host: SidebarHost,
  event: KeyboardEvent,
  item: WarSidebarItem,
  links: HTMLElement[],
  at: number,
): boolean {
  const rtl = host.localize.direction === 'rtl';
  const forward = rtl ? 'ArrowLeft' : 'ArrowRight';
  const back = rtl ? 'ArrowRight' : 'ArrowLeft';
  if (event.key !== forward && event.key !== back) return false;
  const id = item.id;
  const parent = item.children || item.lazy;
  const isOpen = host.expanded.includes(id);
  event.preventDefault();
  if (event.key === forward) {
    if (parent && !isOpen) host.setExpanded(id, true, false);
    else if (parent) links[at + 1]?.focus();
  } else if (parent && isOpen) host.setExpanded(id, false, false);
  else {
    const above = pathTo(host.tree, (entry) => entry.id === id).at(-2);
    if (above) host.focus({ id: above.id });
  }
  return true;
}

/** Finds the next link whose text starts with the typed characters. */
function getTypeaheadMatch(
  host: SidebarHost,
  key: string,
  links: HTMLElement[],
  at: number,
): HTMLElement | undefined {
  const now = host.clock?.() ?? Date.now();
  host.typed = now - host.typedAt > 600 ? '' : host.typed;
  host.typed += key.toLocaleLowerCase(host.localize.locale);
  host.typedAt = now;
  const ordered = [...links.slice(at + 1), ...links.slice(0, at + 1)];
  const match = ordered.find((link) =>
    link
      .querySelector('.text')
      ?.textContent?.toLocaleLowerCase(host.localize.locale)
      .startsWith(host.typed),
  );
  return match;
}

/** Executes handleKey for WarSidebar. */
export function handleKey(host: SidebarHost, event: KeyboardEvent): void {
  if (event.key === 'Escape') return handleEscape(host, event);
  const links = host.links();
  const target = event.composedPath()[0] as HTMLElement;
  const at = links.indexOf(target);
  if (at < 0) return;
  host.put('tipsOff', false);
  const id = target.dataset['id'] ?? '';
  const item = flatten(host.tree).find((entry) => entry.id === id);
  if (event.altKey && host.sortable && /^Arrow(Up|Down)$/.test(event.key)) {
    event.preventDefault();
    host.move(id, event.key === 'ArrowUp' ? -1 : 1);
    void host.updateComplete.then(() => host.focus({ id }));
    return;
  }
  if (
    item &&
    (event.key === 'ContextMenu' || (event.shiftKey && event.key === 'F10'))
  ) {
    event.preventDefault();
    host.put('menuFor', id);
    return;
  }
  if (item && handleTreeArrow(host, event, item, links, at)) return;
  const next: Record<string, number> = {
    ArrowDown: (at + 1) % links.length,
    ArrowUp: (at - 1 + links.length) % links.length,
    Home: 0,
    End: links.length - 1,
  };
  let index = next[event.key];
  if (
    index === undefined &&
    event.key.length === 1 &&
    event.key !== ' ' &&
    !event.metaKey &&
    !event.ctrlKey &&
    !event.altKey
  ) {
    const match = getTypeaheadMatch(host, event.key, links, at);
    if (match) index = links.indexOf(match);
  }
  if (index === undefined) return;
  event.preventDefault();
  links[index]?.focus();
}

/** Executes hover for WarSidebar. */
export function hover(host: SidebarHost, inside: boolean): void {
  clearTimeout(host.hoverTimer);
  if (!(host.hoverExpand || host.pinnable) || host.floating) return;
  if (inside) host.put('peek', host.collapsed || !host.pinned);
  else
    host.hoverTimer = setTimeout(() => {
      host.put('peek', false);
    }, host.hoverDelay);
}
export { handleShortcut as onShortcut };
