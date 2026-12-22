import type * as options from './features/options.js';
import type { WarCollapseToggleDetail, Persist } from './collapse-types.js';
import { copy } from './collapse-constants.js';
import { handleFeatureCall } from '../../base/handle-feature-call.js';
import type { CollapseHost } from './collapse-host.js';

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

/** Follows the page hash, when the panel asked to. */
export function handleHash(host: CollapseHost): void {
  if (host.openOnHash === true || host.hashSync)
    handleFeatureCall<typeof options>(host, 'options', (feature) => feature.handleHash(host));
}

/** Writes the hash of an opened panel that keeps the URL in step. */
export function syncHash(host: CollapseHost, detail: WarCollapseToggleDetail): void {
  if (host.hashSync && host.id && detail.open && detail.source !== 'hash')
    handleFeatureCall<typeof options>(host, 'options', (feature) => feature.syncHash(host));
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

/** Former name, kept public at this path. */
export { handleHash as onHash };
