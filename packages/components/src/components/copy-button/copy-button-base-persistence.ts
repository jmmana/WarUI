import {
  willUpdate,
  supported,
  checkSupport,
  computeSupportStatus,
  hydratePersisted,
  persistSettings,
  clearPersisted,
  isMacPlatform,
} from './copy-support-persistence.js';
import type { PropertyValues } from 'lit';
import { CopyLifecycleBase } from './copy-button-base-lifecycle.js';
import { getCopyButtonHost } from './copy-button-host.js';
import type { WarCopySupportStatus } from './copy-security.js';
import {
  shortcutAriaLabel,
  syncShortcut,
  safeEmit,
  emitInteraction,
  cancelClearTimer,
  scheduleClear,
  handleClearElapsed,
  performClipboardClear,
} from './copy-shortcut-clear.js';
import type {
  WarCopyInteractionDetail,
  WarCopyFormat,
  WarCopyResult,
} from './copy-button-types.js';
import {
  dismissConfirm,
  cancelConfirm,
  acceptConfirm,
  handleConfirmKey,
  openConfirmDialog,
} from './copy-confirm-dialog.js';
import {
  setMessages,
  effectiveLocale,
  resolvedDirection,
  isolate,
  setIsolate,
  formattedDate,
  formattedValue,
  sortItems,
  getCollator,
  t,
} from './copy-locale-formatting.js';
import { copyButtonMessages } from './copy-button-constants.js';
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
    return supported(getCopyButtonHost(this));
  }

  /**
   * Checks secure context, iframe embedding, `clipboard-write` permission
   * state and fallback availability. Safe to call in browsers that do not
   * support querying the `clipboard-write` permission.
   */
  checkSupport(): Promise<WarCopySupportStatus> {
    return checkSupport(getCopyButtonHost(this));
  }

  protected computeSupportStatus(): WarCopySupportStatus {
    return computeSupportStatus(getCopyButtonHost(this));
  }

  protected hydratePersisted(): void {
    hydratePersisted(getCopyButtonHost(this));
  }

  protected persistSettings(): void {
    persistSettings(getCopyButtonHost(this));
  }

  /** Removes persisted settings for `persistKey` from storage and restores defaults. */
  clearPersisted(): void {
    clearPersisted(getCopyButtonHost(this));
  }

  protected get isMacPlatform(): boolean {
    return isMacPlatform(getCopyButtonHost(this));
  }

  protected get shortcutAriaLabel(): string | undefined {
    return shortcutAriaLabel(getCopyButtonHost(this));
  }

  protected syncShortcut(): void {
    syncShortcut(getCopyButtonHost(this));
  }

  protected safeEmit<T>(
    name: string,
    detail: T,
    options?: { cancelable?: boolean },
  ): boolean {
    return safeEmit<T>(getCopyButtonHost(this), name, detail, options);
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
    cancelClearTimer(getCopyButtonHost(this));
  }

  protected scheduleClear(secretText: string): void {
    scheduleClear(getCopyButtonHost(this), secretText);
  }

  protected handleClearElapsed(): Promise<void> {
    return handleClearElapsed(getCopyButtonHost(this));
  }

  protected performClipboardClear(): Promise<void> {
    return performClipboardClear(getCopyButtonHost(this));
  }

  protected dismissConfirm(returnFocus = true): void {
    dismissConfirm(getCopyButtonHost(this), returnFocus);
  }

  protected readonly cancelConfirm = (): void =>
    cancelConfirm(getCopyButtonHost(this));

  protected readonly acceptConfirm = (): void =>
    acceptConfirm(getCopyButtonHost(this));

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
    return effectiveLocale(getCopyButtonHost(this));
  }

  /** Effective writing direction (`ltr` or `rtl`), supporting `dir`, `locale`, and inheritance. */
  get resolvedDirection(): 'ltr' | 'rtl' {
    return resolvedDirection(getCopyButtonHost(this));
  }

  /** Convenience getter/setter synced with `bidi` (`'isolate' | 'none'`). */
  get isolate(): boolean {
    return isolate(getCopyButtonHost(this));
  }

  set isolate(value: boolean) {
    setIsolate(getCopyButtonHost(this), value);
  }

  /** Formatted date derived from `date`, `dateFormat`, `calendar`, and `timeZone`. */
  get formattedDate(): string | undefined {
    return formattedDate(getCopyButtonHost(this));
  }

  /** Formatted value when currency, unit, numberFormat, numberingSystem, or date is configured. */
  get formattedValue(): string {
    return formattedValue(getCopyButtonHost(this));
  }

  /** Sorts a list of items using `Intl.Collator` for this button's active locale. */
  sortItems<T>(
    items: readonly T[],
    getText: (item: T) => string = (item) => String(item),
  ): T[] {
    return sortItems<T>(getCopyButtonHost(this), items, getText);
  }

  /** Returns an `Intl.Collator` configured for this button's active locale. */
  getCollator(options?: Intl.CollatorOptions): Intl.Collator {
    return getCollator(getCopyButtonHost(this), options);
  }

  protected t(key: string, values?: MessageValues): string {
    return t(getCopyButtonHost(this), key, values);
  }
}
