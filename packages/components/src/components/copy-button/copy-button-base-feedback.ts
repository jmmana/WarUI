import { applyReset, getState } from './copy-feedback-state.js';
import type {
  WarCopyResetOptions,
  WarCopyState,
  WarCopySuccessDetail,
  WarCopySource,
} from './copy-button-types.js';
import { getCopyButtonHost } from './copy-button-host.js';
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
}
