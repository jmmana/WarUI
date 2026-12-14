import type { WarDataListKey } from './types.js';

export interface ClickModifiers {
  shift: boolean;
  additive: boolean;
}
export interface ClickInput {
  key: WarDataListKey;
  order: WarDataListKey[];
  selected: WarDataListKey[];
  anchor?: WarDataListKey;
  mode: 'single' | 'multiple';
  behavior: 'replace' | 'toggle';
  modifiers: ClickModifiers;
  allowDeselect: boolean;
  rangeSelection: boolean;
  selectable: (key: WarDataListKey) => boolean;
}
export interface ClickResult {
  keys: WarDataListKey[];
  anchor?: WarDataListKey;
  reason: string;
}

/** Inclusive range between two keys in display order, selectable keys only. */
export function rangeBetween(
  order: WarDataListKey[],
  from: WarDataListKey,
  to: WarDataListKey,
  selectable: (key: WarDataListKey) => boolean = () => true,
): WarDataListKey[] {
  const a = order.indexOf(from);
  const b = order.indexOf(to);
  if (a < 0 || b < 0) return selectable(to) ? [to] : [];
  return order.slice(Math.min(a, b), Math.max(a, b) + 1).filter(selectable);
}
export function diffKeys(before: WarDataListKey[], after: WarDataListKey[]) {
  const was = new Set(before);
  const now = new Set(after);
  return {
    added: after.filter((key) => !was.has(key)),
    removed: before.filter((key) => !now.has(key)),
  };
}
export function sameKeys(a: WarDataListKey[], b: WarDataListKey[]): boolean {
  return a.length === b.length && a.every((key, index) => key === b[index]);
}
/** Resolves one user click into the next selection. */
export function applyClick(input: ClickInput): ClickResult {
  const { key, selected, mode, behavior, modifiers } = input;
  const isSelected = selected.includes(key);
  if (mode === 'single') {
    if (isSelected && input.allowDeselect)
      return { keys: [], anchor: key, reason: 'deselect' };
    return { keys: [key], anchor: key, reason: 'click' };
  }
  if (modifiers.shift && input.rangeSelection && input.anchor !== undefined) {
    const range = rangeBetween(
      input.order,
      input.anchor,
      key,
      input.selectable,
    );
    if (modifiers.additive)
      return {
        keys: [...selected, ...range.filter((k) => !selected.includes(k))],
        anchor: input.anchor,
        reason: 'range-additive',
      };
    return { keys: range, anchor: input.anchor, reason: 'range' };
  }
  if (modifiers.additive || behavior === 'toggle')
    return {
      keys: isSelected ? selected.filter((k) => k !== key) : [...selected, key],
      anchor: key,
      reason: 'toggle',
    };
  return { keys: [key], anchor: key, reason: 'click' };
}
/** Tri-state for a select-all checkbox over the given selectable keys. */
export function triState(
  selectable: WarDataListKey[],
  selected: WarDataListKey[],
): 'none' | 'some' | 'all' {
  if (!selectable.length) return 'none';
  const set = new Set(selected);
  const count = selectable.filter((key) => set.has(key)).length;
  return count === 0 ? 'none' : count === selectable.length ? 'all' : 'some';
}
/** Enforces min and max limits; returns keys plus whether the limit trimmed. */
export function applyLimits(
  keys: WarDataListKey[],
  current: WarDataListKey[],
  min: number,
  max: number,
): { keys: WarDataListKey[]; limited: 'max' | 'min' | undefined } {
  if (max > 0 && keys.length > max) {
    const kept = keys.filter((k) => current.includes(k));
    const fresh = keys.filter((k) => !current.includes(k));
    return { keys: [...kept, ...fresh].slice(0, max), limited: 'max' };
  }
  if (keys.length < min && current.length >= min)
    return { keys: current, limited: 'min' };
  return { keys, limited: undefined };
}
/** Typeahead: first key after `from` whose label starts with the buffer. */
export function typeaheadMatch(
  labels: string[],
  buffer: string,
  from: number,
): number {
  const needle = buffer.toLowerCase();
  const n = labels.length;
  for (let step = 1; step <= n; step++) {
    const index = (from + step) % n;
    if (labels[index]!.toLowerCase().startsWith(needle)) return index;
  }
  return -1;
}
