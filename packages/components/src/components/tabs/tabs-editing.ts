import { tabKey, type WarTabsItem } from './types.js';
import type { Tab, Edit } from './tabs-types.js';
import type { TabsHost } from './tabs-host.js';
import type { WarTabs } from './war-tabs.js';

/** Executes change for WarTabs. */
export function change(host: TabsHost, value: string, patch: Partial<WarTabsItem>): void {
  const items = host.raw();
  const index = host.indexIn(items, value);
  if (index < 0) return;
  items[index] = { ...items[index]!, ...patch };
  host.items = items;
  host.saveLayout();
}

/** Executes updateTab for WarTabs. */
export function updateTab(host: TabsHost, value: string, patch: Partial<WarTabsItem>): void {
  host.change(value, patch);
}

/** Executes record for WarTabs. */
export function record(host: TabsHost, edit: Edit): void {
  if (!host.undoable) return;
  host.undos.push(edit);
  if (host.undos.length > host.historyLimit) host.undos.shift();
  host.redos.length = 0;
}

/** Executes undo for WarTabs. */
export function undo(host: TabsHost): void {
  const edit = host.undos.pop();
  if (!edit) return;
  edit.undo();
  host.redos.push(edit);
}

/** Executes redo for WarTabs. */
export function redo(host: TabsHost): void {
  const edit = host.redos.pop();
  if (!edit) return;
  edit.redo();
  host.undos.push(edit);
}

/** Computes workspace for WarTabs. */
export function workspace(host: TabsHost): boolean {
  return host.pattern === 'workspace';
}

/** Executes addTab for WarTabs. */
export function addTab(host: TabsHost, item?: WarTabsItem): boolean {
  const items = host.raw();
  if (host.maxTabs && items.length >= host.maxTabs) {
    host.notice = host.text('tabsMax', { count: host.maxTabs });
    return false;
  }
  let count = items.length + 1;
  while (host.indexIn(items, `tab-${count}`) >= 0) count += 1;
  const next = item ?? {
    value: `tab-${count}`,
    label: host.text('tabsNew', { count }),
  };
  const value = tabKey(next.value, host.valueField);
  if (host.indexIn(items, value) >= 0) return false;
  if (!host.fire('add', { item: next }, { cancelable: true })) return false;
  const after =
    host.addPosition === 'after'
      ? host.indexIn(items, host.current()) + 1
      : items.length;
  items.splice(after, 0, next);
  host.added.add(value);
  host.items = items;
  host.saveLayout();
  host.choose(value, 'api');
  return true;
}

/** Executes removeTab for WarTabs. */
export function removeTab(host: TabsHost, value: string): void {
  const items = host.raw();
  const index = host.indexIn(items, value);
  if (index < 0) return;
  const wasCurrent = value === host.current();
  const tabs = host.enabled();
  const at = tabs.findIndex((tab) => tab.value === value);
  const after = tabs[at + 1];
  const before = tabs[at - 1];
  const neighbour =
    host.closeSelect === 'previous' ? (before ?? after) : (after ?? before);
  items.splice(index, 1);
  host.items = items;
  // An empty `items` would fall back to the markup, so drop that panel too.
  if (!items.length) host.panel(value)?.remove();
  host.saveLayout();
  if (wasCurrent && neighbour) {
    const detail = host.detail(neighbour.value, value, 'removed');
    host.value = neighbour.value;
    host.fire('change', detail);
    host.fire('value-change', neighbour.value);
  }
}

/** Executes close for WarTabs. */
export async function close(host: TabsHost, value: string): Promise<boolean> {
  const tab = host.find(value);
  if (!tab || tab.pinned || tab.closable === false) return false;
  if (tab.modified || host.dirty.includes(value)) {
    const ok = host.confirmClose
      ? await host.confirmClose(tab)
      : (host.ownerDocument.defaultView?.confirm?.(
          host.text('tabsConfirmClose', { label: tab.label }),
        ) ?? true);
    if (!ok) return false;
  }
  if (!host.fire('close', { value }, { cancelable: true })) return false;
  const index = host.indexIn(host.raw(), value);
  const item = host.raw()[index] as Tab;
  const entry = { item, index };
  host.closed.unshift(entry);
  host.closed.length = Math.min(host.closed.length, host.recentLimit);
  host.removeTab(value);
  host.record({
    undo: () => host.restore(value),
    redo: () => host.removeTab(value),
  });
  host.say(host.text('tabsClosed', { label: tab.label }));
  return true;
}

