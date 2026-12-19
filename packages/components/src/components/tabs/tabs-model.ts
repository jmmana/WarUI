import { tabKey, type WarTabsItem } from './types.js';
import type { Tab } from './tabs-types.js';
import type { TabsHost } from './tabs-host.js';
import type { WarTabs } from './war-tabs.js';

/** Executes panels for WarTabs. */
export function panels(host: TabsHost): HTMLElement[] {
  return Array.from(host.children ?? []).filter(
    (child): child is HTMLElement => !!child.slot,
  );
}

/** Executes panel for WarTabs. */
export function panel(host: TabsHost, value: string): HTMLElement | undefined {
  return host.panels().find((panel) => panel.slot === value);
}

/** Executes source for WarTabs. */
export function source(host: TabsHost): WarTabsItem[] {
  if (host.adapter && host.data !== undefined) {
    try {
      return host.adapter.toModel(host.data);
    } catch (error) {
      host.report('adapter', error);
      return host.items;
    }
  }
  if (host.items.length) return host.items;
  return host.panels()
    .filter((panel) => !['extra', 'empty', 'tooltip'].includes(panel.slot))
    .filter((panel) => !panel.slot.startsWith('header-'))
    .map((panel) => {
      const data = panel.dataset;
      return {
        value: panel.slot,
        label: data.label ?? panel.slot,
        disabled: panel.hasAttribute('data-disabled'),
        ...(data.icon ? { icon: data.icon } : {}),
        ...(data.badge ? { badge: Number(data.badge) || data.badge } : {}),
        ...(data.tooltip ? { tooltip: data.tooltip } : {}),
        ...(data.href ? { href: data.href } : {}),
      };
    });
}

/** Executes tabs for WarTabs. */
export function tabs(host: TabsHost): Tab[] {
  const seen = new Set<string>();
  const result: Tab[] = [];
  for (const item of host.source()) {
    if (!item || item.value === undefined || item.value === null) {
      host.report('items', 'A tab without a value was skipped');
      continue;
    }
    const value = tabKey(item.value, host.valueField);
    if (seen.has(value)) {
      host.report('duplicate', `Duplicate tab value ${value}`);
      continue;
    }
    seen.add(value);
    const locked =
      !!item.permission && !host.permissions.includes(item.permission);
    result.push({
      ...item,
      value,
      label: item.label || value,
      disabled: item.disabled || (locked && host.permissionMode !== 'hide'),
      hidden: item.hidden || (locked && host.permissionMode === 'hide'),
    });
  }
  if (host.sortTabs) {
    const collator = new Intl.Collator(host.resolvedLocale(), {
      numeric: true,
      sensitivity: 'base',
    });
    result.sort((a, b) => collator.compare(a.label, b.label));
  }
  return [
    ...result.filter((tab) => tab.pinned),
    ...result.filter((tab) => !tab.pinned),
  ];
}

/** Executes current for WarTabs. */
export function current(host: TabsHost): string {
  const tabs = host.tabs().filter((tab) => !tab.hidden);
  const wanted = host.value || host.defaultValue;
  const match = tabs.find((tab) => tab.value === wanted);
  return (match ?? tabs.find((tab) => !tab.disabled))?.value ?? '';
}

/** Executes find for WarTabs. */
export function find(host: TabsHost, value: string): Tab | undefined {
  return host.tabs().find((tab) => tab.value === value);
}

/** Executes enabled for WarTabs. */
export function enabled(host: TabsHost): Tab[] {
  return host.tabs().filter((tab) => !tab.disabled && !tab.hidden);
}

/** Executes raw for WarTabs. */
export function raw(host: TabsHost): WarTabsItem[] {
  return [...(host.items.length ? host.items : host.source())];
}

/** Executes indexIn for WarTabs. */
export function indexIn(host: TabsHost, items: WarTabsItem[], value: string): number {
  return items.findIndex(
    (item) => tabKey(item.value, host.valueField) === value,
  );
}

/** Executes detachedPanels for WarTabs. */
export function detachedPanels(host: TabsHost): [string, HTMLElement][] {
  return host.detached.flatMap((value) => {
    const panel = host.panel(value);
    return panel ? [[value, panel] as [string, HTMLElement]] : [];
  });
}

/** Executes panelNode for WarTabs. */
export function panelNode(host: TabsHost, value: string): HTMLElement | undefined {
  return Array.from(
    host.renderRoot?.querySelectorAll<HTMLElement>('[data-panel]') ?? [],
  ).find((node) => node.dataset.panel === value);
}
