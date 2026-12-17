import { moveValues } from './list-box-model.js';
import type { ListBoxHost } from './list-box-host.js';
import type { WarListBox } from './war-list-box.js';

/** Executes snapshot for WarListBox. */
export function snapshot(host: ListBoxHost): void {
  host.undoStack.push({ items: host.items, value: [...host.value] });
  if (host.undoStack.length > 50) host.undoStack.shift();
  host.redoStack = [];
}

/** Executes move for WarListBox. */
export function move(host: ListBoxHost, to: 'up' | 'down' | 'top' | 'bottom', value?: string): void {
  if (host.locked) return;
  const order = host.items.map((i) => host.valueOf(i));
  const chosen = new Set(
    value
      ? [value]
      : host.multiple && host.value.length
        ? host.value
        : [host.activeValue ?? host.value[0] ?? ''],
  );
  const next = moveValues(order, chosen, to);
  if (next.join() === order.join()) return;
  const byValue = new Map(host.items.map((i) => [host.valueOf(i), i]));
  host.setItems(
    next.map((v) => byValue.get(v)!),
    'reorder',
  );
  host.send('reorder', { order: next });
  const first = [...chosen][0]!;
  host.speak(
    host.text('listBoxMoved', {
      name: host.entry(first)?.text ?? first,
      position: next.indexOf(first) + 1,
      total: next.length,
    }),
    'minimal',
  );
}

/** Executes moveUp for WarListBox. */
export function moveUp(host: ListBoxHost, value?: string): void {
  host.move('up', value);
}

/** Executes moveDown for WarListBox. */
export function moveDown(host: ListBoxHost, value?: string): void {
  host.move('down', value);
}

/** Executes moveToTop for WarListBox. */
export function moveToTop(host: ListBoxHost, value?: string): void {
  host.move('top', value);
}

/** Executes moveToBottom for WarListBox. */
export function moveToBottom(host: ListBoxHost, value?: string): void {
  host.move('bottom', value);
}

/** Executes undo for WarListBox. */
export function undo(host: ListBoxHost): boolean {
  const back = host.undoStack.pop();
  if (!back) return false;
  host.redoStack.push({ items: host.items, value: [...host.value] });
  host.items = back.items;
  host.value = back.value;
  host.send('items-change', { reason: 'undo', items: back.items });
  return true;
}

/** Executes redo for WarListBox. */
export function redo(host: ListBoxHost): boolean {
  const next = host.redoStack.pop();
  if (!next) return false;
  host.undoStack.push({ items: host.items, value: [...host.value] });
  host.items = next.items;
  host.value = next.value;
  host.send('items-change', { reason: 'redo', items: next.items });
  return true;
}
