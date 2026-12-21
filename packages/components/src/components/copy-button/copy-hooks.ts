import type { CopyButtonHost } from './copy-button-host.js';
import type { WarCopyItem } from './copy-security.js';
import type {
  WarCopyResult,
  Plan,
  WarCopyBeforeEventDetail,
  WarCopyFormat,
  Finished,
  Later,
  WarCopyBeforeContext,
  WarCopyBeforeResult,
} from './copy-button-types.js';
import {
  CopyFailure,
  isThenable,
  resolveSanitizedHtml,
} from './copy-button-constants.js';
import { getActiveFormat } from './copy-start.js';
import { emitAndWrite } from './copy-write-clipboard.js';
import { getFail } from './copy-outcome.js';
import { getCharLimit, computePlan } from './copy-plan.js';

/** Executes the copy plan and writes the text to the clipboard. */
export function applyPlanWrite(
  host: CopyButtonHost,
  itemOverride?: { item: WarCopyItem; key: string; index: number },
): Promise<WarCopyResult> {
  let plan: Plan;
  try {
    plan = computePlan(host, itemOverride?.item);
  } catch (error) {
    return Promise.resolve(getFail(host, error, undefined, itemOverride));
  }

  const fmt = getActiveFormat(host, itemOverride?.item);
  const hasHook = typeof host.beforeCopy === 'function';

  // Synchronous path for war-copy-before + sync beforeCopy (preserves user gesture!)
  if (typeof plan.text === 'string') return handleSyncPlanPath(host, plan, fmt, hasHook, itemOverride);

  // Async source + beforeCopy hook: resolve source first so hook sees the text
  if (hasHook) return handleAsyncPlanPath(host, plan, fmt, itemOverride);

  return emitAndWrite(host, plan, fmt, itemOverride);
}
/** Runs the synchronous before-copy path so the user gesture is preserved. */
function handleSyncPlanPath(host: CopyButtonHost, plan: Plan, fmt: WarCopyFormat, hasHook: boolean, itemOverride?: { item: WarCopyItem; key: string; index: number }): Promise<WarCopyResult> {
  try {
    const beforeEvent: WarCopyBeforeEventDetail = {
      value: plan.text as string,
      text: plan.text as string,
      html: typeof plan.html === 'string' ? plan.html : undefined,
      format: fmt,
      source: plan.source,
      language: host.language,
    };
    if (!host.safeEmit('copy-before', beforeEvent, { cancelable: true })) {
      throw new CopyFailure('canceled');
    }
    const eventText =
      beforeEvent.value !== plan.text ? beforeEvent.value : beforeEvent.text;
    if (eventText !== plan.text || beforeEvent.html !== plan.html) {
      plan = applyHookOverride(host, plan, eventText, beforeEvent.html, fmt);
    }
    if (hasHook) {
      const hookOut = handleBeforeCopy(host, plan, fmt);
      if (isThenable(hookOut)) {
        return hookOut
          .then((nextPlan) => {
            if (host.disconnectedDuringWork)
              throw new CopyFailure('canceled');
            return emitAndWrite(host, nextPlan, fmt, itemOverride);
          })
          .catch((error: unknown) => getFail(host, error, plan, itemOverride));
      }
      plan = hookOut;
    }
    return emitAndWrite(host, plan, fmt, itemOverride);
  } catch (error) {
    return Promise.resolve(getFail(host, error, plan, itemOverride));
  }
}

/** Resolves the async source first so the before-copy hook sees the text. */
function handleAsyncPlanPath(host: CopyButtonHost, plan: Plan, fmt: WarCopyFormat, itemOverride?: { item: WarCopyItem; key: string; index: number }): Promise<WarCopyResult> {
  return Promise.resolve(plan.settled)
    .then(async () => {
      if (host.disconnectedDuringWork) throw new CopyFailure('canceled');
      const resolvedText = await plan.text;
      const resolvedHtml =
        plan.html !== undefined ? await plan.html : undefined;
      let syncPlan: Plan = {
        ...plan,
        text: resolvedText,
        html: resolvedHtml,
        settled: Promise.resolve({
          text: resolvedText,
          html: resolvedHtml,
        }),
      };
      const beforeEvent: WarCopyBeforeEventDetail = {
        value: resolvedText,
        text: resolvedText,
        html: resolvedHtml,
        format: fmt,
        source: plan.source,
        language: host.language,
      };
      if (!host.safeEmit('copy-before', beforeEvent, { cancelable: true })) {
        throw new CopyFailure('canceled');
      }
      const eventText =
        beforeEvent.value !== resolvedText
          ? beforeEvent.value
          : beforeEvent.text;
      if (eventText !== resolvedText || beforeEvent.html !== resolvedHtml) {
        syncPlan = applyHookOverride(host, 
          syncPlan,
          eventText,
          beforeEvent.html,
          fmt,
        );
      }
      const nextPlan = await handleBeforeCopy(host, syncPlan, fmt);
      if (host.disconnectedDuringWork) throw new CopyFailure('canceled');
      return emitAndWrite(host, nextPlan, fmt, itemOverride);
    })
    .catch((error: unknown) => getFail(host, error, plan, itemOverride));
}

