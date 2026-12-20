import type { CopyButtonHost } from './copy-button-host.js';
import type {
  Plan,
  WarCopyFormat,
  WarCopyResult,
  WarCopyDetail,
  Finished,
  WarCopySuccessDetail,
  Later,
} from './copy-button-types.js';
import {
  type WarCopyItem,
  maskValue,
  detectSecureContext,
} from './copy-security.js';
import { CopyFailure } from './copy-button-constants.js';
import { emitRecordedEvent } from './copy-feature-diagnostics.js';
import { emitInteraction } from './copy-shortcut-clear.js';
import { getActiveMask, isSensitiveFor } from './copy-start.js';
import { handleSuccess, getFail } from './copy-outcome.js';

/** Executes dispatchAndWrite for WarCopyButton. */
export function emitAndWrite(
  host: CopyButtonHost,
  plan: Plan,
  fmt: WarCopyFormat,
  itemOverride?: { item: WarCopyItem; key: string; index: number },
): Promise<WarCopyResult> {
  try {
    const { reportedSyncText, isMasked, maskCfg } = computeMaskCfgOfDispatchAndWriteHead(host, itemOverride, plan);
    const detail = buildCopyDetail(host, plan, fmt, reportedSyncText, isMasked, itemOverride);
    if (!emitRecordedEvent(host, 'copy', detail, { cancelable: true }))
      throw new CopyFailure('canceled');
    const written = host.write(plan);
    return written
      .then(async (done) => {
        const final = (await plan.settled) as Finished | undefined;
        if (host.disconnectedDuringWork) {
          return getFail(host, new CopyFailure('canceled'), plan, itemOverride);
        }
        const { realText, success }: { realText: string; success: WarCopySuccessDetail; } = await computeRealTextOfDispatchAndWriteEarly(final, plan, isMasked, maskCfg, detail, done, host, itemOverride);
        emitCopySuccess(host, plan, fmt, done, realText, itemOverride);
        const result: WarCopyResult = { ok: true, ...success };
        return result;
      })
      .catch((error: unknown) => getFail(host, error, plan, itemOverride));
  } catch (error) {
    return Promise.resolve(getFail(host, error, plan, itemOverride));
  }
}
/** Builds the copy event detail from the plan and the reported text. */
function buildCopyDetail(host: CopyButtonHost, plan: Plan, fmt: WarCopyFormat, reportedSyncText: string | undefined, isMasked: boolean, itemOverride?: { item: WarCopyItem; key: string; index: number }): WarCopyDetail {
  return {
    text: reportedSyncText,
    value: reportedSyncText,
    html: !isMasked && typeof plan.html === 'string' ? plan.html : undefined,
    format: fmt,
    source: plan.source,
    language: host.language,
    masked: isMasked,
    ...(itemOverride
      ? {
          itemId: itemOverride.item.id ?? itemOverride.key,
          itemIndex: itemOverride.index,
        }
      : {}),
  };
}

/** Emits the success interaction event after a copy. */
function emitCopySuccess(host: CopyButtonHost, plan: Plan, fmt: WarCopyFormat, done: Pick<WarCopySuccessDetail, 'method'>, realText: string, itemOverride?: { item: WarCopyItem; key: string; index: number }): void {
      emitInteraction(host, {
        action: host.activeTrigger === 'shortcut' ? 'shortcut' : 'copy',
        result: 'success',
        format: fmt,
        method: done.method,
        source: plan.source,
        trigger: host.activeTrigger,
        sensitive: isSensitiveFor(host, itemOverride?.item),
        length: realText.length,
        itemId: itemOverride?.item.id ?? itemOverride?.key,
      });
}

/** Computes mask cfg of dispatch and write head for dispatchAndWrite. */
function computeMaskCfgOfDispatchAndWriteHead(host: CopyButtonHost, itemOverride: { item: WarCopyItem; key: string; index: number; } | undefined, plan: Plan) {
  const maskCfg = getActiveMask(host, itemOverride?.item);
  const isMasked = Boolean(maskCfg);
  const rawSyncText = typeof plan.text === 'string' ? plan.text : undefined;
  const reportedSyncText = rawSyncText !== undefined
    ? isMasked
      ? maskValue(rawSyncText, maskCfg)
      : rawSyncText
    : undefined;
  return { reportedSyncText, isMasked, maskCfg };
}

/** Computes real text of dispatch and write early for dispatchAndWrite. */
async function computeRealTextOfDispatchAndWriteEarly(final: Finished | undefined, plan: Plan, isMasked: boolean, maskCfg: string | boolean | ((value: string) => string), detail: WarCopyDetail, done: Pick<WarCopySuccessDetail, "method" | "degraded">, host: CopyButtonHost, itemOverride: { item: WarCopyItem; key: string; index: number; } | undefined) {
  const realText = final?.text ?? (await plan.text);
  const reportedText = isMasked ? maskValue(realText, maskCfg) : realText;
  const success: WarCopySuccessDetail = {
    ...detail,
    text: reportedText,
    value: reportedText,
    html: isMasked ? undefined : (final?.html ?? detail.html),
    masked: isMasked,
    ...done,
    fallback: done.method === 'legacy',
    result: 'success',
    timestamp: Date.now(),
  };
  host.boundaryError = {
    ...host.boundaryError,
    hasError: false,
    lastGoodValue: success.text,
  };
  emitRecordedEvent(host, 'copy-success', success);
  handleSuccess(host, success, plan.source, realText, itemOverride);
  return { realText, success };
}

