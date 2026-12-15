/**
 * Tri-state activation cycle.
 * Roadmap IDs: CHEC-A01-F09.
 */
import type { WarCheckbox } from '../war-checkbox.js';
import type { CheckboxInternals } from './internals.js';

/** The state the next activation moves to. */
export function next(host: WarCheckbox): {
  checked: boolean;
  indeterminate: boolean;
} {
  const h = host as unknown as CheckboxInternals;
  const allowed = h.cycleOrder
    .split(/[ ,]+/)
    .filter((state) =>
      ['unchecked', 'indeterminate', 'checked'].includes(state),
    );
  const order = allowed.length
    ? [...new Set(allowed)]
    : ['unchecked', 'indeterminate', 'checked'];
  const current = h.indeterminate
    ? 'indeterminate'
    : h.checked
      ? 'checked'
      : 'unchecked';
  const step =
    order[(order.indexOf(current) + 1 + order.length) % order.length] ??
    'checked';
  return {
    checked: step === 'checked',
    indeterminate: step === 'indeterminate',
  };
}