/** Computes recentlyClosed for WarTabs. */
export function recentlyClosed(host: TabsHost): readonly string[] {
  return host.closed.map(({ item }) => tabKey(item.value, host.valueField));
}

/** Executes restore for WarTabs. */
export function restore(host: TabsHost, value?: string): void {
  const at = value === undefined ? 0 : host.recentlyClosed.indexOf(value);
  const [entry] = at < 0 ? [] : host.closed.splice(at, 1);
  if (!entry) return;
  const items = host.raw();
  items.splice(entry.index, 0, entry.item);
  host.items = items;
  host.saveLayout();
  host.choose(tabKey(entry.item.value, host.valueField), 'api');
}

/** Executes move for WarTabs. */
export function move(host: TabsHost, value: string, to: number): boolean {
  const items = host.raw();
  const from = host.indexIn(items, value);
  const target = Math.max(0, Math.min(items.length - 1, to));
  if (from < 0 || from === target) return false;
  if (items[from]!.fixed || items[target]!.fixed) return false;
  const detail = { value, from, to: target };
  if (!host.fire('reorder', detail, { cancelable: true })) return false;
  const shift = (a: number, b: number) => {
    const list = host.raw();
    list.splice(b, 0, ...list.splice(a, 1));
    host.items = list;
    host.saveLayout();
  };
  shift(from, target);
  host.record({
    undo: () => shift(target, from),
    redo: () => shift(from, target),
  });
  host.say(
    host.text('tabsMoved', {
      label: items[from]!.label,
      position: target + 1,
    }),
  );
  return true;
}

/** Executes rename for WarTabs. */
export function rename(host: TabsHost, value: string, label: string): boolean {
  const tab = host.find(value);
  const name = label.trim();
  if (!tab || !name || name === tab.label) return false;
  if (host.uniqueNames && host.tabs().some((other) => other.label === name)) {
    host.notice = host.text('tabsDuplicateName');
    return false;
  }
  const detail = { value, label: name };
  if (!host.fire('rename', detail, { cancelable: true })) return false;
  const old = tab.label;
  host.change(value, { label: name });
  host.record({
    undo: () => host.change(value, { label: old }),
    redo: () => host.change(value, { label: name }),
  });
  host.say(host.text('tabsRenamed', { label: name }));
  return true;
}

/** Executes pin for WarTabs. */
export function pin(host: TabsHost, value: string, pinned = true): void {
  host.change(value, { pinned });
  host.writeJson(`${host.persistKey}:layout`, host.items);
}

/** Executes duplicate for WarTabs. */
export function duplicate(host: TabsHost, value: string): void {
  const items = host.raw();
  const index = host.indexIn(items, value);
  if (index < 0) return;
  let copy = `${value}-copy`;
  while (host.indexIn(items, copy) >= 0) copy += '-copy';
  items.splice(index + 1, 0, { ...items[index]!, value: copy });
  host.items = items;
  host.saveLayout();
}

/** Executes detach for WarTabs. */
export function detach(host: TabsHost, value: string): void {
  if (host.detached.includes(value)) return;
  if (!host.fire('detach', { value }, { cancelable: true })) return;
  const panel = host.panel(value);
  host.detachHook?.(value, panel ? [panel] : []);
  host.detached = [...host.detached, value];
}

/** Executes attach for WarTabs. */
export function attach(host: TabsHost, value: string): void {
  const panel = host.detachedNodes.get(value);
  if (panel) host.append(panel);
  host.detached = host.detached.filter((item) => item !== value);
  host.fire('attach', { value });
}

/** Executes finishRename for WarTabs. */
export function finishRename(host: TabsHost, label?: string): void {
  const value = host.editing;
  if (!value) return;
  host.editing = '';
  if (label !== undefined) host.rename(value, label);
  void host.updateComplete.then(() => host.focusTab(value));
}
