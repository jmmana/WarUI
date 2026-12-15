/**
 * Saves and restores the state in localStorage.
 * Roadmap IDs: CHEC-A01-F10.
 */
import type { WarCheckbox } from '../war-checkbox.js';
import type { CheckboxInternals } from './internals.js';

const restored = new WeakSet<object>();

const truthy = (value: unknown): boolean =>
  value === 'false' || value === '0' ? false : Boolean(value);

/** Restores once, then saves the current state; called after every update. */
export function sync(host: WarCheckbox): void {
  const h = host as unknown as CheckboxInternals;
  if (!h.storageKey || typeof localStorage === 'undefined') return;
  const key = `war-checkbox:${h.storageKey}`;
  if (!restored.has(h)) {
    restored.add(h);
    try {
      const raw = localStorage.getItem(key);
      const state: unknown = raw ? JSON.parse(raw) : undefined;
      if (typeof state === 'object' && state !== null && 'checked' in state) {
        const checked = truthy(state.checked);
        const indeterminate =
          'indeterminate' in state && truthy(state.indeterminate);
        if (
          checked !== h.currentChecked ||
          indeterminate !== h.currentIndeterminate
        ) {
          h.currentChecked = checked;
          h.currentIndeterminate = indeterminate;
          h.requestUpdate();
          return;
        }
      }
    } catch {
      /* Invalid or inaccessible saved state falls back to defaultChecked. */
    }
  }
  try {
    localStorage.setItem(
      key,
      JSON.stringify({
        checked: h.currentChecked,
        indeterminate: h.currentIndeterminate,
      }),
    );
  } catch {
    /* Storage may be blocked or full. */
  }
}
