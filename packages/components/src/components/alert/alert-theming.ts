import { formatAlertDate, formatAlertNumber } from './format.js';
import { inspectAlertTokens, setTokens, severityTokenPackage, type WarAlertTheme } from './tokens.js';
import { resolvedName, type WarAlertBuiltinSeverity, type WarAlertSeverity } from './severity.js';
import { severityMessages } from './alert-constants.js';
import type { AlertHost } from './alert-host.js';
import './alert-visibility.js';

/** Executes applyBrandTokens for WarAlert. */
export function applyBrandTokens(host: AlertHost, theme: { [token: string]: string }): void {
  host.theme = theme;
}

/** Executes inspectTokens for WarAlert. */
export function getInspectTokens(host: AlertHost): { name: string; description: string; value: string }[] {
  return inspectAlertTokens(host);
}

/** Executes formatNumber for WarAlert. */
export function formatNumber(host: AlertHost, value: number, options?: Intl.NumberFormatOptions): string {
  return formatAlertNumber(value, host.locale, options);
}

/** Executes formatDate for WarAlert. */
export function formatDate(host: AlertHost, value: string): string {
  return formatAlertDate(value, host.locale, host.timeZone, host.calendar);
}

/** Computes locale for WarAlert. @exception default-path */
export function getLocale(host: AlertHost): string {
  return (
    host.closest('[lang]')?.getAttribute('lang') ??
    host.ownerDocument.documentElement.lang
  );
}

/** Executes syncTokens for WarAlert. @exception default-path */
export function syncTokens(host: AlertHost): void {
  const severity = host.effectiveSeverity;
  const mapped: WarAlertTheme = {};
  for (const [name, semantic] of Object.entries(host.tokenMap ?? {}))
    mapped[name] = semantic.startsWith('--') ? `var(${semantic})` : semantic;
  const own = host.severityTokens?.[severity];
  const next: WarAlertTheme = {
    ...mapped,
    ...host.theme,
    ...severityTokenPackage(severity, own),
  };
  for (const [key, value] of Object.entries(own ?? {}))
    next[`--war-alert-${key}`] = value;
  if (host.minTouchTarget > 0)
    next['touch-target'] = `${host.minTouchTarget}px`;
  if (!Object.keys(next).length && !host.appliedTokens.length) return;
  host.appliedTokens = setTokens(host, next, host.appliedTokens);
}

/** Executes partTestId for WarAlert. @exception default-path */
export function getPartTestId(host: AlertHost, suffix: string): string | undefined {
  return host.testId && !host.stripTestIds
    ? `${host.testId}-${suffix}`
    : undefined;
}

/** Computes effectiveSeverity for WarAlert. @exception default-path */
export function getEffectiveSeverity(host: AlertHost): string {
  return resolvedName(host.requestedSeverity);
}

/** Computes requestedSeverity for WarAlert. @exception default-path */
export function getRequestedSeverity(host: AlertHost): string | undefined {
  const local = typeof host.severity === 'string' ? host.severity.trim() : '';
  return (
    local || (host.inheritSeverity ? host.severityContext.value : undefined)
  );
}

/** Executes severityLabel for WarAlert. @exception default-path */
export function getSeverityLabel(host: AlertHost, name: string, definition: Readonly<WarAlertSeverity>,): string {
  return Object.hasOwn(severityMessages, name)
    ? host.localize.message(severityMessages[name as WarAlertBuiltinSeverity])
    : (definition.label ?? name);
}

/** Executes moreLabel for WarAlert. */
export function getMoreLabel(host: AlertHost): string {
  return host.showMoreLabel || host.localize.message('alertShowMore');
}

/** Executes lessLabel for WarAlert. */
export function getLessLabel(host: AlertHost): string {
  return host.showLessLabel || host.localize.message('alertShowLess');
}

/** Executes clamped for WarAlert. @exception default-path */
export function isClamped(host: AlertHost): boolean {
  return host.maxLines > 0 && !(host.expandable && host.expanded);
}
