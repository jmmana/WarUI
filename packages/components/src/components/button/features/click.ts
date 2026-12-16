/**
 * Basic activation: keyboard and pointer presses, the cancelable `war-click`,
 * the activation handler (`onActivate`, `war-activate`) with its promise
 * lifecycle, and the guard pipeline the optional activation features plug
 * into. Loaded by `onActivate`, a `war-click`/`war-activate` listener,
 * `activate()`/`press()`, or a feature that changes activation.
 */
import {
  featureModule,
  loadFeature,
  type WarFeatureController,
} from '../../../base/features.js';
import { isRateLimited } from '../../../functions/events/is-rate-limited.js';
import {
  bindBaseListeners,
  emitButtonEvent,
  getButtonBase,
  getButtonRuntime,
  getButtonState,
  isButtonBlocked,
} from '../button-host.js';
import { createPressEvent, emitIgnored } from '../button-press.js';
import { isThenable, type WarButtonActivateEvent } from '../button-state.js';
import type { WarButton } from '../war-button.js';
import type * as AnnounceLoaded from './announce-loaded.js';
import type * as ConfirmMode from './confirm-mode.js';
import type * as CooldownMs from './cooldown-ms.js';
import type * as CopyText from './copy-text.js';
import type * as DebounceMs from './debounce-ms.js';
import type * as DeferAction from './defer-action.js';
import type * as Haptic from './haptic.js';
import type * as Href from './href.js';
import type * as HoldToConfirmMs from './hold-to-confirm-ms.js';
import type * as LongPressMs from './long-press-ms.js';
import type * as Navigate from './navigate.js';
import type * as OnBeforeActivate from './on-before-activate.js';
import type * as PerfMarks from './perf-marks.js';
import type * as PopupId from './popup-id.js';
import type * as PressEvents from './press-events.js';
import type * as Pressed from './pressed.js';
import type * as Ripple from './ripple.js';
import type * as SubmitGuard from './submit-guard.js';
import type * as Type from './type.js';
import { announceState, applyFeedbackSoon } from './state.js';

type PointerKind = WarButtonActivateEvent['pointerType'];

const ORIGINS = new WeakMap<WarButton, { x: number; y: number }>();

/** The loaded module of an optional activation feature. */
const optional = <T>(host: WarButton, name: string) =>
  featureModule<T>(host, name);

/** Marks the press state and reports it through `onPressChange`. */
export function setPressing(host: WarButton, pressing: boolean): void {
  getButtonRuntime(host).pressing = pressing;
  host.onPressChange?.(pressing);
  host.requestUpdate();
}

/** Starts a press; false when an `onPressStart` handler prevented it. */
export function startPress(
  host: WarButton,
  type: PointerKind,
  native?: Event,
): boolean {
  const runtime = getButtonRuntime(host);
  if (runtime.pressing) return true;
  runtime.pointerType = type;
  runtime.swallowClick = runtime.outside = false;
  const event = createPressEvent(type, native);
  optional<typeof PressEvents>(host, 'pressEvents')?.emitPressEvent(
    host,
    'start',
    event,
  );
  if (event.defaultPrevented) {
    runtime.swallowClick = true;
    return false;
  }
  const pointer = native as PointerEvent | undefined;
  ORIGINS.set(host, { x: pointer?.clientX ?? 0, y: pointer?.clientY ?? 0 });
  setPressing(host, true);
  optional<typeof Ripple>(host, 'ripple')?.addRipple(
    host,
    type === 'keyboard' ? undefined : pointer,
  );
  optional<typeof LongPressMs>(host, 'longPressMs')?.startLongPress(
    host,
    native,
  );
  optional<typeof HoldToConfirmMs>(host, 'holdToConfirmMs')?.startHold(host);
  return true;
}

/** Ends the press; `released` means the release happened over the button. */
export function endPress(
  host: WarButton,
  released: boolean,
  native?: Event,
): void {
  const runtime = getButtonRuntime(host);
  if (!runtime.pressing) return;
  optional<typeof LongPressMs>(host, 'longPressMs')?.stopLongPress(host);
  if (!released) runtime.swallowClick = true;
  const events = optional<typeof PressEvents>(host, 'pressEvents');
  const event = createPressEvent(runtime.pointerType ?? 'virtual', native);
  events?.emitPressEvent(host, released ? 'up' : 'cancel', event);
  optional<typeof HoldToConfirmMs>(host, 'holdToConfirmMs')?.stopHold(host);
  events?.emitPressEvent(host, 'end', event);
  setPressing(host, false);
}

/** Cancels a touch press that moved further than `touch-slop`. */
export function handlePointerMove(host: WarButton, event: PointerEvent): void {
  const origin = ORIGINS.get(host);
  if (!getButtonRuntime(host).pressing || event.pointerType !== 'touch') return;
  const distance = Math.hypot(
    event.clientX - (origin?.x ?? 0),
    event.clientY - (origin?.y ?? 0),
  );
  if (distance > host.touchSlop) endPress(host, false, event);
}

/**
 * Decides what a click does: `now` runs it synchronously, `deferred` runs
 * `perform` later, `rejected` drops it.
 */
