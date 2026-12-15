/**
 * Optional validation feedback: success message and the validation summary entry.
 * Roadmap IDs: CHEC-A06-F09, CHEC-A06-F12.
 */
import { html, nothing } from 'lit';
import type { WarCheckbox } from '../war-checkbox.js';
import type { CheckboxInternals } from './internals.js';

export function render(host: WarCheckbox) {
  const h = host as unknown as CheckboxInternals;
  return h.showValid &&
    h.validationAttempted &&
    h.computeValidity().valid &&
    h.validMessage
    ? html`<span part="valid">${h.validMessage}</span>`
    : nothing;
}

export function summary(host: WarCheckbox): void {
  const h = host as unknown as CheckboxInternals;
  const target = h.validationSummary;
  if (!target) return;
  const message = h.displayedErrorMessage();
  if (!h.invalid && !message) {
    if (target.dataset['warCheckboxSummary'] === h.labelId) {
      target.textContent = '';
      delete target.dataset['warCheckboxSummary'];
      target.removeAttribute('aria-live');
    }
    return;
  }
  target.dataset['warCheckboxSummary'] = h.labelId;
  target.setAttribute('aria-live', 'polite');
  target.tabIndex = 0;
  target.textContent = `${h.label || h.localize.message('checkboxLabel')}: ${message}`;
  target.onclick = () => h.focus();
}
