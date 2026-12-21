import { applyCopy } from './copy-start.js';
import type { WarCopyResult } from './copy-button-types.js';
import { getCopyButtonHost } from './copy-button-host.js';
import { emitSpokenMessage } from './copy-outcome.js';
import { CopyFeedbackBase } from './copy-button-base-feedback.js';

/** Holds the copy planning of the copy button: copy, run, hooks, plan, succeed and fail. */
export class CopyPipelineBase extends CopyFeedbackBase {
  /**
   * Reads the source and writes it to the clipboard. Never rejects: the
   * promise resolves with a result object. Concurrent calls share one run
   * (double clicks do not copy twice). Safe before mount and after removal.
   * The clipboard is invoked synchronously for synchronous sources, so call
   * this from a user gesture.
   */
  copy(targetItem?: string | number): Promise<WarCopyResult> {
    return applyCopy(getCopyButtonHost(this), targetItem);
  }

  protected say(text: string): void {
    emitSpokenMessage(getCopyButtonHost(this), text);
  }
}
