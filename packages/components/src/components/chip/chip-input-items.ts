import {
  MAX_PASTE_ITEMS,
  type WarChipInputRejectReason,
  type WarChipInputChangeReason,
  type ChipInputItem,
  formatChipInputText,
  parseChipInputText,
  isChipInputThenable,
} from './chip-input-model.js';
import {
  closeChipInputSuggestions,
  syncChipInputSuggestions,
} from './chip-input-suggestions.js';
import {
  getChipInputText,
  getChipInputKey,
  getChipInputSeparators,
} from './chip-input-text.js';
import type { WarChipInputHost } from './chip-input-host.js';

/** Rebuild chip input items. */
export function syncChipInputItems(
  host: WarChipInputHost,
  values: unknown,
): void {
  const list = Array.isArray(values) ? values : [];
  const limit = host.limit;
  const items: ChipInputItem[] = [];
  for (const raw of list) {
    if (typeof raw !== 'string') continue;
    const text = formatChipInputText(raw);
    if (!text) continue;
    if (limit && items.length >= limit) break;
    items.push({ id: ++host.nextId, text });
  }
  host.items = items;
  host.syncedValue = host.value;
  for (const item of items) resolveChipInputValidation(host, item);
}

/** Commit chip input items. */
export function applyChipInputCommit(
  host: WarChipInputHost,
  reason: WarChipInputChangeReason,
): void {
  const next = host.items.map((item) => item.text);
  host.syncedValue = next;
  host.value = next;
  host.emit('change', { value: next, reason });
}

/** Validate chip input item. */
export function resolveChipInputValidation(
  host: WarChipInputHost,
  item: ChipInputItem,
): void {
  const run = host.validator;
  if (typeof run !== 'function') return;
  const fallback = getChipInputText(host, 'invalid', { value: item.text });
  const apply = (result: unknown): void => {
    if (!host.items.includes(item)) return;
    item.error = typeof result === 'string' && result ? result : undefined;
    host.items = [...host.items];
    host.emit('validate', {
      invalid: host.items
        .filter((entry) => entry.error)
        .map((entry) => ({ value: entry.text, message: entry.error ?? '' })),
    });
    if (item.error) host.announce(item.error);
  };
  let result: unknown;
  try {
    result = run(item.text);
  } catch {
    result = fallback;
  }
  if (isChipInputThenable(result)) {
    void Promise.resolve(result).then(apply, () => apply(fallback));
  } else {
    apply(result);
  }
}

/** Try add chip input item. */
export function resolveChipInputAdd(
  host: WarChipInputHost,
  raw: string,
): {
  added: boolean;
  merged?: boolean;
  reason?: WarChipInputRejectReason | 'prevented';
} {
  const text = formatChipInputText(raw);
  if (!text) return { added: false, reason: 'empty' };
  const limit = host.limit;
  if (limit && host.items.length >= limit)
    return { added: false, reason: 'limit' };
  const key = getChipInputKey(host, text);
  const duplicated = host.items.some(
    (item) => getChipInputKey(host, item.text) === key,
  );
  if (duplicated && host.duplicates === 'reject')
    return { added: false, reason: 'duplicate' };
  if (duplicated && host.duplicates === 'merge')
    return { added: false, merged: true };
  if (!host.emit('add', { value: text }, { cancelable: true }))
    return { added: false, reason: 'prevented' };
  const item: ChipInputItem = { id: ++host.nextId, text };
  host.items = [...host.items, item];
  resolveChipInputValidation(host, item);
  return { added: true };
}

/** Reject chip input item. */
export function emitChipInputReject(
  host: WarChipInputHost,
  value: string,
  reason: WarChipInputRejectReason | 'prevented',
): void {
  if (reason === 'prevented') return;
  host.emit('reject', { value, reason });
  host.notice =
    reason === 'duplicate'
      ? getChipInputText(host, 'duplicate', { value })
      : reason === 'limit'
        ? getChipInputText(host, 'limit')
        : '';
}

/** Adds one typed or picked value; returns true when the draft can be cleared. */
export function applyChipInputText(
  host: WarChipInputHost,
  raw: string,
): boolean {
  const text = formatChipInputText(raw);
  if (!text) return true;
  const result = resolveChipInputAdd(host, text);
  if (result.added) {
    host.notice = '';
    host.announce(getChipInputText(host, 'added', { value: text }));
    applyChipInputCommit(host, 'add');
    return true;
  }
  if (result.merged) {
    host.notice = '';
    host.announce(getChipInputText(host, 'merged', { value: text }));
    return true;
  }
  if (result.reason) emitChipInputReject(host, text, result.reason);
  return false;
}

