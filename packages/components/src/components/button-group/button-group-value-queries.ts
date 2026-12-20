import type { ButtonGroupHost } from './button-group-host.js';
import { limitsFor, sameValue, effective } from './group-selection.js';

/** Executes limits for WarButtonGroup. */
export function limits(host: ButtonGroupHost) {
  return limitsFor(host.mode, host.min, host.max, host.required);
}
/** Executes buttonValue for WarButtonGroup. */
export function buttonValue(
  host: ButtonGroupHost,
  button: HTMLElement,
): unknown {
  const value = (button as HTMLElement & { value?: unknown }).value;
  return value !== undefined && value !== null && value !== ''
    ? value
    : host.text(button);
}
/** Executes isLink for WarButtonGroup. */
export function isLink(host: ButtonGroupHost, button: HTMLElement): boolean {
  return button.hasAttribute('href');
}
/** Executes selectables for WarButtonGroup. */
export function getSelectables(host: ButtonGroupHost): HTMLElement[] {
  return host.buttons().filter((button) => !isLink(host, button));
}
/** Executes buttonValues for WarButtonGroup. */
export function getButtonValues(host: ButtonGroupHost): unknown[] {
  return getSelectables(host).map((button) => buttonValue(host, button));
}
/** Executes indexOfValue for WarButtonGroup. */
export function getIndexOfValue(host: ButtonGroupHost, value: unknown): number {
  return host
    .buttons()
    .findIndex(
      (button) =>
        !isLink(host, button) && sameValue(buttonValue(host, button), value),
    );
}
/** Executes current for WarButtonGroup. */
export function getCurrent(host: ButtonGroupHost): unknown[] {
  if (host.mode === 'action') return [];
  return effective(host.selected, getButtonValues(host), limits(host).max);
}
/** Executes ordered for WarButtonGroup. */
export function getOrdered(
  host: ButtonGroupHost,
  list: readonly unknown[],
): unknown[] {
  return effective(list, getButtonValues(host), 0);
}
/** Computes selectedValues for WarButtonGroup. */
export function selectedValues(host: ButtonGroupHost): readonly unknown[] {
  return host.current();
}
