import type { TabsHost } from './tabs-host.js';
import type { WarTabs } from './war-tabs.js';

/** Executes materialise for WarTabs. */
export function materialise(host: TabsHost, value: string): void {
  const panel = host.panel(value);
  const template = panel?.querySelector(':scope > template');
  if (!panel || !(template instanceof HTMLTemplateElement)) return;
  const content = template.content.cloneNode(true) as DocumentFragment;
  host.cloned.set(value, { template, nodes: [...content.childNodes] });
  panel.append(content);
  template.remove();
  host.restoreFields(value);
}

/** Executes unload for WarTabs. */
export function unload(host: TabsHost, value: string): void {
  const entry = host.cloned.get(value);
  const panel = host.panel(value);
  if (!entry || !panel || value === host.current()) return;
  for (const node of entry.nodes) node.remove();
  panel.append(entry.template);
  host.cloned.delete(value);
  host.seen.delete(value);
  host.requestUpdate();
}

/** Executes retire for WarTabs. */
export function retire(host: TabsHost, value: string): void {
  const tab = host.find(value);
  if (!tab) return;
  const keep = tab.keepAlive ?? host.keepAlive;
  if (keep && !host.unloadAfter) return;
  host.unloadTimers.set(
    value,
    setTimeout(() => host.unload(value), keep ? host.unloadAfter : 0),
  );
}

/** Executes prepare for WarTabs. */
export function prepare(host: TabsHost, value: string): void {
  if (host.seen.has(value) || host.preload === 'none') return;
  const ahead = [...host.cloned.keys()].filter(
    (key) => key !== host.current(),
  ).length;
  if (ahead >= host.preloadLimit) return;
  host.materialise(value);
  host.fire('preload', { value });
}

/** Executes onPanelState for WarTabs. */
export function onPanelState(host: TabsHost, event: Event): void {
  if (event.target === host) return;
  const { key, value } = (
    event as CustomEvent<{
      key: string;
      value: unknown;
    }>
  ).detail;
  event.stopPropagation();
  host.shared.set(key, value);
  host.applyShared();
  host.fire('link', { key, value });
}

/** Executes applyShared for WarTabs. */
export function applyShared(host: TabsHost): void {
  for (const tab of host.tabs())
    for (const key of tab.link ?? []) {
      if (!host.shared.has(key)) continue;
      host.panel(tab.value)?.setAttribute(
        `data-link-${key}`,
        String(host.shared.get(key)),
      );
    }
}

/** Executes show for WarTabs. */
export function show(host: TabsHost, value: string): void {
  const first = !host.seen.has(value);
  const previous = host.lastValue;
  host.seen.add(value);
  clearTimeout(host.unloadTimers.get(value));
  for (const panel of host.panels()) {
    const key = panel.slot;
    if (host.lazy && !host.seen.has(key)) continue;
    if (!host.keepAlive && key !== value) continue;
    host.materialise(key);
  }
  if (previous !== value) {
    host.lastValue = value;
    host.switched(previous, value);
  }
  if (first) {
    host.fire('panel-render', { value });
    host.reveal();
    if (host.preload === 'idle') host.preloadNext(value);
  }
}

/** Executes preloadNext for WarTabs. */
export function preloadNext(host: TabsHost, value: string): void {
  const tabs = host.enabled();
  const next = tabs[tabs.findIndex((tab) => tab.value === value) + 1];
  if (!next) return;
  const view = host.ownerDocument.defaultView;
  const run = () => host.prepare(next.value);
  if (view?.requestIdleCallback) view.requestIdleCallback(run);
  else setTimeout(run, 0);
}