/** Executes applyHookOverride for WarCopyButton. */
export function applyHookOverride(
  host: CopyButtonHost,
  plan: Plan,
  nextText: unknown,
  nextHtml: unknown,
  fmt: WarCopyFormat,
): Plan {
  if (typeof nextText !== 'string') return plan;
  let htmlOut =
    typeof nextHtml === 'string'
      ? nextHtml
      : typeof plan.html === 'string'
        ? plan.html
        : undefined;
  let textOut = nextText;
  if (fmt === 'html' && typeof nextHtml === 'string') {
    const view = host.ownerDocument?.defaultView;
    if (view && !host.noSanitize) {
      const sanitized = resolveSanitizedHtml(view, nextHtml, {
        remoteImages: host.remoteImages,
        base: host.ownerDocument.baseURI,
      });
      htmlOut = sanitized.html;
      if (nextText === (typeof plan.text === 'string' ? plan.text : '')) {
        textOut = sanitized.text;
      }
    }
  }
  const size = Math.max(textOut.length, htmlOut?.length ?? 0);
  if (!size && !host.allowEmpty) throw new CopyFailure('empty');
  if (size > getCharLimit(host)) throw new CopyFailure('too-large');
  const finished: Finished = { text: textOut, html: htmlOut };
  return {
    ...plan,
    text: textOut,
    html: htmlOut,
    settled: Promise.resolve(finished),
  };
}
/** Turns the result of the before-copy hook into a plan or a cancellation. */
function getInterpretBeforeCopyResult(host: CopyButtonHost, plan: Plan, result: WarCopyBeforeResult, fmt: WarCopyFormat): Plan {
  const currentText = typeof plan.text === 'string' ? plan.text : '';
  const currentHtml = typeof plan.html === 'string' ? plan.html : undefined;
  if (result === false) throw new CopyFailure('canceled');
  if (typeof result === 'string') {
    return applyHookOverride(host, plan, result, currentHtml, fmt);
  }
  if (result && typeof result === 'object') {
    if (result.cancel) throw new CopyFailure('canceled');
    const nextText =
      typeof result.value === 'string'
        ? result.value
        : typeof result.text === 'string'
          ? result.text
          : currentText;
    const nextHtml =
      typeof result.html === 'string' ? result.html : currentHtml;
    if (nextText !== currentText || nextHtml !== currentHtml) {
      return applyHookOverride(host, plan, nextText, nextHtml, fmt);
    }
  }
  return plan;
}

/** Races the hook promise against the configured timeout and aborts on expiry. */
function getGuardBeforeCopyTimeout(host: CopyButtonHost, task: Promise<WarCopyBeforeResult>, controller: AbortController, onTimer: (handle: ReturnType<typeof setTimeout>) => void): Promise<WarCopyBeforeResult> {
  return host.timeout > 0
      ? Promise.race([
          task,
          new Promise<never>((_, reject) => {
            onTimer(setTimeout(() => {
              controller.abort();
              reject(new CopyFailure('timeout'));
            }, host.timeout));
          }),
        ])
      : task;
}

/** Runs the beforeCopy hook and returns the plan to use. */
export function handleBeforeCopy(
  host: CopyButtonHost,
  plan: Plan,
  fmt: WarCopyFormat,
): Later<Plan> {
  const hook = host.beforeCopy;
  if (typeof hook !== 'function') return plan;
  const currentText = typeof plan.text === 'string' ? plan.text : '';
  const currentHtml = typeof plan.html === 'string' ? plan.html : undefined;
  host.controller?.abort();
  const controller = new AbortController();
  host.controller = controller;
  const ctx: WarCopyBeforeContext = {
    value: currentText,
    text: currentText,
    html: currentHtml,
    format: fmt,
    source: plan.source,
    language: host.language,
    signal: controller.signal,
  };
  const interpret = (result: WarCopyBeforeResult): Plan => getInterpretBeforeCopyResult(host, plan, result, fmt);

  let rawResult: WarCopyBeforeResult | Promise<WarCopyBeforeResult>;
  try {
    rawResult = hook(ctx);
  } catch (error) {
    throw error instanceof CopyFailure
      ? error
      : new CopyFailure('before-copy', error);
  }
  if (!isThenable(rawResult)) return interpret(rawResult);

  let timer: ReturnType<typeof setTimeout> | undefined;
  const guarded = getGuardBeforeCopyTimeout(host, Promise.resolve(rawResult), controller, (handle) => { timer = handle; });

  return guarded
    .then(interpret)
    .catch((error: unknown) => {
      throw error instanceof CopyFailure
        ? error
        : new CopyFailure('before-copy', error);
    })
    .finally(() => clearTimeout(timer));
}
