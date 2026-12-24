/**
 * Runs the `beforeCopy` hook, with its timeout, and applies what it returns.
 * Loaded when `beforeCopy` is set.
 */
import type { CopyButtonHost } from '../copy-button-host.js';
import type {
  Later,
  Plan,
  WarCopyBeforeContext,
  WarCopyBeforeEventDetail,
  WarCopyBeforeResult,
  WarCopyFormat,
  WarCopyResult,
} from '../copy-button-types.js';
import type { CopyFailure, isThenable } from '../copy-button-constants.js';
import type { WarCopyItem } from '../copy-security.js';
import type { applyHookOverride } from '../copy-hooks.js';
import type { emitAndWrite } from '../copy-write-clipboard.js';
import type { getFail } from '../copy-outcome.js';

/** What the component hands this code, so it imports nothing from the first load. */
export interface HookCore {
  CopyFailure: typeof CopyFailure;
  isThenable: typeof isThenable;
  applyHookOverride: typeof applyHookOverride;
  emitAndWrite: typeof emitAndWrite;
  getFail: typeof getFail;
}

// Set by the two entry points below before anything else runs.
let core: HookCore;

/** Resolves the async source first so the before-copy hook sees the text. */
export function handleAsyncPlanPath(deps: HookCore, host: CopyButtonHost, plan: Plan, fmt: WarCopyFormat, itemOverride?: { item: WarCopyItem; key: string; index: number }): Promise<WarCopyResult> {
  core = deps;
  return Promise.resolve(plan.settled)
    .then(async () => {
      if (host.disconnectedDuringWork) throw new core.CopyFailure('canceled');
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
        throw new core.CopyFailure('canceled');
      }
      const eventText =
        beforeEvent.value !== resolvedText
          ? beforeEvent.value
          : beforeEvent.text;
      if (eventText !== resolvedText || beforeEvent.html !== resolvedHtml) {
        syncPlan = core.applyHookOverride(host, 
          syncPlan,
          eventText,
          beforeEvent.html,
          fmt,
        );
      }
      const nextPlan = await handleBeforeCopy(core, host, syncPlan, fmt);
      if (host.disconnectedDuringWork) throw new core.CopyFailure('canceled');
      return core.emitAndWrite(host, nextPlan, fmt, itemOverride);
    })
    .catch((error: unknown) => core.getFail(host, error, plan, itemOverride));
}

/** Turns the result of the before-copy hook into a plan or a cancellation. */
function getInterpretBeforeCopyResult(host: CopyButtonHost, plan: Plan, result: WarCopyBeforeResult, fmt: WarCopyFormat): Plan {
  const currentText = typeof plan.text === 'string' ? plan.text : '';
  const currentHtml = typeof plan.html === 'string' ? plan.html : undefined;
  if (result === false) throw new core.CopyFailure('canceled');
  if (typeof result === 'string') {
    return core.applyHookOverride(host, plan, result, currentHtml, fmt);
  }
  if (result && typeof result === 'object') {
    if (result.cancel) throw new core.CopyFailure('canceled');
    const nextText =
      typeof result.value === 'string'
        ? result.value
        : typeof result.text === 'string'
          ? result.text
          : currentText;
    const nextHtml =
      typeof result.html === 'string' ? result.html : currentHtml;
    if (nextText !== currentText || nextHtml !== currentHtml) {
      return core.applyHookOverride(host, plan, nextText, nextHtml, fmt);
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
              reject(new core.CopyFailure('timeout'));
            }, host.timeout));
          }),
        ])
      : task;
}

/** Runs the beforeCopy hook and returns the plan to use. */
export function handleBeforeCopy(
  deps: HookCore,
  host: CopyButtonHost,
  plan: Plan,
  fmt: WarCopyFormat,
): Later<Plan> {
  core = deps;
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
    throw error instanceof core.CopyFailure
      ? error
      : new core.CopyFailure('before-copy', error);
  }
  if (!core.isThenable(rawResult)) return interpret(rawResult);

  let timer: ReturnType<typeof setTimeout> | undefined;
  const guarded = getGuardBeforeCopyTimeout(host, Promise.resolve(rawResult), controller, (handle) => { timer = handle; });

  return guarded
    .then(interpret)
    .catch((error: unknown) => {
      throw error instanceof core.CopyFailure
        ? error
        : new core.CopyFailure('before-copy', error);
    })
    .finally(() => clearTimeout(timer));
}
