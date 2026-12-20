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
export function selectables(host: ButtonGroupHost): HTMLElement[] {
  return host.buttons().filter((button) => !host.isLink(button));
}
/** Executes buttonValues for WarButtonGroup. */
export function buttonValues(host: ButtonGroupHost): unknown[] {
  return host.selectables().map((button) => host.buttonValue(button));
}
/** Executes indexOfValue for WarButtonGroup. */
export function indexOfValue(host: ButtonGroupHost, value: unknown): number {
  return host
    .buttons()
    .findIndex(
      (button) =>
        !host.isLink(button) && sameValue(host.buttonValue(button), value),
    );
}
/** Executes current for WarButtonGroup. */
export function current(host: ButtonGroupHost): unknown[] {
  if (host.mode === 'action') return [];
  return effective(host.selected, host.buttonValues(), host.limits().max);
}
/** Executes ordered for WarButtonGroup. */
export function ordered(
  host: ButtonGroupHost,
  list: readonly unknown[],
): unknown[] {
  return effective(list, host.buttonValues(), 0);
}
/** Computes selectedValues for WarButtonGroup. */
export function selectedValues(host: ButtonGroupHost): readonly unknown[] {
  return host.current();
}
