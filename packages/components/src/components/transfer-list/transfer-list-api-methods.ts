import { type TransferKey } from './transfer-model.js';
import { transferTokenInventory, type WarTransferTokenOverrides } from './transfer-theme.js';
import { type TransferResult } from './transfer-types.js';
import { type TransferTestIdPart, type TransferApi } from './transfer-api-types.js';
import { getWarTransferListHost } from './transfer-host.js';
import { applyUndo, applyRedo, applyBeginTransaction, applyCommitTransaction, applyBatchTransaction, getHistory, applyClearHistory } from './transfer-history-actions.js';
import { applySaveState, applyClearState, applyRestoreState } from './transfer-persist.js';
import { getComputedTokens, setTokens, applyResetTokens, getActiveStyles } from './transfer-theme-sync.js';
import { applyMoveWithin } from './transfer-api-actions.js';
import { applyRefresh, getState, setState } from './transfer-api-state.js';
import { getApi, getTestId } from './transfer-api-object.js';
import { formResetCallback, formDisabledCallback } from './transfer-form-sync.js';
import { focusItem } from './transfer-focus.js';
import { applyMoveGroup } from './transfer-move-group.js';
import { TransferListFormMethods } from './transfer-list-form-methods.js';

/** Public theming, programmatic API and keyboard-focus methods. */
export class TransferListApiMethods extends TransferListFormMethods {
  get canRedo(): boolean {
    return this.hist.canRedo;
  }
  undo(): boolean {
    return applyUndo(getWarTransferListHost(this));
  }
  redo(): boolean {
    return applyRedo(getWarTransferListHost(this));
  }
  beginTransaction(): void {
    return applyBeginTransaction(getWarTransferListHost(this));
  }
  commitTransaction(label = 'transaction'): void {
    return applyCommitTransaction(getWarTransferListHost(this), label);
  }
  /** Runs `fn` as one undo step. */
  transaction(fn: () => void, label = 'transaction'): void {
    return applyBatchTransaction(getWarTransferListHost(this), fn, label);
  }
  getHistory(): {
    past: Array<{ label: string; time: number }>;
    future: Array<{ label: string; time: number }>;
  } & Record<string, unknown> {
    return getHistory(getWarTransferListHost(this));
  }
  clearHistory(): void {
    return applyClearHistory(getWarTransferListHost(this));
  }
  /** Writes the persisted state to the storage adapter. */
  async saveState(): Promise<boolean> {
    return applySaveState(getWarTransferListHost(this));
  }
  async clearState(): Promise<void> {
    return applyClearState(getWarTransferListHost(this));
  }
  /** Reads the persisted state and applies it; resolves false when none applies. */
  async restoreState(): Promise<boolean> {
    return applyRestoreState(getWarTransferListHost(this));
  }

  /** The theme in effect: the option, else the nearest ancestor scope. */
  get resolvedTheme(): string | undefined {
    const own = this.theme;
    let theme: string | undefined =
      own && own !== 'inherit'
        ? own
        : (this.parentElement
            ?.closest('[data-war-theme]')
            ?.getAttribute('data-war-theme') ?? undefined);
    if (theme === 'auto')
      theme =
        typeof matchMedia === 'function' &&
        matchMedia('(prefers-color-scheme: dark)').matches
          ? 'dark'
          : 'light';
    return theme;
  }
  /** The documented tokens with their current computed values. */
  getComputedTokens(): Array<{
    name: string;
    value: string;
    fallback: string;
    global: string;
  }> {
    return getComputedTokens(getWarTransferListHost(this));
  }
  static get tokenInventory(): typeof transferTokenInventory {
    return transferTokenInventory;
  }
  /** Sets instance-scoped token overrides. */
  setTokens(tokens: WarTransferTokenOverrides): void {
    return setTokens(getWarTransferListHost(this), tokens);
  }
  resetTokens(): void {
    return applyResetTokens(getWarTransferListHost(this));
  }
  /** The stylesheets currently in effect (the structural one when unstyled). */
  getActiveStyles(): string[] {
    return getActiveStyles(getWarTransferListHost(this));
  }
  /** Reorders keys inside their list. */
  moveWithin(ids: readonly TransferKey[], index: number): boolean {
    return applyMoveWithin(getWarTransferListHost(this), ids, index);
  }
  /** Reloads derived state after the data changed outside the element. */
  async refresh(
    o: {
      preserveSelection?: boolean;
      preserveScroll?: boolean;
      reload?: boolean;
    } = {},
  ): Promise<void> {
    return applyRefresh(getWarTransferListHost(this), o);
  }
  /** A JSON-safe snapshot of the value, selection, filters and scroll. */
  getState(): Record<string, unknown> {
    return getState(getWarTransferListHost(this));
  }
  /** Applies part of a snapshot in one render and one state event. */
  setState(
    partial: Record<string, unknown>,
    o: { silent?: boolean; merge?: boolean } = {},
  ): void {
    return setState(getWarTransferListHost(this), partial, o);
  }
  /** The imperative handle: one stable object per element. */
  getApi(): TransferApi {
    return getApi(getWarTransferListHost(this));
  }

  /** The stable data-testid of one part (or of one item when a key is given). */
  getTestId(
    part: TransferTestIdPart | 'item',
    key?: TransferKey,
    side = 'source',
  ): string {
    return getTestId(getWarTransferListHost(this), part, key, side);
  }
  formResetCallback(): void {
    return formResetCallback(getWarTransferListHost(this));
  }
  formDisabledCallback(disabled: boolean): void {
    return formDisabledCallback(getWarTransferListHost(this), disabled);
  }
  /** Moves the roving focus to one item. */
  focusItem(side: string, key: TransferKey): boolean {
    return focusItem(getWarTransferListHost(this), side, key);
  }
  /** True when motion is reduced by the property or the system. */
  get reducedMotionActive(): boolean {
    if (this.reducedMotion === 'always') return true;
    if (this.reducedMotion === 'never') return false;
    return (
      typeof matchMedia === 'function' &&
      matchMedia('(prefers-reduced-motion: reduce)').matches
    );
  }
  /** Moves every movable member of one group out of a list. */
  moveGroup(side: string, group: string): Promise<TransferResult> {
    return applyMoveGroup(getWarTransferListHost(this), side, group);
  }
}
