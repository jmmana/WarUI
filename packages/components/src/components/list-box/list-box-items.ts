import type { WarListBoxInput, WarListBoxItem } from './list-box-model.js';
import type { ListBoxHost } from './list-box-host.js';
import type { WarListBox } from './war-list-box.js';

/** Executes setItems for WarListBox. */
export function setItems(host: ListBoxHost, items: readonly WarListBoxInput[], reason: string): void {
  host.snapshot();
  host.items = items;
  host.send('items-change', { reason, items });
}

/** Executes add for WarListBox. */
export function add(host: ListBoxHost, item: WarListBoxInput): void {
  host.setItems([...host.items, item], 'add');
}

/** Executes removeItem for WarListBox. */
export function removeItem(host: ListBoxHost, value: string): void {
  host.setItems(
    host.items.filter((i) => host.valueOf(i) !== value),
    'remove',
  );
  host.apply(
    host.value.filter((v) => v !== value),
    'api',
  );
}

/** Executes rename for WarListBox. */
export function rename(host: ListBoxHost, value: string, text: string): void {
  host.setItems(
    host.items.map((item) => {
      if (host.valueOf(item) !== value) return item;
      return typeof item === 'string'
        ? { value, [host.textField]: text }
        : { ...item, [host.textField]: text };
    }),
    'edit',
  );
}

/** Executes patch for WarListBox. */
export function patch(host: ListBoxHost, value: string, changes: WarListBoxItem): void {
  host.items = host.items.map((item) =>
    host.valueOf(item) === value && typeof item !== 'string'
      ? { ...item, ...changes }
      : item,
  );
}

/** Executes toggleChecked for WarListBox. */
export function toggleChecked(host: ListBoxHost, value: string): void {
  const entry = host.entry(value);
  if (host.locked || !host.enabled(entry)) return;
  const checked = !entry!.item['checked'];
  host.patch(value, { checked });
  host.send('toggle', { value, checked });
}

/** Computes progress for WarListBox. */
export function progress(host: ListBoxHost): number {
  const rows = host.entries.filter((e) => !e.separator);
  return rows.length
    ? rows.filter((e) => e.item['checked']).length / rows.length
    : 0;
}

/** Executes markRead for WarListBox. */
export function markRead(host: ListBoxHost, value?: string): void {
  for (const entry of host.entries)
    if (value === undefined || entry.value === value)
      if (!entry.item['read']) host.patch(entry.value, { read: true });
  host.send('items-change', { reason: 'read', items: host.items });
}

/** Executes create for WarListBox. */
export function create(host: ListBoxHost): void {
  const text = host.query.trim();
  if (!text) return;
  host.add({ [host.valueField]: text, [host.textField]: text });
  host.query = '';
  host.apply(host.multiple ? [...host.value, text] : [text], 'button');
}

/** Executes edit for WarListBox. */
export function edit(host: ListBoxHost, value: string): void {
  if (host.locked) return;
  host.editing = value;
  host.requestUpdate();
  void host.updateComplete.then(() =>
    host.renderRoot.querySelector<HTMLInputElement>('.editor')?.select(),
  );
}

/** Executes endEdit for WarListBox. */
export function endEdit(host: ListBoxHost, text: string | null): void {
  const value = host.editing;
  if (value === null) return;
  host.editing = null;
  if (text?.trim()) host.rename(value, text.trim());
  host.requestUpdate();
}