/** Wraps text, or a promise of text, into a blob of the given mime type. */
function toClipboardBlob(data: Later<string>, type: string): Blob | Promise<Blob> {
  return typeof data === 'string'
    ? new Blob([data], { type })
    : data.then((text) => new Blob([text], { type }));
}

/** Builds the clipboard item map for the image, html or plain text of a plan. */
function buildClipboardItems(plan: Plan): Record<string, Later<string | Blob>> {
  return plan.image
    ? { 'image/png': plan.image }
    : plan.html !== undefined
      ? {
          'text/html': toClipboardBlob(plan.html, 'text/html'),
          'text/plain': toClipboardBlob(plan.text, 'text/plain'),
        }
      : { 'text/plain': toClipboardBlob(plan.text, 'text/plain') };
}

/** Executes write for WarCopyButton. */
export async function setValue(
  host: CopyButtonHost,
  plan: Plan,
): Promise<Pick<WarCopySuccessDetail, 'method' | 'degraded'>> {
  const win = host.ownerDocument?.defaultView;
  const secure = host.clipboard ? true : detectSecureContext(win);
  const clipboard =
    host.clipboard ?? (secure ? win?.navigator?.clipboard : undefined);
  const fallbackDisabled = host.noFallback || host.fallback === 'none';
  const rich = plan.html !== undefined || plan.image !== undefined;
  let degraded = rich;
  let denied = false;

  // Explicit selection fallback mode (COPY-A04-F02)
  if (host.fallback === 'selection') {
    await plan.settled;
    const text = await plan.text;
    if (text && legacyCopy(host, text)) return { method: 'legacy', degraded };
    throw new CopyFailure('unsupported');
  }

  const Item = (globalThis as { ClipboardItem?: typeof ClipboardItem }).ClipboardItem;
  try {
    if (!clipboard) throw new CopyFailure('unsupported');
    if (clipboard.write && Item && (rich || typeof plan.text !== 'string')) {
      const items = buildClipboardItems(plan);
      await clipboard.write([new Item(items)]);
      return { method: 'clipboard', degraded: false };
    }
    if (typeof plan.text === 'string') {
      if (rich && !plan.text) throw new CopyFailure('unsupported');
      await clipboard.writeText(plan.text);
      return { method: 'clipboard', degraded };
    }
    await plan.settled; // no rich/async clipboard: wait, then plain text
    await clipboard.writeText(await plan.text);
    return { method: 'clipboard', degraded };
  } catch (error) {
    await plan.settled; // a failing source reports its own reason
    const errName = (error as { name?: string } | null)?.name;
    denied = errName === 'NotAllowedError' || errName === 'SecurityError';
    if (fallbackDisabled)
      throw new CopyFailure(denied ? 'denied' : 'unsupported', error);
    degraded = rich;
  }
  const text = await plan.text;
  if (text && legacyCopy(host, text)) return { method: 'legacy', degraded };
  throw new CopyFailure(denied ? 'denied' : 'unsupported');
}
/** Executes legacyCopy for WarCopyButton. */
export function legacyCopy(host: CopyButtonHost, text: string): boolean {
  const doc = host.ownerDocument;
  if (!doc || typeof doc.execCommand !== 'function' || !doc.body) return false;
  const selection = doc.getSelection();
  const ranges = selection
    ? Array.from({ length: selection.rangeCount }, (_, i) =>
        selection.getRangeAt(i),
      )
    : [];
  const active = (host.shadowRoot?.activeElement ??
    doc.activeElement) as HTMLElement | null;
  const field = doc.createElement('textarea');
  field.value = text;
  field.readOnly = true;
  field.setAttribute('tabindex', '-1');
  field.setAttribute('aria-hidden', 'true');
  field.style.cssText =
    'position:fixed;inset-block-start:0;inset-inline-start:-9999px;opacity:0;pointer-events:none;font-size:16px';
  doc.body.append(field);
  try {
    field.focus?.({ preventScroll: true });
    field.select();
    field.setSelectionRange?.(0, text.length);
    return doc.execCommand('copy');
  } catch {
    return false;
  } finally {
    field.remove();
    try {
      active?.focus?.({ preventScroll: true });
    } catch {
      // ignore if previous activeElement is no longer focusable
    }
    if (selection) {
      try {
        selection.removeAllRanges();
        for (const range of ranges) selection.addRange(range);
      } catch {
        // ignore detached selection ranges
      }
    }
  }
}
/** Handles handleClick callback for WarCopyButton. */
export function handleClick(host: CopyButtonHost, event: MouseEvent): void {
  if (host.blocked) {
    event.preventDefault();
    event.stopImmediatePropagation();
    emitInteraction(host, {
      action: 'disabled-attempt',
      result: 'blocked',
      reason: host.isEmpty ? 'empty' : 'disabled',
      trigger: 'click',
    });
    return;
  }
  host.userInitiated = true; // a click or key press: the prompt may take focus
  host.nextTrigger = 'click';
  void host.copy();
}
