import {
  applyCopy,
  applyCopyStart,
  getActiveMask,
  isSensitiveFor,
  getActiveFormat,
  handleValue,
} from './copy-start.js';
import type {
  WarCopyResult,
  WarCopyFormat,
  Plan,
  Later,
  WarCopySuccessDetail,
  WarCopySource,
  WarCopyFailureReason,
} from './copy-button-types.js';
import { getCopyButtonHost } from './copy-button-host.js';
import type { WarCopyItem, WarCopyMask } from './copy-security.js';
import {
  applyPlanWrite,
  applyHookOverride,
  handleBeforeCopy,
} from './copy-hooks.js';
import { computePlan, getCharLimit, getByteLimit, computePlanImage } from './copy-plan.js';
import { getFail, getErrorMessage, emitNotification, emitSpokenMessage } from './copy-outcome.js';
import { dispatchAndWrite } from './copy-write-clipboard.js';
import { handleSuccess } from './copy-outcome.js';
import { isSensitive } from './copy-start.js';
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

  protected startCopy(itemOverride?: {
    item: WarCopyItem;
    key: string;
    index: number;
  }): Promise<WarCopyResult> {
    return applyCopyStart(getCopyButtonHost(this), itemOverride);
  }

  protected activeMask(item?: WarCopyItem): WarCopyMask {
    return getActiveMask(getCopyButtonHost(this), item);
  }

  protected isSensitiveFor(item?: WarCopyItem): boolean {
    return isSensitiveFor(getCopyButtonHost(this), item);
  }

  protected activeFormat(item?: WarCopyItem): WarCopyFormat {
    return getActiveFormat(getCopyButtonHost(this), item);
  }

  protected run(itemOverride?: {
    item: WarCopyItem;
    key: string;
    index: number;
  }): Promise<WarCopyResult> {
    return handleValue(getCopyButtonHost(this), itemOverride);
  }

  protected executePlanAndWrite(itemOverride?: {
    item: WarCopyItem;
    key: string;
    index: number;
  }): Promise<WarCopyResult> {
    return applyPlanWrite(getCopyButtonHost(this), itemOverride);
  }

  protected applyHookOverride(
    plan: Plan,
    nextText: unknown,
    nextHtml: unknown,
    fmt: WarCopyFormat,
  ): Plan {
    return applyHookOverride(
      getCopyButtonHost(this),
      plan,
      nextText,
      nextHtml,
      fmt,
    );
  }

  protected invokeBeforeCopy(plan: Plan, fmt: WarCopyFormat): Later<Plan> {
    return handleBeforeCopy(getCopyButtonHost(this), plan, fmt);
  }

  protected dispatchAndWrite(
    plan: Plan,
    fmt: WarCopyFormat,
    itemOverride?: { item: WarCopyItem; key: string; index: number },
  ): Promise<WarCopyResult> {
    return dispatchAndWrite(getCopyButtonHost(this), plan, fmt, itemOverride);
  }

  protected succeed(
    detail: WarCopySuccessDetail,
    source: WarCopySource,
    realText: string,
    itemOverride?: { item: WarCopyItem; key: string; index: number },
  ): void {
    handleSuccess(getCopyButtonHost(this), detail, source, realText, itemOverride);
  }

  /** Explicit `sensitive`, or a password source (always implied). */
  protected isSensitive(): boolean {
    return isSensitive(getCopyButtonHost(this));
  }

  protected fail(
    error: unknown,
    plan?: Plan,
    itemOverride?: { item: WarCopyItem; key: string; index: number },
  ): WarCopyResult {
    return getFail(getCopyButtonHost(this), error, plan, itemOverride);
  }

  protected errorMessage(reason: WarCopyFailureReason): string {
    return getErrorMessage(getCopyButtonHost(this), reason);
  }

  protected notify(text: string): void {
    emitNotification(getCopyButtonHost(this), text);
  }

  protected say(text: string): void {
    emitSpokenMessage(getCopyButtonHost(this), text);
  }

  protected get charLimit(): number {
    return getCharLimit(getCopyButtonHost(this));
  }

  protected get byteLimit(): number {
    return getByteLimit(getCopyButtonHost(this));
  }

  /** Builds what to write. Synchronous sources produce plain strings. */
  protected plan(item?: WarCopyItem): Plan {
    return computePlan(getCopyButtonHost(this), item);
  }

  protected planImage(): Plan {
    return computePlanImage(getCopyButtonHost(this));
  }
}
