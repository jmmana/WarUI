import type { DataViewHost } from './data-view-host.js';
import { dataViewFeatures as F } from './features.js';
import { applyFeatureCall, loadFeatureAnswer } from './data-view-feature-calls.js';
import type {
  WarDataViewKey,
  WarDataViewItem,
  WarDataViewRowColumn,
} from './types.js';
import { display } from './data-view-constants.js';

/** Executes adoptStyles for WarDataView. */
export function adoptStyles(host: DataViewHost, target: ShadowRoot): number {
  return F.adoptStyles?.(host, target) ?? 0;
}
/** Executes mountOverlay for WarDataView. */
export function mountOverlay(
  host: DataViewHost,
  overlay: HTMLElement,
): HTMLElement {
  return F.portalTarget?.(host, overlay) ?? overlay;
}
/** Executes setTheme for WarDataView. */
export function setTheme(
  host: DataViewHost,
  mode: 'light' | 'dark' | 'auto' | 'high-contrast',
  options?: { persist?: boolean },
): void {
  const run = () => F.setTheme?.(host, mode, options);
  if (F.setTheme) run();
  else applyFeatureCall(host, 'theme', run, undefined);
}
/** Executes setDensity for WarDataView. */
export function setDensity(
  host: DataViewHost,
  density: 'compact' | 'standard' | 'comfortable',
): void {
  const run = () => F.setDensity?.(host, density);
  if (F.setDensity) run();
  else applyFeatureCall(host, 'theme', run, undefined);
}
/** Executes getRowProps for WarDataView. */
export function getRowProps(
  host: DataViewHost,
  key: WarDataViewKey,
  user?: Record<string, unknown>,
) {
  return F.getRowProps?.(host, key, user) ?? {};
}
/** Executes getCellProps for WarDataView. */
export function getCellProps(
  host: DataViewHost,
  column: string,
  user?: Record<string, unknown>,
) {
  return F.getCellProps?.(host, column, user) ?? {};
}
/** Executes getHeaderProps for WarDataView. */
export function getHeaderProps(
  host: DataViewHost,
  column: string,
  user?: Record<string, unknown>,
) {
  return F.getHeaderProps?.(host, column, user) ?? {};
}
/** Executes auditLayers for WarDataView. */
export function auditLayers(host: DataViewHost): {
  styles: number;
  unlayered: number;
  important: number;
} {
  return F.auditLayers?.(host) ?? { styles: 0, unlayered: 0, important: 0 };
}
/** Executes refreshStyles for WarDataView. */
export function refreshStyles(host: DataViewHost): void {
  const run = () => F.refreshStyles?.(host);
  if (F.refreshStyles) run();
  else applyFeatureCall(host, 'theme', run, undefined);
}
/** Executes getResolvedTheme for WarDataView. */
export function getResolvedTheme(host: DataViewHost): string {
  return F.resolveTheme?.(host) ?? 'light';
}
/** Executes getTokenValue for WarDataView. */
export function getTokenValue(host: DataViewHost, name: string): string {
  return F.getTokenValue?.(host, name) ?? '';
}
/** Executes getMessage for WarDataView. */
export function getMessage(
  host: DataViewHost,
  key: string,
  params?: Record<string, unknown>,
): string {
  return F.getMessage?.(host as never, key, params) ?? key;
}
/** Executes setLocale for WarDataView. */
export function setLocale(host: DataViewHost, tag: string): Promise<string> {
  const run = () => F.setLocale?.(host as never, tag);
  return run() ?? loadFeatureAnswer(host, 'locale', run, tag);
}
/** Computes resolvedLocale for WarDataView. */
export function resolvedLocale(host: DataViewHost): string {
  return F.getResolvedLocale?.(host as never) ?? 'en-US';
}
/** Executes formatMessage for WarDataView. */
export function formatMessage(
  host: DataViewHost,
  template: string,
  params?: Record<string, unknown>,
): string {
  return F.formatMessage?.(template, params, host.resolvedLocale) ?? template;
}
/** Executes cellValue for WarDataView. */
export function cellValue(
  host: DataViewHost,
  item: WarDataViewItem,
  column: WarDataViewRowColumn,
): unknown {
  if (host.a11y && host.a11y.bidiIsolation !== false && F.bidiCell)
    return F.bidiCell(host, item, column);
  return column.format
    ? (F.formatValue?.(host as never, item, column) ??
        display(item[column.field]))
    : display(item[column.field]);
}
/** Computes resolvedDir for WarDataView. */
export function resolvedDir(host: DataViewHost): 'ltr' | 'rtl' {
  return F.resolveDir?.(host) ?? 'ltr';
}
