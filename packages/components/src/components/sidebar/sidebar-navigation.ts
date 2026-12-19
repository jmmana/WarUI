import { flatten, pathTo, sanitizeItems, type WarSidebarItem } from './sidebar-model.js';
import { safeUrl } from './sidebar-url.js';
import type { WarSidebarNavigateDetail } from './sidebar-types.js';
import { ROW_HEIGHT } from './sidebar-constants.js';
import type { SidebarHost } from './sidebar-host.js';
import type { WarSidebar } from './war-sidebar.js';

/** Computes activePath for WarSidebar. */
export function activePath(host: SidebarHost): WarSidebarItem[] {
  return pathTo(sanitizeItems(host.items ?? host.slotted()), (item) =>
    host.isCurrent(item),
  );
}

/** Executes close for WarSidebar. */
export function close(host: SidebarHost): void {
  if (!host.open) return;
  host.open = false;
  host.notify();
}

/** Executes toggle for WarSidebar. */
export function toggle(host: SidebarHost): void {
  if (host.floating) host.open = !host.open;
  else if (host.closed) host.closed = false;
  else {
    host.collapsed = !host.collapsed;
    host.save({ collapsed: host.collapsed });
    host.say(
      host.text(host.collapsed ? 'sidebarCollapsed' : 'sidebarExpanded'),
    );
  }
  host.notify();
}

/** Executes setExpanded for WarSidebar. */
export function setExpanded(host: SidebarHost, id: string, expanded: boolean, programmatic: boolean,): void {
  const item = flatten(host.tree).find((entry) => entry.id === id);
  if (!item) return;
  if (!host.controlled || programmatic) {
    let next = host.expanded.filter((entry) => entry !== id);
    if (expanded) {
      if (host.accordion) {
        const keep = new Set(
          pathTo(host.tree, (entry) => entry.id === id).map(
            (entry) => entry.id,
          ),
        );
        next = next.filter((entry) => keep.has(entry));
      }
      next.push(id);
    }
    host.expanded = next;
    host.save({ expanded: next });
  }
  host.change('expand', id, { expanded, programmatic });
  if (expanded && item.lazy && !item.children) void host.loadInto(item);
}

/** Executes expandItem for WarSidebar. */
export function expandItem(host: SidebarHost, id: string, expanded = true): void {
  host.setExpanded(id, expanded, true);
}

/** Executes setActive for WarSidebar. */
export function setActive(host: SidebarHost, id: string): void {
  host.active = id;
  host.change('active-change', id, { programmatic: true });
}

/** Executes focus for WarSidebar. */
export function focus(host: SidebarHost, options?: FocusOptions & { id?: string }): void {
  const links = host.links();
  (
    (options?.id
      ? links.find((link) => link.dataset['id'] === options.id)
      : links.find((link) => link.hasAttribute('aria-current'))) ?? links[0]
  )?.focus(options);
}

/** Executes indicate for WarSidebar. */
export function indicate(host: SidebarHost): void {
  const list = host.renderRoot.querySelector<HTMLElement>('.list');
  if (!list || !host.scrollIndicators) return;
  list.toggleAttribute('data-more-start', list.scrollTop > 0);
  list.toggleAttribute(
    'data-more-end',
    list.scrollTop + list.clientHeight < list.scrollHeight - 1,
  );
}

/** Executes onScroll for WarSidebar. */
export function onScroll(host: SidebarHost, event: Event): void {
  host.indicate();
  if (host.virtual)
    host.put(
      'first',
      Math.max(
        0,
        Math.floor((event.target as HTMLElement).scrollTop / ROW_HEIGHT) - 5,
      ),
    );
}

/** Executes proceed for WarSidebar. */
export function proceed(host: SidebarHost, item: WarSidebarItem): void {
  host.save({
    usage: {
      ...host.saved.usage,
      [item.id]: (host.saved.usage?.[item.id] ?? 0) + 1,
    },
    recent: [
      item.id,
      ...(host.saved.recent ?? []).filter((id) => id !== item.id),
    ].slice(0, 20),
  });
  if (!host.controlled && !host.currentPath && host.active !== item.id) {
    host.active = item.id;
    host.change('active-change', item.id);
  }
  if (host.floating) host.close();
}

/** Executes emitNavigate for WarSidebar. */
export function emitNavigate(host: SidebarHost, item: WarSidebarItem): boolean {
  return host.emit<WarSidebarNavigateDetail>(
    'navigate',
    { id: item.id, href: item.href, item },
    { cancelable: true },
  );
}

/** Executes activate for WarSidebar. */
export function activate(host: SidebarHost, event: MouseEvent, item: WarSidebarItem): void {
  if (item.disabled) {
    event.preventDefault();
    return;
  }
  // Leave modified clicks to the browser (new tab, download).
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
    return;
  if (!item.href && (item.children || item.lazy)) {
    host.openParent(item);
    return;
  }
  let allowed: boolean | Promise<boolean> = true;
  try {
    if (host.beforeNavigate) allowed = host.beforeNavigate(item);
    else if (host.dirty)
      allowed =
        host.ownerDocument.defaultView?.confirm(
          host.text('sidebarUnsaved'),
        ) ?? true;
  } catch (error) {
    host.fail('before-navigate', error);
    allowed = false;
  }
  if (typeof allowed !== 'boolean') {
    event.preventDefault();
    void allowed.then(
      (yes) => {
        if (!yes || !host.emitNavigate(item)) return;
        host.proceed(item);
        const href = safeUrl(item.href);
        if (href) host.ownerDocument.defaultView?.location.assign(href);
      },
      (error: unknown) => host.fail('before-navigate', error),
    );
    return;
  }
  if (!allowed) {
    event.preventDefault();
    return;
  }
  if (!host.emitNavigate(item)) event.preventDefault();
  host.proceed(item);
}

/** Executes openParent for WarSidebar. */
export function openParent(host: SidebarHost, item: WarSidebarItem): void {
  if (host.rail) {
    host.toggle();
    host.setExpanded(item.id, true, false);
  } else host.setExpanded(item.id, !host.expanded.includes(item.id), false);
}
