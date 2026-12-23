import { dataViewFeatures as F } from './features.js';
import { handlePartCall, loadFeatureAnswer } from './data-view-feature-calls.js';
import { display } from './data-view-constants.js';
import { parseValue, getMessageKeys, openShortcutHelp, getActiveItem, applyAnnouncement, getColumnCount } from './data-view-lazy-groups-view-state.js';
import { getDataViewHost } from './data-view-host.js';
import type {
  WarDataViewKey,
  WarDataViewItem,
  WarDataViewRowColumn,
} from './types.js';
import { DataViewEditingExportBase } from './data-view-base-editing-export.js';

/** Holds the styles, theme, density, row props, locale, message and announcement handling of the data view. */
export class DataViewThemeLocaleBase extends DataViewEditingExportBase {
  adoptStyles(target: ShadowRoot): number {
    return F.adoptStyles?.(getDataViewHost(this), target) ?? 0;
  }

  mountOverlay(overlay: HTMLElement): HTMLElement {
    return F.portalTarget?.(getDataViewHost(this), overlay) ?? overlay;
  }

  setTheme(
    mode: 'light' | 'dark' | 'auto' | 'high-contrast',
    options?: { persist?: boolean },
  ): void {
    handlePartCall(getDataViewHost(this), 'look', 'setTheme', undefined as void, mode, options);
  }

  setDensity(density: 'compact' | 'standard' | 'comfortable'): void {
    handlePartCall(getDataViewHost(this), 'look', 'setDensity', undefined as void, density);
  }

  getRowProps(key: WarDataViewKey, user?: Record<string, unknown>) {
    return F.getRowProps?.(getDataViewHost(this), key, user) ?? {};
  }

  getCellProps(column: string, user?: Record<string, unknown>) {
    return F.getCellProps?.(getDataViewHost(this), column, user) ?? {};
  }

  getHeaderProps(column: string, user?: Record<string, unknown>) {
    return F.getHeaderProps?.(getDataViewHost(this), column, user) ?? {};
  }

  auditLayers(): { styles: number; unlayered: number; important: number } {
    return F.auditLayers?.(getDataViewHost(this)) ?? { styles: 0, unlayered: 0, important: 0 };
  }

  refreshStyles(): void {
    handlePartCall(getDataViewHost(this), 'look', 'refreshStyles', undefined as void);
  }

  getResolvedTheme(): string {
    return F.resolveTheme?.(getDataViewHost(this)) ?? 'light';
  }

  getTokenValue(name: string): string {
    return F.getTokenValue?.(getDataViewHost(this), name) ?? '';
  }

  getMessage(key: string, params?: Record<string, unknown>): string {
    return F.getMessage?.(getDataViewHost(this) as never, key, params) ?? key;
  }

  setLocale(tag: string): Promise<string> {
    const host = getDataViewHost(this);
    const run = () => F.setLocale?.(host as never, tag);
    return run() ?? loadFeatureAnswer(host, 'look', run, tag);
  }

  get resolvedLocale(): string {
    return F.getResolvedLocale?.(getDataViewHost(this) as never) ?? 'en-US';
  }

  formatMessage(template: string, params?: Record<string, unknown>): string {
    return F.formatMessage?.(template, params, this.resolvedLocale) ?? template;
  }

  /** Display text of one cell, locale-formatted when the column asks for it. */
  cellValue(item: WarDataViewItem, column: WarDataViewRowColumn): unknown {
    const host = getDataViewHost(this);
    if (host.a11y && host.a11y.bidiIsolation !== false && F.bidiCell)
      return F.bidiCell(host, item, column);
    const plain = column.format
      ? F.formatValue?.(host as never, item, column)
      : undefined;
    return plain ?? display(item[column.field]);
  }

  /** Direction in use: dir, or for dir="auto" the resolved locale direction. */
  get resolvedDir(): 'ltr' | 'rtl' {
    return F.resolveDir?.(getDataViewHost(this)) ?? 'ltr';
  }

  /** Parses locale-formatted facet input; failures fire war-validation-error. */
  parseValue(
    kind: 'number' | 'date',
    text: string,
    options?: { strict?: boolean },
  ): { ok: boolean; value?: number | string; error?: string } {
    return parseValue(getDataViewHost(this), kind, text, options);
  }

  /** The keys `messages` can translate. Answers `[]` until the locale code is here (`locale` or `messages` bring it). */
  getMessageKeys(): string[] {
    return getMessageKeys();
  }

  openShortcutHelp(): void {
    openShortcutHelp(getDataViewHost(this));
  }

  getActiveItem(): WarDataViewItem | undefined {
    return getActiveItem(getDataViewHost(this));
  }

  announce(
    message: string,
    politeness: 'polite' | 'assertive' = 'polite',
  ): void {
    applyAnnouncement(getDataViewHost(this), message, politeness);
  }

  getColumnCount(): number {
    return getColumnCount(getDataViewHost(this));
  }
}