/** Consume chip input typed. */
export function parseChipInputTyped(
  host: WarChipInputHost,
  text: string,
): void {
  const parts = parseChipInputText(text, getChipInputSeparators(host));
  const rest = parts.pop() ?? '';
  for (const part of parts) applyChipInputText(host, part);
  host.draft = rest;
  closeChipInputSuggestions(host);
  if (rest) void syncChipInputSuggestions(host, rest);
}

/** Add chip input pasted. */
export function applyChipInputPaste(
  host: WarChipInputHost,
  text: string,
): void {
  const parts = parseChipInputText(
    text,
    getChipInputSeparators(host, ['\n', '\r', '\t']),
  );
  const added: string[] = [];
  const rejected: { value: string; reason: string }[] = [];
  parts.forEach((part, index) => {
    const value = formatChipInputText(part);
    if (!value) return;
    if (index >= MAX_PASTE_ITEMS) {
      rejected.push({ value, reason: 'limit' });
      return;
    }
    const result = resolveChipInputAdd(host, value);
    if (result.added) added.push(value);
    else if (result.reason && result.reason !== 'prevented')
      rejected.push({ value, reason: result.reason });
  });
  if (added.length) applyChipInputCommit(host, 'paste');
  host.emit('paste', { added, rejected });
  const summary = getChipInputText(host, 'pasted', {
    added: added.length,
    rejected: rejected.length,
  });
  host.announce(summary);
  host.notice = rejected.length ? summary : '';
}

/** Remove chip input item. */
export function applyChipInputRemove(host: WarChipInputHost, id: number): void {
  if (host.locked) return;
  const index = host.items.findIndex((item) => item.id === id);
  const item = host.items[index];
  if (!item) return;
  if (!host.emit('remove', { value: item.text, index }, { cancelable: true }))
    return;
  host.items = host.items.filter((entry) => entry !== item);
  applyChipInputCommit(host, 'remove');
  host.announce(getChipInputText(host, 'removed', { value: item.text }));
  const next = host.items[Math.min(index, host.items.length - 1)];
  host.afterRender = () =>
    next ? host.chipFor(next.id)?.focus() : host.input?.focus();
}

/** Start chip input edit. */
export function openChipInputEdit(host: WarChipInputHost, id: number): void {
  if (!host.editable || host.locked) return;
  host.editingId = id;
}

/** Finish chip input edit. */
export function closeChipInputEdit(
  host: WarChipInputHost,
  commit: boolean,
  input: HTMLInputElement,
): void {
  const id = host.editingId;
  if (id === undefined) return;
  host.editingId = undefined;
  const index = host.items.findIndex((item) => item.id === id);
  const item = host.items[index];
  const text = formatChipInputText(input.value);
  host.afterRender = () => host.chipFor(id)?.focus();
  if (!item || !commit || text === item.text) return;
  if (!text) {
    emitChipInputReject(host, '', 'empty');
    return;
  }
  const key = getChipInputKey(host, text);
  const duplicated = host.items.some(
    (entry) => entry !== item && getChipInputKey(host, entry.text) === key,
  );
  if (duplicated && host.duplicates === 'reject') {
    emitChipInputReject(host, text, 'duplicate'); // the original text is restored
    return;
  }
  const updated: ChipInputItem = { id, text };
  host.items = host.items.map((entry) => (entry === item ? updated : entry));
  host.notice = '';
  resolveChipInputValidation(host, updated);
  applyChipInputCommit(host, 'edit');
  host.emit('edit', { previous: item.text, value: text, index });
  host.announce(getChipInputText(host, 'edited', { value: text }));
}

/** Moves the chip to `to` (clamped); no-op when it does not move. */
export function updateChipInputOrder(
  host: WarChipInputHost,
  id: number,
  to: number,
): void {
  const from = host.items.findIndex((item) => item.id === id);
  const item = host.items[from];
  const target = Math.max(0, Math.min(host.items.length - 1, to));
  if (!item || from === target) return;
  const items = [...host.items];
  items.splice(from, 1);
  items.splice(target, 0, item);
  host.items = items;
  applyChipInputCommit(host, 'reorder');
  host.emit('reorder', { value: item.text, from, to: target });
  host.announce(
    getChipInputText(host, 'moved', {
      value: item.text,
      position: target + 1,
      total: items.length,
    }),
  );
  host.afterRender = () => host.chipFor(id)?.focus();
}

/** Removes every chip. Returns false when blocked (empty, read-only, disabled or cancelled). */
export function applyChipInputClear(host: WarChipInputHost): boolean {
  if (host.disabled || host.readonly || !host.items.length) return false;
  const values = host.items.map((item) => item.text);
  if (
    !host.emit(
      'clear',
      { value: values, count: values.length },
      { cancelable: true },
    )
  )
    return false;
  host.items = [];
  applyChipInputCommit(host, 'clear');
  host.announce(getChipInputText(host, 'cleared', { count: values.length }));
  host.afterRender = () => host.input?.focus();
  return true;
}
