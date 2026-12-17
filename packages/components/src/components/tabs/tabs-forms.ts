import type { Field } from './tabs-types.js';
import { fields } from './tabs-constants.js';
import type { TabsHost } from './tabs-host.js';
import type { WarTabs } from './war-tabs.js';

/** Executes fieldsOf for WarTabs. */
export function fieldsOf(host: TabsHost, value: string): Field[] {
  const panel = host.panel(value);
  return panel ? Array.from(panel.querySelectorAll<Field>(fields)) : [];
}

/** Executes errorCount for WarTabs. */
export function errorCount(host: TabsHost, value: string): number {
  const tab = host.find(value);
  if (tab?.errorCount !== undefined) return tab.errorCount;
  if (!host.validate) return 0;
  return host.fieldsOf(value).filter((field) => !field.validity.valid).length;
}

/** Executes focusFirstError for WarTabs. */
export function focusFirstError(host: TabsHost): boolean {
  const tab = host.tabs().find((item) => host.errorCount(item.value) > 0);
  if (!tab) return false;
  host.choose(tab.value, 'api');
  void host.updateComplete.then(() =>
    host.fieldsOf(tab.value)
      .find((field) => !field.validity.valid)
      ?.focus(),
  );
  return true;
}

/** Computes values for WarTabs. */
export function values(host: TabsHost): Record<string, string> {
  const result: Record<string, string> = {};
  for (const tab of host.tabs())
    for (const field of host.fieldsOf(tab.value)) {
      if (!field.name || field.disabled) continue;
      if (
        field instanceof HTMLInputElement &&
        ['checkbox', 'radio'].includes(field.type) &&
        !field.checked
      )
        continue;
      result[field.name] = field.value;
    }
  return result;
}

/** Executes submit for WarTabs. */
export function submit(host: TabsHost): { values: Record<string, string>; problems: { value: string; count: number }[]; } {
  host.validate = true;
  const problems = host.tabs()
    .map((tab) => ({
      value: tab.value,
      count: host.errorCount(tab.value),
    }))
    .filter((entry) => entry.count > 0);
  const result = { values: host.values, problems };
  host.notice = problems.length
    ? problems
        .map(
          ({ value, count }) =>
            `${host.find(value)!.label}: ${host.text('tabsErrors', { count })}`,
        )
        .join('. ')
    : '';
  if (problems.length) host.focusFirstError();
  else host.fire('submit', result);
  host.requestUpdate();
  return result;
}

/** Executes dirtyTabs for WarTabs. */
export function dirtyTabs(host: TabsHost): string[] {
  return host.tabs()
    .filter((tab) => tab.modified || host.dirty.includes(tab.value))
    .map((tab) => tab.value);
}

/** Executes settle for WarTabs. */
export function settle(host: TabsHost, name: 'save-all' | 'discard-all'): void {
  const values = host.dirtyTabs();
  if (!host.fire(name, { values }, { cancelable: true })) return;
  host.dirty = [];
  for (const value of values) host.change(value, { modified: false });
}

/** Executes saveAll for WarTabs. */
export function saveAll(host: TabsHost): void {
  host.settle('save-all');
}

/** Executes discardAll for WarTabs. */
export function discardAll(host: TabsHost): void {
  for (const value of host.dirtyTabs())
    for (const field of host.fieldsOf(value)) {
      if (field instanceof HTMLSelectElement) continue;
      field.value = field.defaultValue;
    }
  host.settle('discard-all');
}

/** Executes saveScroll for WarTabs. */
export function saveScroll(host: TabsHost, value: string): void {
  const node = host.panelNode(value);
  if (node && host.keepScroll) host.scrolls.set(value, node.scrollTop);
  if (!host.persistState || !host.persistKey) return;
  const stored =
    host.readJson<Record<string, string>>(`${host.persistKey}:fields`) ?? {};
  host.writeJson(`${host.persistKey}:fields`, {
    ...stored,
    ...host.values,
  });
}

/** Executes restoreFields for WarTabs. */
export function restoreFields(host: TabsHost, value: string): void {
  if (!host.persistState) return;
  const stored = host.readJson<Record<string, string>>(
    `${host.persistKey}:fields`,
  );
  for (const field of host.fieldsOf(value))
    if (field.name && stored?.[field.name] !== undefined)
      field.value = stored[field.name]!;
}