export function gateClick(
  host: WarButton,
  native: Event,
  perform: () => void,
): 'now' | 'deferred' | 'rejected' {
  const runtime = getButtonRuntime(host);
  if (runtime.swallowClick) {
    runtime.swallowClick = false;
    return 'rejected';
  }
  if (isRateLimited(runtime.lastAccepted, host.doubleClickGuard)) {
    emitIgnored(host, 'double-click');
    return 'rejected';
  }
  if (isRateLimited(runtime.lastAccepted, host.throttleMs)) {
    emitIgnored(host, 'throttle');
    return 'rejected';
  }
  if (runtime.checking || runtime.asking) {
    emitIgnored(host, 'pending');
    return 'rejected';
  }
  const accept = () => {
    runtime.lastAccepted = Date.now();
    optional<typeof Haptic>(host, 'haptic')?.vibrate(host);
  };
  const run = () => {
    accept();
    perform();
  };
  if (host.holdToConfirmMs > 0) {
    optional<typeof HoldToConfirmMs>(host, 'holdToConfirmMs')?.deferUntilHeld(
      host,
      run,
    );
    return 'rejected';
  }
  const confirm = optional<typeof ConfirmMode>(host, 'confirmMode');
  if (confirm?.armTwoStep(host)) return 'rejected';
  const proceed = () => {
    if (!confirm?.askConfirm(host, run)) run();
  };
  const verdict = optional<typeof OnBeforeActivate>(
    host,
    'onBeforeActivate',
  )?.checkBeforeActivate(host, native, proceed);
  if (verdict) return verdict;
  if (confirm?.askConfirm(host, run)) return 'deferred';
  accept();
  return 'now';
}

/** Runs the activation handler, or the copy, and follows a returned promise. */
export function runActivation(host: WarButton, native: Event | undefined): void {
  const runtime = getButtonRuntime(host);
  const state = getButtonState(host);
  if (host.pendingPolicy === 'restart') runtime.activation?.abort();
  const controller = new AbortController();
  runtime.activation = controller;
  const pointerType = runtime.pointerType ?? 'virtual';
  const copy = optional<typeof CopyText>(host, 'copyText');
  const result =
    host.copyText !== undefined && copy
      ? copy.copyToClipboard(host, host.copyText)
      : host.onActivate?.({
          pointerType,
          signal: controller.signal,
          nativeEvent: native,
          value: host.value,
        });
  optional<typeof PerfMarks>(host, 'perfMarks')?.markActivation(host);
  emitButtonEvent(host, 'activate', { pointerType, value: host.value });
  runtime.pointerType = 'virtual';
  const cooldown = () =>
    optional<typeof CooldownMs>(host, 'cooldownMs')?.applyCooldown(host);
  if (!isThenable(result) || !host.autoLoading) {
    cooldown();
    return;
  }
  if (!announceState(host, 'loading', 'promise')) return;
  state.pending = true;
  const settle = (error: unknown, failed: boolean) => {
    if (controller.signal.aborted || runtime.activation !== controller) return;
    host.onSettled?.(...(failed ? [error] : []));
    if (failed) emitButtonEvent(host, 'settled', { error });
    if (host.loading) {
      state.pending = false;
      return;
    }
    if (!failed)
      optional<typeof AnnounceLoaded>(
        host,
        'announceLoaded',
      )?.emitLoadedAnnouncement(host);
    applyFeedbackSoon(host, failed ? 'error' : 'success', 'promise', error);
    cooldown();
  };
  result.then(
    () => settle(undefined, false),
    (error: unknown) => settle(error, true),
  );
}

/** Runs the activation after the press paints when `defer-action` asks for it. */
export function activateAfterPaint(host: WarButton, native: Event): void {
  const runtime = getButtonRuntime(host);
  const pointerType = runtime.pointerType;
  const run = () => {
    runtime.pointerType = pointerType;
    runActivation(host, native);
  };
  const defer = optional<typeof DeferAction>(host, 'deferAction');
  if (defer) defer.deferActivation(host, run);
  else run();
}

/** Emits `war-click`, toggles, activates, routes links and submits forms. */
export function performClick(host: WarButton, event: MouseEvent): void {
  getButtonRuntime(host).lastOutcome = true;
  if (!emitButtonEvent(host, 'click', { type: host.type }, { cancelable: true })) {
    event.preventDefault();
    return;
  }
  optional<typeof Pressed>(host, 'pressed')?.togglePressed(host, event);
  const run = () => activateAfterPaint(host, event);
  const debounce = optional<typeof DebounceMs>(host, 'debounceMs');
  if (debounce) debounce.scheduleActivation(host, run);
  else run();
  if (host.href || host.as === 'a') {
    optional<typeof Navigate>(host, 'navigate')?.routeLink(host, event);
    return;
  }
  optional<typeof Type>(host, 'type')?.submitForm(host);
}

