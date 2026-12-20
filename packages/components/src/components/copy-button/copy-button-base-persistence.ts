import {
  willUpdate,
  getSupported,
  isSupport,
  computeSupportStatus,
  getHydratePersisted,
  getPersistSettings,
  getClearPersisted,
  isMacPlatform,
} from './copy-support-persistence.js';
import type { PropertyValues } from 'lit';
import { getCopyButtonHost } from './copy-button-host.js';
import type { WarCopySupportStatus } from './copy-security.js';
import {
  getShortcutAriaLabel,
  syncShortcut,
  getSafeEmit,
  emitInteraction,
  getCancelClearTimer,
  getScheduleClear,
  handleClearElapsed,
  getPerformClipboardClear,
} from './copy-shortcut-clear.js';
import type {
  WarCopyInteractionDetail,
  WarCopyFormat,
  WarCopyResult,
} from './copy-button-types.js';
import {
  getDismissConfirm,
  getCancelConfirm,
  getAcceptConfirm,
  handleConfirmKey,
  openConfirmDialog,
} from './copy-confirm-dialog.js';
import { getEffectiveLocale, getResolvedDirection, getIsolate, setIsolate, getFormattedDate, getFormattedValue, getSortItems, getCollator, getT } from './copy-locale-formatting.js';
import type { MessageValues } from '@warlockcode/warui-core';
import type { WarCopyButton } from './war-copy-button.js';
import { CopyDiagnosticsBase } from './copy-button-base-diagnostics.js';

/** Holds the support check, persisted settings, shortcut, clear timer, confirm dialog and locale handling of the copy button. */
export class CopyPersistenceBase extends CopyDiagnosticsBase {
  protected override willUpdate(changed: PropertyValues<WarCopyButton>): void {
    willUpdate(getCopyButtonHost(this), changed);
  }

  /**
   * True when at least one clipboard path (modern Clipboard API in a secure
   * context, an injected `clipboard`, or an enabled selection fallback) is
   * available in the current environment.
   */
  get supported(): boolean {
    return getSupported(getCopyButtonHost(this));
  }

  /**
   * Checks secure context, iframe embedding, `clipboard-write` permission
   * state and fallback availability. Safe to call in browsers that do not
   * support querying the `clipboard-write` permission.
   */
  checkSupport(): Promise<WarCopySupportStatus> {
    return isSupport(getCopyButtonHost(this));
  }

  protected computeSupportStatus(): WarCopySupportStatus {
    return computeSupportStatus(getCopyButtonHost(this));
  }

  protected hydratePersisted(): void {
    getHydratePersisted(getCopyButtonHost(this));
  }

  protected persistSettings(): void {
    getPersistSettings(getCopyButtonHost(this));
  }

  /** Removes persisted settings for `persistKey` from storage and restores defaults. */
  clearPersisted(): void {
    getClearPersisted(getCopyButtonHost(this));
  }

  protected get isMacPlatform(): boolean {
    return isMacPlatform(getCopyButtonHost(this));
  }

  protected get shortcutAriaLabel(): string | undefined {
    return getShortcutAriaLabel(getCopyButtonHost(this));
  }

  protected syncShortcut(): void {
    syncShortcut(getCopyButtonHost(this));
  }

  protected safeEmit<T>(
    name: string,
    detail: T,
    options?: { cancelable?: boolean },
  ): boolean {
    return getSafeEmit<T>(getCopyButtonHost(this), name, detail, options);
  }

  protected emitInteraction(
    info: Omit<
      WarCopyInteractionDetail,
      'format' | 'sensitive' | 'sequence' | 'timestamp'
    > & { format?: WarCopyFormat; sensitive?: boolean },
  ): void {
    emitInteraction(getCopyButtonHost(this), info);
  }

  protected cancelClearTimer(): void {
    getCancelClearTimer(getCopyButtonHost(this));
  }

  protected scheduleClear(secretText: string): void {
    getScheduleClear(getCopyButtonHost(this), secretText);
  }

  protected handleClearElapsed(): Promise<void> {
    return handleClearElapsed(getCopyButtonHost(this));
  }

  protected performClipboardClear(): Promise<void> {
    return getPerformClipboardClear(getCopyButtonHost(this));
  }

  protected dismissConfirm(returnFocus = true): void {
    getDismissConfirm(getCopyButtonHost(this), returnFocus);
  }

  protected readonly cancelConfirm = (): void =>
    getCancelConfirm(getCopyButtonHost(this));

  protected readonly acceptConfirm = (): void =>
    getAcceptConfirm(getCopyButtonHost(this));

  protected readonly handleConfirmKey = (event: KeyboardEvent): void =>
    handleConfirmKey(getCopyButtonHost(this), event);

  protected openConfirmDialog(
    prompt: string,
    runNow: () => Promise<WarCopyResult>,
  ): Promise<WarCopyResult> {
    return openConfirmDialog(getCopyButtonHost(this), prompt, runNow);
  }

  /** Effective BCP 47 locale: `locale` when valid, else `lang` / page locale. */
  get effectiveLocale(): string {
    return getEffectiveLocale(getCopyButtonHost(this));
  }

  /** Effective writing direction (`ltr` or `rtl`), supporting `dir`, `locale`, and inheritance. */
  get resolvedDirection(): 'ltr' | 'rtl' {
    return getResolvedDirection(getCopyButtonHost(this));
  }

  /** Convenience getter/setter synced with `bidi` (`'isolate' | 'none'`). */
  get isolate(): boolean {
    return getIsolate(getCopyButtonHost(this));
  }

  set isolate(value: boolean) {
    setIsolate(getCopyButtonHost(this), value);
  }

  /** Formatted date derived from `date`, `dateFormat`, `calendar`, and `timeZone`. */
  get formattedDate(): string | undefined {
    return getFormattedDate(getCopyButtonHost(this));
  }

  /** Formatted value when currency, unit, numberFormat, numberingSystem, or date is configured. */
  get formattedValue(): string {
    return getFormattedValue(getCopyButtonHost(this));
  }

  /** Sorts a list of items using `Intl.Collator` for this button's active locale. */
  sortItems<T>(
    items: readonly T[],
    getText: (item: T) => string = (item) => String(item),
  ): T[] {
    return getSortItems<T>(getCopyButtonHost(this), items, getText);
  }

  /** Returns an `Intl.Collator` configured for this button's active locale. */
  getCollator(options?: Intl.CollatorOptions): Intl.Collator {
    return getCollator(getCopyButtonHost(this), options);
  }

  protected t(key: string, values?: MessageValues): string {
    return getT(getCopyButtonHost(this), key, values);
  }
}
