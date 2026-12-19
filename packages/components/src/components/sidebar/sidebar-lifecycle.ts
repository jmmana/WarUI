import type { PropertyValues } from 'lit';
import { pathTo } from './sidebar-model.js';
import type { SidebarHost } from './sidebar-host.js';
import type { WarSidebar } from './war-sidebar.js';

/** Executes willUpdate for WarSidebar. */
export function willUpdate(host: SidebarHost, changed: PropertyValues): void {
  host.renders += 1;
  if (changed.has('persistKey') || changed.has('workspace')) host.load();
  if (
    (changed.has('breakpoint') || changed.has('resizeMode')) &&
    host.isConnected
  )
    host.watchBreakpoint();
  if (changed.has('autoCollapse') && host.isConnected)
    host.watchAutoCollapse();
  const before = host.tree;
  host.tree = host.personal(host.source());
  if (changed.has('items') && changed.get('items')) {
    host.changes = host.diff(before, host.tree);
    if (host.changes) host.say(host.changes);
  }
  if (changed.has('error') && host.error) host.say(host.error);
  if (changed.has('active') || changed.has('currentPath')) {
    const parents = pathTo(host.tree, (item) => host.isCurrent(item))
      .slice(0, -1)
      .map((item) => item.id)
      .filter((id) => !host.expanded.includes(id));
    if (parents.length && !host.controlled)
      host.expanded = [...host.expanded, ...parents];
  }
}

/** Executes updated for WarSidebar. */
export function updated(host: SidebarHost, changed: PropertyValues): void {
  host.toggleAttribute('data-peek', host.ui.peek);
  const state = [
    host.rail ? 'collapsed' : 'expanded',
    host.open ? 'open' : '',
    host.loading ? 'loading' : '',
    host.error ? 'error' : '',
    host.tree.length ? '' : 'empty',
  ]
    .filter(Boolean)
    .join(' ');
  // Writing an unchanged attribute still notifies the observer, so compare first.
  if (host.dataset['state'] !== state) host.dataset['state'] = state;
  for (const text of host.renderRoot.querySelectorAll<HTMLElement>('.text'))
    text
      .closest('.item')
      ?.toggleAttribute(
        'data-truncated',
        text.scrollWidth > text.clientWidth,
      );
  if (changed.has('active') || changed.has('currentPath'))
    host.renderRoot.querySelector('[aria-current="page"]')?.scrollIntoView?.({
      block: 'nearest',
      behavior: host.motion === 'full' ? 'smooth' : 'auto',
    });
  host.indicate();
  const modal = host.floating && host.open;
  if (modal === host.modal) return;
  host.modal = modal;
  if (modal) {
    host.restore.capture();
    host.ownerDocument.addEventListener('keydown', host.onEscape);
    host.focus();
    host.trap.activate();
  } else {
    host.ownerDocument.removeEventListener('keydown', host.onEscape);
    host.trap.deactivate();
    host.restore.restore();
  }
}
