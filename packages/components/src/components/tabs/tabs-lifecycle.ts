import { createTheme } from '@warlockcode/warui-themes';
import type { WarTabsState } from './types.js';
import type * as Persistence from './features/persistence.js';
import type { TabsHost } from './tabs-host.js';

/** Computes lastRenderMs for WarTabs. */
export function lastRenderMs(host: TabsHost): number {
  return host.renderMs;
}

/** Executes firstUpdated for WarTabs. */
export function firstUpdated(host: TabsHost): void {
  const persistence = host.feature<typeof Persistence>('persistence');
  if (persistence) persistence.restoreInitial(host);
  else if (!host.value && host.defaultValue) host.value = host.defaultValue;
}

/** Executes report for WarTabs. */
export function report(host: TabsHost, source: string, error: unknown): void {
  const message = error instanceof Error ? error.message : String(error);
  const key = `${source}:${message}`;
  if (host.problems.includes(key)) return;
  host.problems.push(key);
  queueMicrotask(() => host.fire('error', { source, message }));
}

/** Executes retry for WarTabs. */
export function retry(host: TabsHost, value?: string): void {
  host.problems.length = 0;
  if (value !== undefined) host.fire('retry', { value });
  host.requestUpdate();
}

/** Executes fire for WarTabs. */
export function fire(host: TabsHost, name: string, detail: unknown, options: { cancelable?: boolean } = {},): boolean {
  host.eventLog.push({ name: `war-${name}`, detail });
  if (host.eventLog.length > 50) host.eventLog.shift();
  return host.emit(name, detail, options);
}

/** Executes pause for WarTabs. */
export function pause(host: TabsHost): void {
  host.paused = true;
}

/** Executes resume for WarTabs. */
export function resume(host: TabsHost): void {
  host.paused = false;
  host.requestUpdate();
}

/** Executes shouldUpdate for WarTabs. */
export function shouldUpdate(host: TabsHost): boolean {
  return !host.paused;
}

/** Executes destroy for WarTabs. */
export function destroy(host: TabsHost): void {
  host.remove();
  host.cloned.clear();
  host.shared.clear();
  host.closed.length = 0;
  host.eventLog.length = 0;
}

/** Executes getState for WarTabs. */
export function getState(host: TabsHost): WarTabsState {
  return {
    value: host.current(),
    tabs: host.tabs().map((tab) => ({
      value: tab.value,
      label: tab.label,
      disabled: !!tab.disabled,
      hidden: !!tab.hidden,
    })),
    layout: host.layout,
    closed: [...host.recentlyClosed],
    history: [...host.past],
  };
}

/** Executes getStats for WarTabs. */
export function getStats(host: TabsHost): Record<string, number> {
  return Object.fromEntries(host.stats);
}

/** Executes getEventLog for WarTabs. */
export function getEventLog(host: TabsHost): readonly { name: string; detail: unknown }[] {
  return [...host.eventLog];
}

/** Executes diagnostics for WarTabs. */
export function diagnostics(host: TabsHost): { renderMs: number; tabs: number; warnings: string[] } {
  return {
    renderMs: host.lastRenderMs,
    tabs: host.tabs().length,
    warnings: [...host.problems],
  };
}

/** Executes fromModel for WarTabs. */
export function fromModel(host: TabsHost): unknown {
  return host.adapter?.fromModel?.(host.raw());
}

/** Executes printView for WarTabs. */
export async function printView(host: TabsHost, scope: 'all' | 'active' = 'all'): Promise<HTMLElement> {
  const tabs = host.tabs().filter(
    (tab) => !tab.hidden && (scope === 'all' || tab.value === host.current()),
  );
  try {
    const { buildPrintView } = await import('./tabs-print.js');
    return buildPrintView(
      host.ownerDocument,
      tabs.map((tab) => {
        host.materialise(tab.value);
        const panel = host.panel(tab.value);
        return { label: tab.label, nodes: panel ? [panel] : [] };
      }),
    );
  } catch (error) {
    host.report('print', error);
    const fallback = host.ownerDocument.createElement('div');
    fallback.textContent = host.describe();
    return fallback;
  }
}

/** Executes print for WarTabs. */
export async function print(host: TabsHost, scope: 'all' | 'active' = 'all'): Promise<void> {
  const view = await host.printView(scope);
  host.ownerDocument.body.append(view);
  host.ownerDocument.defaultView?.print();
  view.remove();
}

/** Executes willUpdate for WarTabs. */
export function willUpdate(host: TabsHost): void {
  host.started = performance.now();
}

/** Executes updated for WarTabs. */
export function updated(host: TabsHost, changed: Map<string, unknown>): void {
  host.reflect(changed);
  const value = host.current();
  host.toggleAttribute('data-empty', !value);
  if (value) host.show(value);
  for (const [key, panel] of host.detachedPanels())
    host.detachedNodes.set(key, panel);
  host.applyShared();
  host.renderMs = performance.now() - host.started;
  if (host.renderBudget && host.lastRenderMs > host.renderBudget)
    host.fire('budget', { ms: host.lastRenderMs });
}

/** Executes reflect for WarTabs. */
export function reflect(host: TabsHost, changed: Map<string, unknown>): void {
  if (host.theme === 'light' || host.theme === 'dark')
    host.setAttribute('data-war-theme', host.theme);
  else host.removeAttribute('data-war-theme');
  host.setAttribute('data-axis', host.vertical ? 'vertical' : 'horizontal');
  host.setAttribute('data-layout', host.layout);
  const token = (name: string, value: string) => {
    if (value) host.style.setProperty(name, value);
    else if (host.style.getPropertyValue(name))
      host.style.removeProperty(name);
  };
  token('--war-tabs-min-width', host.minTabWidth);
  // A collapsed list shrinks to its icons, whatever width it had expanded.
  token('--war-tabs-list-width', host.collapsed ? '' : host.listWidth);
  token(
    '--war-tabs-writing-mode',
    host.writingMode === 'horizontal-tb' ? '' : host.writingMode,
  );
  token(
    '--war-tabs-font-scale',
    host.fontScale === 1 ? '' : String(host.fontScale),
  );
  token(
    '--war-tabs-duration',
    host.duration === 200 ? '' : `${host.duration}ms`,
  );
  if (changed.has('brand') && host.brand) {
    try {
      for (const [name, value] of Object.entries(
        createTheme(host.brand).tokens,
      ))
        host.style.setProperty(name, value);
    } catch (error) {
      host.report('brand', error);
    }
  }
  if (changed.has('groups') || changed.has('palette')) host.requestUpdate();
  const bar = host.renderRoot.querySelector<HTMLElement>('.bar');
  if (bar && host.sticky) bar.style.setProperty('top', `${host.offsetTop}px`);
}

/** Executes paint for WarTabs. */
export function paint(host: TabsHost, colors: string[]): void {
  for (const node of host.renderRoot.querySelectorAll<HTMLElement>(
    '[data-color]',
  )) {
    const color = colors[(Number(node.dataset.color) - 1) % colors.length];
    if (color) node.style.setProperty('--war-tabs-group-color', color);
  }
  for (const node of host.renderRoot.querySelectorAll<HTMLElement>(
    '[data-item]',
  )) {
    const width = host.find(node.dataset.item!)?.width;
    if (width) node.style.setProperty('width', width);
  }
  for (const node of host.renderRoot.querySelectorAll<HTMLElement>(
    '[data-panel]',
  ))
    if (host.panelHeight) node.style.setProperty('height', host.panelHeight);
    else node.style.removeProperty('height');
}
