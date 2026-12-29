import type { ReactiveController } from 'lit';
import type { DateTimePickerHost } from '../date-time-picker-host.js';
import { createPickerEvents, getInput, syncValue, type PickerEvents } from './context.js';
import { syncExternalValue } from './change.js';
import { syncModelHooks, syncRangeHook } from './wrap.js';
import { syncGestures } from './gestures.js';
import { emitBeforeClose, emitPopup, getPopupState, syncPopupEvents, syncQuickClose } from './popup.js';
import { syncFocusEvents } from './focus.js';
import { syncError, syncFieldEvents } from './field.js';
import { syncPublished } from './translate.js';
import { syncRangeState } from './range.js';
import { emitMonth, syncView } from './observe.js';
import { computeTopError, computeViolations } from './error-codes.js';

/** Gives `inputRef` the native input. */
function syncInputRef(ctx: PickerEvents): void {
  const ref = ctx.host.inputRef;
  if (!ref) return;
  const input = getInput(ctx) ?? null;
  if (typeof ref === 'function') ref(input);
  else ref.current = input;
}

/** Takes the present state as known, so nothing is told about it. */
function syncBaseline(ctx: PickerEvents): void {
  syncRangeState(ctx);
  syncValue(ctx);
  ctx.lastView = ctx.host.view;
  ctx.lastError = computeTopError(computeViolations(ctx.host));
  getPopupState(ctx).isShown = !!ctx.host.wasOpen && ctx.host.display !== 'inline';
}

/** The life of the event catalogue of one picker. */
export function createEventController(host: DateTimePickerHost): { ctx: PickerEvents; controller: ReactiveController } {
  const ctx = createPickerEvents(host);
  let undo: (() => void)[] = [];
  let isReady = false;
  let wasOpen = !!host.open;
  const connect = (): void => {
    if (undo.length) return;
    undo = [syncGestures(ctx), syncPopupEvents(ctx), syncFieldEvents(ctx), syncFocusEvents(ctx), syncPublished(ctx), syncRangeHook(ctx)];
    syncModelHooks(ctx);
    isReady = !!host.model && host.hasUpdated;
    if (isReady) syncBaseline(ctx);
  };
  const controller: ReactiveController = {
    hostConnected: connect,
    hostUpdated() {
      syncModelHooks(ctx);
      const isOpening = !!host.open && !wasOpen;
      wasOpen = !!host.open;
      if (!isReady) {
        if (!host.model) return;
        isReady = true;
        syncBaseline(ctx);
      }
      syncExternalValue(ctx);
      syncError(ctx);
      syncView(ctx, isOpening);
      emitMonth(ctx, isOpening);
      syncQuickClose(ctx);
      syncInputRef(ctx);
    },
    hostDisconnected() {
      if (getPopupState(ctx).isShown) {
        emitBeforeClose(ctx, 'unmount', false);
        emitPopup(ctx, false);
      }
      if (typeof host.inputRef === 'function') host.inputRef(null);
      else if (host.inputRef) host.inputRef.current = null;
      for (const stop of undo) stop();
      undo = [];
    },
  };
  return { ctx, controller };
}
