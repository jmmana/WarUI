import { applySpinnerBinding, type WarSpinnerBinding } from './framework.js';
import type { WarSpinner } from './war-spinner.js';

export interface WarSpinnerTestState {
  spinning: boolean;
  active: boolean;
  loading: boolean;
  determinate: boolean;
  value: number;
  size: string;
  variant: string;
  mode: string;
  role: string | null;
  ariaLabel: string | null;
  ariaBusy: string | null;
}

/** Applies a public model onto a `<war-spinner>` and waits for update completion. */
export async function setSpinnerData(
  element: WarSpinner,
  model: WarSpinnerBinding,
): Promise<void> {
  applySpinnerBinding(element, model);
  await element.updateComplete;
}

/** Reads the public, accessible state of a `<war-spinner>` element. */
export function readSpinner(element: WarSpinner): WarSpinnerTestState {
  const snapshot = element.getState();
  return {
    spinning: snapshot.spinning,
    active: element.active,
    loading: element.loading,
    determinate: snapshot.determinate,
    value: element.value,
    size: element.size,
    variant: snapshot.variant,
    mode: snapshot.mode,
    role: element.getAttribute('role'),
    ariaLabel: element.getAttribute('aria-label'),
    ariaBusy: element.getAttribute('aria-busy'),
  };
}

/** Triggers the public cancel button if visible and returns whether `war-cancel` fired. */
export function cancelSpinner(element: WarSpinner): boolean {
  let cancelled = false;
  const onCancel = (): void => {
    cancelled = true;
  };
  element.addEventListener('war-cancel', onCancel);
  try {
    element.shadowRoot
      ?.querySelector<HTMLButtonElement>('[part~="cancel"]')
      ?.click();
    return cancelled;
  } finally {
    element.removeEventListener('war-cancel', onCancel);
  }
}
