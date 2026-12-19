import type { WarListBoxEntry } from './list-box-model.js';
import type { WarListBoxSource, WarListBoxChangeDetail } from './list-box-types.js';
import type { ListBoxHost } from './list-box-host.js';
import type { WarListBox } from './war-list-box.js';

/** Executes apply for WarListBox. */
export function apply(host: ListBoxHost, next: string[], source: WarListBoxSource): boolean {
  if (next.join() === host.value.join()) return false;
  host.blocked = '';
  const max = host.multiple ? host.maxSelected : 1;
  if (max !== null && next.length > max)
    host.blocked = host.text('listBoxMax', { count: max });
  const rule = host.selectionRule?.(next);
  if (rule) host.blocked = rule;
  if (host.blocked) {
    host.send('invalid', { errors: [host.blocked] });
    host.speak(host.blocked, 'minimal');
    host.requestUpdate();
    return false;
  }
  const chosen = new Set(next);
  const detail: WarListBoxChangeDetail = {
    value: next,
    items: host.entries.filter((e) => chosen.has(e.value)).map((e) => e.item),
    source,
  };
  host.touched = true;
  if (host.controlled) {
    // The owner decides: it sets `value` back if it accepts the change.
    host.send('change', detail);
    return false;
  }
  host.value = next;
  host.send('change', detail);
  host.speak(
    host.text('listBoxSelectedCount', { count: next.length }),
    'normal',
  );
  return true;
}

/** Executes descendants for WarListBox. */
export function descendants(host: ListBoxHost, value: string): string[] {
  const entry = host.entry(value);
  return (entry?.childValues ?? []).flatMap((child) => [
    child,
    ...host.descendants(child),
  ]);
}

/** Executes toggle for WarListBox. */
export function toggle(host: ListBoxHost, value: string, source: WarListBoxSource): void {
  const entry = host.entry(value);
  if (host.locked || !host.enabled(entry)) return;
  const had = host.value.includes(value);
  const family =
    host.cascade && host.multiple
      ? [value, ...host.descendants(value)]
      : [value];
  let next: string[];
  if (host.multiple)
    next = had
      ? host.value.filter((v) => !family.includes(v))
      : [...host.value, ...family.filter((v) => !host.value.includes(v))];
  else next = had && host.allowDeselect ? [] : [value];
  if (host.apply(next, source)) {
    host.send('select', { value, selected: next.includes(value) });
    if (host.recent && next.includes(value))
      host.recentValues = [
        value,
        ...host.recentValues.filter((v) => v !== value),
      ].slice(0, host.recentLimit);
  }
  host.anchor = value;
}

/** Executes selectRange for WarListBox. */
export function selectRange(host: ListBoxHost, to: string, source: WarListBoxSource): void {
  const list = host.navigable;
  const a = list.findIndex((e) => e.value === (host.anchor ?? to));
  const b = list.findIndex((e) => e.value === to);
  if (a < 0 || b < 0) return;
  const range = list
    .slice(Math.min(a, b), Math.max(a, b) + 1)
    .filter((e) => host.enabled(e))
    .map((e) => e.value);
  host.apply([...new Set([...host.value, ...range])], source);
}

/** Executes select for WarListBox. */
export function select(host: ListBoxHost, value: string): void {
  if (!host.value.includes(value)) host.toggle(value, 'api');
}

/** Executes deselect for WarListBox. */
export function deselect(host: ListBoxHost, value: string): void {
  host.apply(
    host.value.filter((v) => v !== value),
    'api',
  );
}

/** Executes selectAll for WarListBox. */
export function selectAll(host: ListBoxHost, source: WarListBoxSource = 'api'): void {
  if (!host.multiple || host.locked) return;
  const all = host.shown.filter((e) => host.enabled(e)).map((e) => e.value);
  host.apply([...new Set([...host.value, ...all])], source);
}

/** Executes clear for WarListBox. */
export function clear(host: ListBoxHost): void {
  if (!host.locked) host.apply([], 'api');
}

/** Executes invert for WarListBox. */
export function invert(host: ListBoxHost): void {
  if (!host.multiple || host.locked) return;
  const next = host.shown
    .filter((e) => host.enabled(e) && !host.value.includes(e.value))
    .map((e) => e.value);
  host.apply(next, 'api');
}

/** Executes choose for WarListBox. */
export function choose(host: ListBoxHost, entry: WarListBoxEntry, source: WarListBoxSource): void {
  if (host.preset === 'settings' || host.preset === 'checklist')
    host.toggleChecked(entry.value);
  else if (host.mode === 'select') host.toggle(entry.value, source);
}

/** Executes onClick for WarListBox. */
export function onClick(host: ListBoxHost, event: MouseEvent, entry: WarListBoxEntry): void {
  if (!host.enabled(entry) || host.disabled) {
    if (entry.item.disabledReason)
      host.speak(entry.item.disabledReason, 'minimal');
    return;
  }
  host.loadLazy();
  host.setActive(entry.value, false);
  if (host.multiple && host.rangeSelect && event.shiftKey)
    host.selectRange(entry.value, 'pointer');
  else host.choose(entry, 'pointer');
  if (host.mode !== 'select' || host.activateOn === 'click')
    host.activate(entry.value, 'pointer');
}
