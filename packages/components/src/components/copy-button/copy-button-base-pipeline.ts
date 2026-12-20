import {
  copy,
  startCopy,
  activeMask,
  isSensitiveFor,
  activeFormat,
  run,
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
  executePlanAndWrite,
  applyHookOverride,
  invokeBeforeCopy,
} from './copy-hooks.js';
import { plan, charLimit, byteLimit, planImage } from './copy-plan.js';
import { fail, errorMessage, notify, say } from './copy-outcome.js';
import { dispatchAndWrite } from './copy-write-clipboard.js';
import { succeed } from './copy-outcome.js';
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
    return copy(getCopyButtonHost(this), targetItem);
  }

  protected startCopy(itemOverride?: {
    item: WarCopyItem;
    key: string;
    index: number;
  }): Promise<WarCopyResult> {
    return startCopy(getCopyButtonHost(this), itemOverride);
  }

  protected activeMask(item?: WarCopyItem): WarCopyMask {
    return activeMask(getCopyButtonHost(this), item);
  }

  protected isSensitiveFor(item?: WarCopyItem): boolean {
    return isSensitiveFor(getCopyButtonHost(this), item);
  }

  protected activeFormat(item?: WarCopyItem): WarCopyFormat {
    return activeFormat(getCopyButtonHost(this), item);
  }

  protected run(itemOverride?: {
    item: WarCopyItem;
    key: string;
    index: number;
  }): Promise<WarCopyResult> {
    return run(getCopyButtonHost(this), itemOverride);
  }

  protected executePlanAndWrite(itemOverride?: {
    item: WarCopyItem;
    key: string;
    index: number;
  }): Promise<WarCopyResult> {
    return executePlanAndWrite(getCopyButtonHost(this), itemOverride);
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
    return invokeBeforeCopy(getCopyButtonHost(this), plan, fmt);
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
    succeed(getCopyButtonHost(this), detail, source, realText, itemOverride);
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
    return fail(getCopyButtonHost(this), error, plan, itemOverride);
  }

  protected errorMessage(reason: WarCopyFailureReason): string {
    return errorMessage(getCopyButtonHost(this), reason);
  }

  protected notify(text: string): void {
    notify(getCopyButtonHost(this), text);
  }

  protected say(text: string): void {
    say(getCopyButtonHost(this), text);
  }

  protected get charLimit(): number {
    return charLimit(getCopyButtonHost(this));
  }

  protected get byteLimit(): number {
    return byteLimit(getCopyButtonHost(this));
  }

  /** Builds what to write. Synchronous sources produce plain strings. */
  protected plan(item?: WarCopyItem): Plan {
    return plan(getCopyButtonHost(this), item);
  }

  protected planImage(): Plan {
    return planImage(getCopyButtonHost(this));
  }
}
