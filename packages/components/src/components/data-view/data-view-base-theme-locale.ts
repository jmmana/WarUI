import { adoptStyles, mountOverlay, setTheme, setDensity, getRowProps, getCellProps, getHeaderProps, auditLayers, refreshStyles, getResolvedTheme, getTokenValue, getMessage, setLocale, resolvedLocale, formatMessage, cellValue, resolvedDir } from './data-view-styles-theme-locale.js';
import { parseValue, getMessageKeys, openShortcutHelp, getActiveItem, announce, getColumnCount } from './data-view-lazy-groups-view-state.js';
import { getDataViewHost } from './data-view-host.js';
import { key } from './data-view-masonry-strip-index.js';
import type {
  WarDataViewKey,
  WarDataViewItem,
  WarDataViewRowColumn,
} from './types.js';
import { error } from './data-view-sort-data-state.js';
import { DataViewEditingExportBase } from './data-view-base-editing-export.js';

/** Holds the styles, theme, density, row props, locale, message and announcement handling of the data view. */
export class DataViewThemeLocaleBase extends DataViewEditingExportBase {
  adoptStyles(target: ShadowRoot): number {
    return adoptStyles(getDataViewHost(this), target);
  }

  mountOverlay(overlay: HTMLElement): HTMLElement {
    return mountOverlay(getDataViewHost(this), overlay);
  }

  setTheme(
    mode: 'light' | 'dark' | 'auto' | 'high-contrast',
    options?: { persist?: boolean },
  ): void {
    setTheme(getDataViewHost(this), mode, options);
  }

  setDensity(density: 'compact' | 'standard' | 'comfortable'): void {
    setDensity(getDataViewHost(this), density);
  }

  getRowProps(key: WarDataViewKey, user?: Record<string, unknown>) {
    return getRowProps(getDataViewHost(this), key, user);
  }

  getCellProps(column: string, user?: Record<string, unknown>) {
    return getCellProps(getDataViewHost(this), column, user);
  }

  getHeaderProps(column: string, user?: Record<string, unknown>) {
    return getHeaderProps(getDataViewHost(this), column, user);
  }

  auditLayers(): { styles: number; unlayered: number; important: number } {
    return auditLayers(getDataViewHost(this));
  }

  refreshStyles(): void {
    refreshStyles(getDataViewHost(this));
  }

  getResolvedTheme(): string {
    return getResolvedTheme(getDataViewHost(this));
  }

  getTokenValue(name: string): string {
    return getTokenValue(getDataViewHost(this), name);
  }

  getMessage(key: string, params?: Record<string, unknown>): string {
    return getMessage(getDataViewHost(this), key, params);
  }

  setLocale(tag: string): Promise<string> {
    return setLocale(getDataViewHost(this), tag);
  }

  get resolvedLocale(): string {
    return resolvedLocale(getDataViewHost(this));
  }

  formatMessage(template: string, params?: Record<string, unknown>): string {
    return formatMessage(getDataViewHost(this), template, params);
  }

  /** Display text of one cell, locale-formatted when the column asks for it. */
  cellValue(item: WarDataViewItem, column: WarDataViewRowColumn): unknown {
    return cellValue(getDataViewHost(this), item, column);
  }

  /** Direction in use: dir, or for dir="auto" the resolved locale direction. */
  get resolvedDir(): 'ltr' | 'rtl' {
    return resolvedDir(getDataViewHost(this));
  }

  /** Parses locale-formatted facet input; failures fire war-validation-error. */
  parseValue(
    kind: 'number' | 'date',
    text: string,
    options?: { strict?: boolean },
  ): { ok: boolean; value?: number | string; error?: string } {
    return parseValue(getDataViewHost(this), kind, text, options);
  }

  getMessageKeys(): string[] {
    return getMessageKeys(getDataViewHost(this));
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
    announce(getDataViewHost(this), message, politeness);
  }

  getColumnCount(): number {
    return getColumnCount(getDataViewHost(this));
  }
}
