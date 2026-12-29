import { getCommitted, getInput, getSource, type PickerEvents } from './context.js';
import { emitEvent } from './bus.js';
import { emitAccept } from './popup.js';
import { computeTopError, computeViolations } from './error-codes.js';
import type { WarDateTimeReason } from './types.js';

/** Emits `input` with the text as it stands; null `parsedValue` while it is incomplete. */
export function emitInput(ctx: PickerEvents, reason: WarDateTimeReason<'input'>): void {
  if (!ctx.gesture || ctx.apiDepth || ctx.gesture.isInputSent) return;
  ctx.gesture.isInputSent = true;
  const text = getInput(ctx)?.value ?? '';
  const parsed = text ? ctx.host.parseDate(text) : null;
  const parsedValue = parsed && ctx.host.formatDate(parsed).length <= text.trim().length ? parsed : null;
  emitEvent(ctx, 'input', { reason, text, parsedValue, isComplete: !!parsedValue, segment: ctx.host.activeSegment });
}

/** Emits `error` when the code of the current state changes; null is a code. */
export function syncError(ctx: PickerEvents): void {
  if (!ctx.host.model) return;
  const error = computeTopError(computeViolations(ctx.host));
  const previousError = ctx.lastError;
  // A form that shows its errors also tells the one that was only known.
  if (error === previousError && !(error && !ctx.isErrorTold && ctx.host.submitted)) return;
  ctx.lastError = error;
  ctx.isErrorTold = true;
  const isConfig = !ctx.gesture && !ctx.apiDepth;
  const isAsync = !!ctx.host.asyncCheck.message;
  const reason = isAsync ? 'async-validation' : isConfig ? 'config-change' : 'validation';
  getInput(ctx)?.setAttribute('aria-invalid', String(!!error));
  const value = error === 'invalidDate' ? null : getCommitted(ctx);
  emitEvent(ctx, 'error', { reason, error, previousError, value }, { source: isConfig ? 'prop' : getSource(ctx) });
}

/** Typed text (also through IME) raises `input`; Enter on a valid field raises `accept`. */
export function syncFieldEvents(ctx: PickerEvents): () => void {
  const { host } = ctx;
  const typed = (event: Event): void => {
    const target = event.composedPath()[0];
    if (!(target instanceof HTMLInputElement) || (event as InputEvent).isComposing) return;
    emitInput(ctx, 'text-edit');
  };
  const enter = (event: KeyboardEvent): void => {
    const target = event.composedPath()[0];
    if (event.key !== 'Enter' || !(target instanceof HTMLInputElement)) return;
    if (!ctx.lastError && target.getAttribute('aria-invalid') !== 'true') emitAccept(ctx, 'enter-key');
  };
  // Capture runs before the field commits, so `input` comes ahead of `change`.
  host.addEventListener('input', typed, true);
  host.addEventListener('compositionend', typed, true);
  host.addEventListener('keydown', enter);
  return () => {
    host.removeEventListener('input', typed, true);
    host.removeEventListener('compositionend', typed, true);
    host.removeEventListener('keydown', enter);
  };
}
