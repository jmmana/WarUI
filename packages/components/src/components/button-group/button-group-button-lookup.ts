import type { ButtonGroupHost } from './button-group-host.js';
import { formatButtonGroupBadge } from './button-group-i18n.js';
import type { WarButtonGroupAction } from './button-group-types.js';

/** Executes getDetailOf for WarButtonGroup. */
export function getDetailOf(
  host: ButtonGroupHost,
  button: HTMLElement,
): WarButtonGroupAction {
  return {
    value: host.buttonValue(button),
    index: host.buttons().indexOf(button),
    button,
  };
}

/** Executes focusButton for WarButtonGroup. */
export function focusButton(host: ButtonGroupHost, button: HTMLElement): void {
  button.shadowRoot?.querySelector<HTMLElement>('[part="base"]')?.focus();
}

/** Executes getButtonAt for WarButtonGroup. */
export function getButtonAt(
  host: ButtonGroupHost,
  event: Event,
): HTMLElement | undefined {
  const path = event.composedPath();
  return host.buttons().find((button) => path.includes(button));
}

/** Executes formatBadge for WarButtonGroup. */
export function formatBadge(
  host: ButtonGroupHost,
  button: HTMLElement,
): string | undefined {
  return formatButtonGroupBadge(button.getAttribute('badge'), host.badgeMax, {
    locale: host.effectiveLocale,
    numberFormat: host.numberFormat,
    numberingSystem: host.numberingSystem,
  });
}