/** The click listener of the base element: blocks, guards, then performs. */
export function handleClick(host: WarButton, event: MouseEvent): void {
  const drop = () => {
    event.preventDefault();
    event.stopImmediatePropagation();
  };
  if (isButtonBlocked(host) || host.readOnly) {
    if (getButtonState(host).pending) emitIgnored(host, 'pending');
    drop();
    return;
  }
  if (
    optional<typeof SubmitGuard>(host, 'submitGuard')?.isSubmitBlocked(host)
  ) {
    drop();
    return;
  }
  const verdict = gateClick(host, event, () => {
    if (isButtonBlocked(host)) return;
    performClick(host, event);
    optional<typeof Href>(host, 'href')?.openDeferredLink(host);
  });
  if (verdict === 'now') performClick(host, event);
  else drop();
}

/** Opens the popup on keyboard activation, else clicks. */
function activateFromKeyboard(host: WarButton): void {
  const popup = optional<typeof PopupId>(host, 'popupId');
  if (popup && host.popupId && !host.expanded)
    void popup.openPopup(host, 'first');
  else host.click();
}

/** Escape ends the press, arrows open a popup, Enter and Space press. */
export function handleKeydown(host: WarButton, event: KeyboardEvent): void {
  const runtime = getButtonRuntime(host);
  const blocked = isButtonBlocked(host);
  if (event.key === 'Escape') {
    endPress(host, false, event);
    optional<typeof ConfirmMode>(host, 'confirmMode')?.disarm(host, 'escape');
    return;
  }
  const popup = optional<typeof PopupId>(host, 'popupId');
  if (
    popup &&
    host.popupId &&
    !blocked &&
    (event.key === 'ArrowDown' || event.key === 'ArrowUp')
  ) {
    event.preventDefault();
    void popup.openPopup(host, event.key === 'ArrowDown' ? 'first' : 'last');
    return;
  }
  if (event.key !== 'Enter' && event.key !== ' ') return;
  if (event.key === 'Enter' && (event.currentTarget as Element).matches('a[href]')) {
    runtime.pointerType = 'keyboard';
    return;
  }
  event.preventDefault();
  if (blocked || event.isComposing) return;
  if (event.repeat && !(host.allowKeyRepeat && event.key === 'Enter')) return;
  if (!startPress(host, 'keyboard', event)) return;
  if (event.key !== 'Enter' || host.holdToConfirmMs > 0) return;
  endPress(host, true, event);
  activateFromKeyboard(host);
}

/** Space and Enter release the keyboard press and activate. */
export function handleKeyup(host: WarButton, event: KeyboardEvent): void {
  if (event.key !== ' ' && event.key !== 'Enter') return;
  event.preventDefault();
  if (!getButtonRuntime(host).pressing) return;
  endPress(host, true, event);
  activateFromKeyboard(host);
}

/** Starts a pointer press with the primary button unless blocked. */
export function handlePointerDown(host: WarButton, event: PointerEvent): void {
  if (isButtonBlocked(host)) {
    event.preventDefault();
    return;
  }
  if (event.button > 0) return;
  const type = event.pointerType;
  startPress(host, type === 'touch' || type === 'pen' ? type : 'mouse', event);
}

/** Activates through every guard; resolves whether the action ran at once. */
export async function activate(host: WarButton): Promise<boolean> {
  await host.updateComplete;
  const runtime = getButtonRuntime(host);
  runtime.lastOutcome = false;
  host.click();
  return Boolean(runtime.lastOutcome);
}

/** Reproduces the full press lifecycle, then activates. */
export async function press(host: WarButton): Promise<boolean> {
  await host.updateComplete;
  if (isButtonBlocked(host) || !startPress(host, 'virtual')) return false;
  endPress(host, true);
  return activate(host);
}

/** Binds the press and click listeners to the base element on every render. */
export function createController(host: WarButton): WarFeatureController {
  void loadFeature(host, 'state');
  return {
    hostDisconnected() {
      const runtime = getButtonRuntime(host);
      runtime.activation?.abort();
      runtime.activation = undefined;
      runtime.pressing = runtime.swallowClick = false;
      getButtonState(host).pending = false;
    },
    updated() {
      const base = getButtonBase(host);
      if (!base) return;
      bindBaseListeners(host, 'click', {
        click: (event) => handleClick(host, event as MouseEvent),
        keydown: (event) => handleKeydown(host, event as KeyboardEvent),
        keyup: (event) => handleKeyup(host, event as KeyboardEvent),
        pointerdown: (event) => handlePointerDown(host, event as PointerEvent),
        pointerup: (event) => endPress(host, true, event),
        pointercancel: (event) => endPress(host, false, event),
        pointerleave: (event) => {
          if (!getButtonRuntime(host).pressing) return;
          getButtonRuntime(host).outside = true;
          endPress(host, false, event);
        },
        pointermove: (event) => handlePointerMove(host, event as PointerEvent),
        blur: (event) => {
          endPress(host, false, event);
          if (host.disarmOnBlur)
            optional<typeof ConfirmMode>(host, 'confirmMode')?.disarm(
              host,
              'blur',
            );
        },
      });
      const pressing = Boolean(getButtonRuntime(host).pressing);
      base.toggleAttribute('data-pressed', pressing);
      base.classList.toggle(host.pressedClassName || 'is-pressed', pressing);
    },
  };
}
