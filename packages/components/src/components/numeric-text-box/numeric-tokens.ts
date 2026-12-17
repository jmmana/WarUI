import { createNumericTheme, exportNumericTokens, scaleRatio } from './numeric-theme.js';
import type { NumericTextBoxHost } from './numeric-host.js';
import type { WarNumericTextBox } from './war-numeric-text-box.js';

/** Executes describeChanges for WarNumericTextBox. */
export function describeChanges(host: NumericTextBoxHost, limit = 3): string {
  const show = (value: number | null) =>
    value === null ? 'empty' : host.display(value);
  const parts = host.log
    .slice(-limit)
    .map((entry) => `from ${show(entry.from)} to ${show(entry.to)}`);
  if (!parts.length) return 'No changes yet.';
  return `Changed ${parts.join(', then ')}.`;
}

/** Computes changeSummary for WarNumericTextBox. */
export function changeSummary(host: NumericTextBoxHost): string {
  return host.describeChanges();
}

/** Executes describe for WarNumericTextBox. */
export function describe(host: NumericTextBoxHost): string {
  const label = host.label || host.accessibleName;
  const value = host.value === null ? 'empty' : host.display(host.value);
  const bounds = [
    typeof host.min === 'number' ? `minimum ${host.display(host.min)}` : '',
    typeof host.max === 'number' ? `maximum ${host.display(host.max)}` : '',
  ].filter(Boolean);
  return [label ? `${label}: ${value}` : value, ...bounds].join(', ');
}

/** Executes watchLink for WarNumericTextBox. */
export function watchLink(host: NumericTextBoxHost): void {
  const root = host.getRootNode() as Document | ShadowRoot;
  const other = host.link ? (root.getElementById?.(host.link) ?? null) : null;
  if (other === host.linked) return;
  host.unlink?.();
  host.linked = other;
  if (!other) return;
  const refresh = () => host.requestUpdate();
  other.addEventListener('war-change', refresh);
  host.unlink = () => other.removeEventListener('war-change', refresh);
}

/** Executes linkMessage for WarNumericTextBox. */
export function linkMessage(host: NumericTextBoxHost): string {
  const other = host.linked as WarNumericTextBox | null;
  const mine = host.value;
  if (!host.dependsOn || !other || mine === null || other.value === null)
    return '';
  const theirs = other.value;
  const ok = {
    gt: mine > theirs,
    gte: mine >= theirs,
    lt: mine < theirs,
    lte: mine <= theirs,
    eq: mine === theirs,
  }[host.dependsOn];
  return ok
    ? ''
    : host.text(
        'link',
        `Must be ${host.dependsOn} ${other.label || host.link}.`,
      );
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
