import type { WarTabsItem } from './types.js';
import { fields } from './tabs-constants.js';
import type { TabsHost } from './tabs-host.js';
import type { WarTabs } from './war-tabs.js';

/** Executes store for WarTabs. */
export function store(host: TabsHost): Storage | undefined {
  if (!host.persistKey) return undefined;
  try {
    return host.storage ?? host.ownerDocument.defaultView?.localStorage;
  } catch {
    return undefined;
  }
}

/** Executes readJson for WarTabs. */
export function readJson<T>(host: TabsHost, key: string): T | undefined {
  try {
    const raw = host.store()?.getItem(key);
    return raw ? (JSON.parse(raw) as T) : undefined;
  } catch {
    return undefined;
  }
}

/** Executes writeJson for WarTabs. */
export function writeJson(host: TabsHost, key: string, value: unknown): void {
  try {
    host.store()?.setItem(key, JSON.stringify(value));
  } catch (error) {
    host.report('storage', error);
  }
}

/** Executes readStored for WarTabs. */
export function readStored(host: TabsHost): string | undefined {
  const stored = host.readJson<{ value: string; at: number }>(
    host.persistKey,
  );
  if (!stored) return undefined;
  const now = host.clock?.() ?? Date.now();
  if (host.persistTtl && now - stored.at > host.persistTtl) return undefined;
  return host.find(stored.value) ? stored.value : undefined;
}

/** Executes writeStored for WarTabs. */
export function writeStored(host: TabsHost, value: string): void {
  host.writeJson(host.persistKey, {
    value,
    at: host.clock?.() ?? Date.now(),
  });
}

/** Executes forget for WarTabs. */
export function forget(host: TabsHost): void {
  for (const suffix of ['', ':layout', ':fields'])
    host.store()?.removeItem(host.persistKey + suffix);
}

/** Executes saveLayout for WarTabs. */
export function saveLayout(host: TabsHost): void {
  if (host.pattern === 'workspace' || host.tabs().some((tab) => tab.pinned))
    host.writeJson(`${host.persistKey}:layout`, host.items);
}

/** Executes restoreLayout for WarTabs. */
export function restoreLayout(host: TabsHost): void {
  const layout = host.readJson<WarTabsItem[]>(`${host.persistKey}:layout`);
  if (Array.isArray(layout)) host.items = layout;
}

/** Executes readAddress for WarTabs. */
export function readAddress(host: TabsHost): void {
  const location = host.ownerDocument.defaultView?.location;
  if (!location) return;
  if (host.hashTarget && location.hash) {
    host.openTarget(location.hash.slice(1));
    return;
  }
  if (!host.syncUrl) return;
  let value: string | null | undefined;
  if (host.syncUrl === 'query')
    value = new URLSearchParams(location.search).get(host.urlParam);
  else if (host.syncUrl === 'hash')
    value = new URLSearchParams(location.hash.slice(1)).get(host.urlParam);
  else value = location.pathname.split('/').pop();
  const tab = value ? host.find(value) : undefined;
  if (tab && !tab.disabled && tab.value !== host.current())
    host.commit(host.detail(tab.value, host.current(), 'url'));
}

/** Executes writeAddress for WarTabs. */
export function writeAddress(host: TabsHost, value: string): void {
  const view = host.ownerDocument.defaultView;
  if (!host.syncUrl || !view) return;
  const url = new URL(view.location.href);
  if (host.syncUrl === 'query') url.searchParams.set(host.urlParam, value);
  else if (host.syncUrl === 'hash')
    url.hash = new URLSearchParams({ [host.urlParam]: value }).toString();
  else url.pathname = url.pathname.replace(/[^/]*$/, value);
  if (!host.fire('navigate', { value, href: url.href }, { cancelable: true }))
    return;
  try {
    view.history.pushState(view.history.state, '', url);
  } catch (error) {
    host.report('address', error);
  }
}

/** Executes openTarget for WarTabs. */
export function openTarget(host: TabsHost, id: string): boolean {
  const panel = host.panels().find(
    (child) => child.id === id || child.querySelector(`#${CSS.escape(id)}`),
  );
  const target =
    panel?.id === id
      ? panel
      : panel?.querySelector<HTMLElement>(`#${CSS.escape(id)}`);
  if (!panel || !target) return false;
  host.choose(panel.slot, 'url');
  void host.updateComplete.then(() => {
    target.tabIndex = target.tabIndex < 0 ? -1 : target.tabIndex;
    target.scrollIntoView?.({ block: 'nearest' });
    target.focus();
  });
  return true;
}
