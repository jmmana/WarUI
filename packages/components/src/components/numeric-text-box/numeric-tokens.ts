import { createNumericTheme, exportNumericTokens, scaleRatio } from './numeric-theme.js';
import type { NumericTextBoxHost } from './numeric-host.js';
import type * as Assist from './features/assist.js';

/** Executes describeChanges for WarNumericTextBox. */
export function formatChanges(host: NumericTextBoxHost, limit = 3): string {
  const show = (value: number | null) =>
    value === null ? host.getText('empty') : host.display(value);
  const parts = host.log
    .slice(-limit)
    .map((entry) => host.getText('change', { from: show(entry.from), to: show(entry.to) }));
  if (!parts.length) return host.getText('noChanges');
  return host.getText('changed', { value: parts.join(host.getText('then')) });
}

/** Computes changeSummary for WarNumericTextBox. */
export function changeSummary(host: NumericTextBoxHost): string {
  return host.describeChanges();
}

/** Executes describe for WarNumericTextBox. */
export function formatDescription(host: NumericTextBoxHost): string {
  const label = host.label || host.accessibleName;
  const value = host.value === null ? host.getText('empty') : host.display(host.value);
  const bounds = [
    typeof host.min === 'number' ? host.getText('minimum', { value: host.display(host.min) }) : '',
    typeof host.max === 'number' ? host.getText('maximum', { value: host.display(host.max) }) : '',
  ].filter(Boolean);
  return [label ? `${label}: ${value}` : value, ...bounds].join(', ');
}

/** The message for a broken link; a field is only linked once the feature has run. */
export function getLinkMessage(host: NumericTextBoxHost): string {
  return host.feature<typeof Assist>('assist')?.getLinkMessage(host) ?? '';
}

/** Computes errors for WarNumericTextBox. */
export function errors(host: NumericTextBoxHost): { name: string; message: string }[] {
  const message = host.validationMessage();
  return message ? [{ name: host.name || host.label, message }] : [];
}

/** Executes focusFirstError for WarNumericTextBox. */
export function focusFirstError(host: NumericTextBoxHost): boolean {
  if (!host.invalid) return false;
  host.focus();
  return true;
}

/** Computes effectiveTheme for WarNumericTextBox. */
export function effectiveTheme(host: NumericTextBoxHost): string {
  return (
    host.theme ||
    host.closest('[data-theme]')?.getAttribute('data-theme') ||
    'auto'
  );
}

/** Computes activeTokens for WarNumericTextBox. */
export function activeTokens(host: NumericTextBoxHost): Record<string, string> {
  const scale = host.colorScale
    ? scaleRatio(
        host.value,
        host.min,
        host.max,
        host.colorScale === 'diverging',
      )
    : 0;
  const diverging =
    host.colorScale === 'diverging' &&
    host.value !== null &&
    typeof host.min === 'number' &&
    typeof host.max === 'number' &&
    host.value < (host.min + host.max) / 2;
  return {
    ...(host.brand ? createNumericTheme(host.brand) : {}),
    ...(host.colorScale
      ? {
          'scale-color': `var(--war-color-${diverging ? 'danger' : host.colorScale === 'diverging' ? 'success' : host.palette}, Highlight)`,
          'scale-mix': `${Math.round(scale * 35)}%`,
        }
      : {}),
    ...(host.fontScale !== 1 ? { 'font-scale': String(host.fontScale) } : {}),
    ...host.tokens,
  };
}

/** Executes exportTokens for WarNumericTextBox. */
export function exportTokens(host: NumericTextBoxHost, selector = ':root'): string {
  return exportNumericTokens(host.activeTokens, selector);
}

/** Computes stateName for WarNumericTextBox. */
export function stateName(host: NumericTextBoxHost): string {
  return host.disabled
    ? 'disabled'
    : host.readonly || host.plaintext
      ? 'readonly'
      : host.invalid
        ? 'invalid'
        : host.warning
          ? 'warning'
          : host.focused
            ? 'focused'
            : 'idle';
}

export {
  syncLink as watchLink,
} from './features/assist.js';

// Former names, kept for deep imports.
export { formatChanges as describeChanges, formatDescription as describe, getLinkMessage as linkMessage };
