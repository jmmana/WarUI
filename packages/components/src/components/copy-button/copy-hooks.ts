import type { CopyButtonHost } from './copy-button-host.js';
import type { WarCopyItem } from './copy-security.js';
import type {
  WarCopyResult,
  Plan,
  WarCopyBeforeEventDetail,
  WarCopyFormat,
  Finished,
} from './copy-button-types.js';
import {
  CopyFailure,
  isThenable,
  resolveSanitizedHtml,
} from './copy-button-constants.js';
import { loadFeature } from '../../base/features.js';
import type * as BeforeCopy from './features/before-copy.js';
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
  if (hasHook) {
    return Promise.resolve(
      handleHook(host, (mod) => mod.handleAsyncPlanPath(getHookCore(), host, plan, fmt, itemOverride)),
    ).catch((error: unknown) => getFail(host, error, plan, itemOverride));
  }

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
      const before = plan;
      const hookOut = handleHook(host, (mod) => mod.handleBeforeCopy(getHookCore(), host, before, fmt));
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
/** Returns what the hook code needs from the first load. */
function getHookCore(): BeforeCopy.HookCore {
  return { CopyFailure, isThenable, applyHookOverride, emitAndWrite, getFail };
}

/** Runs `use` with the hook code, loading it first; without the hook nothing is copied. */
function handleHook<T>(host: CopyButtonHost, use: (mod: typeof BeforeCopy) => T | Promise<T>): T | Promise<T> {
  const loaded = host.feature<typeof BeforeCopy>('beforeCopy');
  if (loaded) return use(loaded);
  return loadFeature<typeof BeforeCopy>(host, 'beforeCopy').then((mod) => {
    if (!mod) throw new CopyFailure('before-copy');
    return use(mod);
  });
}
