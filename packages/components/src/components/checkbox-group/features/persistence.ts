/**
 * Saves the selection in localStorage and restores it on connect.
 * Roadmap IDs: CHECK-A04-F05.
 */
import type { WarCheckboxGroup } from '../war-checkbox-group.js';
import type { CheckboxGroupInternals } from './internals.js';

export function restore(host: WarCheckboxGroup): void {
  const h = host as unknown as CheckboxGroupInternals;
  if (
    !h.persistKey ||
    typeof localStorage === 'undefined' ||
    h.value !== undefined
  )
    return;
  try {
    const parsed: unknown = JSON.parse(
      localStorage.getItem(h.persistKey) ?? 'null',
    );
    if (Array.isArray(parsed)) {
      h.internalValue = parsed;
      h.selectionTouched = true;
    }
  } catch {
    /* Storage may be unavailable or contain an invalid payload. */
  }
}

export function save(host: WarCheckboxGroup): void {
  const h = host as unknown as CheckboxGroupInternals;
  if (!h.persistKey || typeof localStorage === 'undefined') return;
  try {
    localStorage.setItem(h.persistKey, JSON.stringify(h.internalValue));
  } catch {
    /* Storage is optional. */
  }
}
