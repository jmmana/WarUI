import { willUpdate, getSupported, isSupport, applyPersistedClear } from './copy-support-persistence.js';
import type { PropertyValues } from 'lit';
import { getCopyButtonHost } from './copy-button-host.js';
import type { WarCopySupportStatus } from './copy-security.js';
import { emitSafeEvent } from './copy-shortcut-clear.js';
import { handleConfirmDismiss, handleConfirmCancel, handleConfirmAccept, handleConfirmKey } from './copy-confirm-dialog.js';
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

  /** Removes persisted settings for `persistKey` from storage and restores defaults. */
  clearPersisted(): void {
    applyPersistedClear(getCopyButtonHost(this));
  }

  protected safeEmit<T>(
    name: string,
    detail: T,
    options?: { cancelable?: boolean },
  ): boolean {
    return emitSafeEvent<T>(getCopyButtonHost(this), name, detail, options);
  }

  protected dismissConfirm(returnFocus = true): void {
    handleConfirmDismiss(getCopyButtonHost(this), returnFocus);
  }

  protected readonly cancelConfirm = (): void =>
    handleConfirmCancel(getCopyButtonHost(this));

  protected readonly acceptConfirm = (): void =>
    handleConfirmAccept(getCopyButtonHost(this));

  protected readonly handleConfirmKey = (event: KeyboardEvent): void =>
    handleConfirmKey(getCopyButtonHost(this), event);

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
