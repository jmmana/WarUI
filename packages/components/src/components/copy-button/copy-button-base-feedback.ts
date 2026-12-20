import {
  applyReset,
  handleFeedbackExpire,
  applyFeedbackClear,
  getState,
  syncThemeAndDensity,
  syncCustomSheet,
  syncStates,
  setFeedbackState,
  setState,
  setItemState,
  resolveItemOverride,
} from './copy-feedback-state.js';
import type {
  WarCopyResetOptions,
  WarCopyState,
  WarCopySuccessDetail,
  WarCopySource,
} from './copy-button-types.js';
import { getCopyButtonHost } from './copy-button-host.js';
import type { NormalizedCopyItem, WarCopyItem } from './copy-security.js';
import { CopyInteractionBase } from './copy-button-base-interaction.js';

/** Holds the feedback, state, item state and theme syncing of the copy button. */
export class CopyFeedbackBase extends CopyInteractionBase {
  /**
   * Returns the feedback to `idle`: clears the check icon, message, toast,
   * preview, manual prompt, confirmation popover, `error` and (by default)
   * any active auto-clear timer. Safe before mount and after removal.
   * `{ count: true }` zeroes the counter; `{ clearPersisted: true }` clears
   * persisted storage; `{ cancelClear: false }` preserves an active clear timer.
   */
  reset(options: WarCopyResetOptions = {}): void {
    applyReset(getCopyButtonHost(this), options);
  }

  /** Internal feedback expiry: does NOT cancel active auto-clear timer or emit reset interaction. */
  protected expireFeedback(): void {
    handleFeedbackExpire(getCopyButtonHost(this));
  }

  protected clearFeedback(): void {
    applyFeedbackClear(getCopyButtonHost(this));
  }

  protected current: WarCopyState = 'idle';

  protected internals: ElementInternals | undefined;

  constructor() {
    super();
    try {
      this.internals = this.attachInternals();
    } catch {
      this.internals = undefined;
    }
  }

  protected manualDetail:
    | {
        detail: WarCopySuccessDetail;
        source: WarCopySource;
        realText: string;
      }
    | undefined;

  protected promptFocus = false;

  protected userInitiated = false;

  protected gesture = false;

  protected activeTrigger: 'click' | 'shortcut' | 'api' = 'api';

  /** Feedback state. Read-only: set it through `copy()` and `reset()`. */
  get state(): WarCopyState {
    return getState(getCopyButtonHost(this));
  }

  protected syncThemeAndDensity(): void {
    syncThemeAndDensity(getCopyButtonHost(this));
  }

  protected syncCustomSheet(): void {
    syncCustomSheet(getCopyButtonHost(this));
  }

  protected syncStates(): void {
    syncStates(getCopyButtonHost(this));
  }

  protected put(state: WarCopyState): void {
    setFeedbackState(getCopyButtonHost(this), state);
  }

  protected setState(state: WarCopyState, lifetime: boolean): void {
    setState(getCopyButtonHost(this), state, lifetime);
  }

  protected setItemState(key: string, state: WarCopyState): void {
    setItemState(getCopyButtonHost(this), key, state);
  }

  protected resolveItemOverride(
    target?: string | number | NormalizedCopyItem,
  ): { item: WarCopyItem; key: string; index: number } | undefined {
    return resolveItemOverride(getCopyButtonHost(this), target);
  }
}
