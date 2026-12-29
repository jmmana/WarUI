import { getCommitted, getSource, type PickerEvents } from './context.js';
import { emitEvent } from './bus.js';
import { isGestureOn } from './gestures.js';
import type { WarDateTimeReason, WarDateTimeSource } from './types.js';

interface Cause<R> {
  reason: R;
  source: WarDateTimeSource;
  level: number;
}

interface PopupState {
  opening?: Cause<WarDateTimeReason<'open'>> | undefined;
  closing?: Cause<WarDateTimeReason<'close'>> | undefined;
  isShown: boolean;
  /** JSON of the value at open or at the last accept. */
  baseKey: string;
  /** A confirm button was pressed and its change is still to come. */
  isConfirming: boolean;
}

const states = new WeakMap<PickerEvents, PopupState>();

/** The popup bookkeeping of one picker. */
export function getPopupState(ctx: PickerEvents): PopupState {
  let state = states.get(ctx);
  if (!state) states.set(ctx, (state = { isShown: false, baseKey: '', isConfirming: false }));
  return state;
}

/** Why the popup opens. */
function computeOpenReason(ctx: PickerEvents): WarDateTimeReason<'open'> {
  const gesture = ctx.apiDepth ? undefined : ctx.gesture;
  if (!gesture) return 'api';
  if (gesture.type === 'keydown') return 'keyboard-shortcut';
  return isGestureOn(ctx, 'input') ? 'input-focus' : 'trigger-click';
}

const CLOSE_REASONS: Record<string, WarDateTimeReason<'close'>> = {
  accept: 'confirm-button', cancel: 'cancel-button', escape: 'escape-key', 'outside-pointer': 'outside-click',
  'focus-leave': 'blur', blur: 'blur', 'anchor-hidden': 'anchor-hidden', keyboard: 'keyboard-shortcut',
};

/** Whether the running gesture chose something. */
function isPicking(ctx: PickerEvents): boolean {
  return !!ctx.gesture?.isSelected || isGestureOn(ctx, '[data-cell], [role=option]');
}

/** Why the popup closes, from the published reason and the gesture. */
function computeCloseReason(ctx: PickerEvents, raw: string): WarDateTimeReason<'close'> {
  if (CLOSE_REASONS[raw]) return CLOSE_REASONS[raw];
  if (ctx.apiDepth || !ctx.gesture) return 'api';
  if (isPicking(ctx)) return 'selection';
  return isGestureOn(ctx, '[part~=trigger]') ? 'trigger-click' : 'api';
}

/** Emits `accept`, once per gesture. */
export function emitAccept(ctx: PickerEvents, reason: WarDateTimeReason<'accept'>): void {
  if (ctx.gesture?.isAccepted) return;
  if (ctx.gesture) ctx.gesture.isAccepted = true;
  const state = getPopupState(ctx);
  state.isConfirming = false;
  const value = getCommitted(ctx);
  const valueChanged = JSON.stringify(value) !== state.baseKey;
  state.baseKey = JSON.stringify(value);
  emitEvent(ctx, 'accept', { value, valueChanged, reason });
}

/** The accept that a closing gesture stands for, told before `beforeClose`. */
function emitClosingAccept(ctx: PickerEvents, raw: string): void {
  if (getPopupState(ctx).isConfirming) return emitAccept(ctx, 'confirm-button');
  if (raw !== 'api' || ctx.apiDepth || !ctx.gesture || ctx.gesture.key === 'Escape') return;
  const isEnter = ctx.gesture.key === 'Enter' && isGestureOn(ctx, 'input');
  if (!isEnter && !isPicking(ctx)) return;
  emitAccept(ctx, isEnter ? 'enter-key' : 'auto-close-selection');
}

/** Emits `beforeClose`; false when a handler vetoed it. */
export function emitBeforeClose(ctx: PickerEvents, raw: string, isCancelable: boolean): boolean {
  emitClosingAccept(ctx, raw);
  const reason = raw === 'unmount' ? 'unmount' : computeCloseReason(ctx, raw);
  const source = raw === 'unmount' ? 'system' : getSource(ctx);
  const isAllowed = emitEvent(ctx, 'beforeClose', { reason }, { source, isCancelable });
  if (isAllowed) getPopupState(ctx).closing = { reason, source, level: ctx.level };
  return isAllowed;
}

/** Emits `open` or `close` once the popup really changed. */
export function emitPopup(ctx: PickerEvents, isOpen: boolean): void {
  const state = getPopupState(ctx);
  if (ctx.host.display === 'inline' || state.isShown === isOpen) return;
  const cause = isOpen ? state.opening : state.closing;
  // An `open` property set by the app raises nothing.
  if (!cause) return;
  state.isShown = isOpen;
  if (isOpen) state.opening = undefined;
  else state.closing = undefined;
  if (isOpen) state.baseKey = JSON.stringify(getCommitted(ctx));
  const committed = cause.reason === 'selection' || cause.reason === 'confirm-button' || JSON.stringify(getCommitted(ctx)) !== state.baseKey;
  const before = ctx.level;
  ctx.level = cause.level;
  emitEvent(ctx, isOpen ? 'open' : 'close', { reason: cause.reason, ...(!isOpen && { committed }) }, { source: cause.source });
  ctx.level = before;
}

/** Follows the published `before-open`, `before-close` and `close` events; returns the undo. */
export function syncPopupEvents(ctx: PickerEvents): () => void {
  const { host } = ctx;
  const open = (event: Event): void => {
    if (event.target !== host) return;
    const reason = computeOpenReason(ctx);
    const source = getSource(ctx);
    if (!emitEvent(ctx, 'beforeOpen', { reason }, { source, isCancelable: true })) return event.preventDefault();
    getPopupState(ctx).opening = { reason, source, level: ctx.level };
  };
  const close = (event: Event): void => {
    if (event.target !== host || event.defaultPrevented) return;
    const raw = (event as CustomEvent<{ reason?: string }>).detail?.reason ?? 'api';
    if (!emitBeforeClose(ctx, raw, true)) event.preventDefault();
  };
  host.addEventListener('war-before-open', open, true);
  host.addEventListener('war-before-close', close, true);
  return () => {
    host.removeEventListener('war-before-open', open, true);
    host.removeEventListener('war-before-close', close, true);
  };
}

/** A popup opened and closed before it was drawn still tells both, in order. */
export function syncQuickClose(ctx: PickerEvents): void {
  const state = getPopupState(ctx);
  if (ctx.host.open || !state.opening || !state.closing) return;
  emitPopup(ctx, true);
  emitPopup(ctx, false);
}
