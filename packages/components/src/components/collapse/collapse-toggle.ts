import type { WarCollapseToggleDetail, Persist } from './collapse-types.js';
import { copy } from './collapse-constants.js';
import type { CollapseHost } from './collapse-host.js';
import type { WarCollapse } from './war-collapse.js';

/** Computes triggerButton for WarCollapse. */
export function triggerButton(host: CollapseHost): HTMLButtonElement | null {
  return host.shadowRoot?.querySelector('button') ?? null;
}

/** Executes toggle for WarCollapse. */
export function toggle(host: CollapseHost, open = host.open !== true): Promise<boolean> {
  return host.request(open, 'method');
}

/** Executes show for WarCollapse. */
export function show(host: CollapseHost): Promise<boolean> {
  return host.request(true, 'method');
}

/** Executes hide for WarCollapse. */
export function hide(host: CollapseHost): Promise<boolean> {
  return host.request(false, 'method');
}

/** Executes reset for WarCollapse. */
export function reset(host: CollapseHost): Promise<boolean> {
  return host.request(host.defaultOpen === true, 'reset');
}

/** Executes syncItem for WarCollapse. */
export function syncItem(host: CollapseHost): void {
  const { position, size } = host.getItemState();
  if (position !== null && size !== null) {
    if (!host.hasAttribute('role') || host.positioned) {
      host.setAttribute('role', 'listitem');
      host.positioned = true;
    }
    host.setAttribute('aria-posinset', String(position));
    host.setAttribute('aria-setsize', String(size));
  } else if (host.positioned) {
    host.removeAttribute('role');
    host.removeAttribute('aria-posinset');
    host.removeAttribute('aria-setsize');
    host.positioned = false;
  }
}

/** Handles onHash callback for WarCollapse. */
export function onHash(host: CollapseHost): void {
  if (!host.isConnected || (host.openOnHash !== true && !host.hashSync))
    return;
  const hash = host.ownerDocument.defaultView?.location.hash.slice(1);
  if (!hash) return;
  let id: string;
  try {
    id = decodeURIComponent(hash);
  } catch {
    return;
  }
  const target = host.ownerDocument.getElementById(id);
  if (id === host.id || (target && host.contains(target)))
    void host.request(true, 'hash');
}

/** Computes storageKey for WarCollapse. */
export function storageKey(host: CollapseHost): string {
  const key = copy(host.persistKey);
  return key ? `war-collapse:${key}` : '';
}

/** Executes loadOpen for WarCollapse. */
export function loadOpen(host: CollapseHost): boolean | undefined {
  if (!host.storageKey || host.controlled) return undefined;
  try {
    const stored = host.ownerDocument.defaultView?.localStorage.getItem(
      host.storageKey,
    );
    return stored === 'true' ? true : stored === 'false' ? false : undefined;
  } catch {
    return undefined;
  }
}

/** Executes saveOpen for WarCollapse. */
export function saveOpen(host: CollapseHost): void {
  if (!host.storageKey || host.controlled) return;
  host.feature<Persist>('persist')?.save(
    host.ownerDocument.defaultView,
    host.storageKey,
    host.open === true,
  );
}

/** Executes syncHash for WarCollapse. */
export function syncHash(host: CollapseHost, detail: WarCollapseToggleDetail): void {
  const view = host.ownerDocument.defaultView;
  if (
    !view ||
    !host.hashSync ||
    !host.id ||
    !detail.open ||
    detail.source === 'hash'
  )
    return;
  const url = new URL(view.location.href);
  url.hash = encodeURIComponent(host.id);
  if (url.href !== view.location.href) {
    if (host.hashSync === 'replace')
      view.history.replaceState(view.history.state, '', url);
    else view.history.pushState(view.history.state, '', url);
  }
}
