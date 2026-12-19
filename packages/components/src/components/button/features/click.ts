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
  applyBaseListeners,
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
import { emitStateChange, applyFeedbackSoon } from './state.js';
import { handlePressEnd, handlePointerMove, handlePointerDown } from '../button-click-pointer.js';
import { handleKeydown, handleKeyup } from '../button-click-keyboard.js';

/** True when the click is dropped: swallowed, double-clicked, throttled or already pending. */
export function isClickGuarded(host: WarButton): boolean {
  const runtime = getButtonRuntime(host);
  if (runtime.swallowClick) {
    runtime.swallowClick = false;
    return true;
  }
  if (isRateLimited(runtime.lastAccepted, host.doubleClickGuard)) {
    emitIgnored(host, 'double-click');
    return true;
  }
  if (isRateLimited(runtime.lastAccepted, host.throttleMs)) {
    emitIgnored(host, 'throttle');
    return true;
  }
  if (runtime.checking || runtime.asking) {
    emitIgnored(host, 'pending');
    return true;
  }
  return false;
}

/**
 * Decides what a click does: `now` runs it synchronously, `deferred` runs
 * `perform` later, `rejected` drops it.
 */
export function resolveClickVerdict(
  host: WarButton,
  native: Event,
  perform: () => void,
): 'now' | 'deferred' | 'rejected' {
  if (isClickGuarded(host)) return 'rejected';
  const runtime = getButtonRuntime(host);
  const accept = () => {
    runtime.lastAccepted = Date.now();
    featureModule<typeof Haptic>(host, 'haptic')?.applyHaptic(host);
  };
  const run = () => {
    accept();
    perform();
  };
  if (host.holdToConfirmMs > 0) {
    featureModule<typeof HoldToConfirmMs>(host, 'holdToConfirmMs')?.setHoldApproval(
      host,
      run,
    );
    return 'rejected';
  }
  const confirm = featureModule<typeof ConfirmMode>(host, 'confirmMode');
  if (confirm?.handleTwoStepClick(host)) return 'rejected';
  const proceed = () => {
    if (!confirm?.openConfirm(host, run)) run();
  };
  const verdict = featureModule<typeof OnBeforeActivate>(
    host,
    'onBeforeActivate',
  )?.resolveBeforeActivate(host, native, proceed);
  if (verdict) return verdict;
  if (confirm?.openConfirm(host, run)) return 'deferred';
  accept();
  return 'now';
}

/** Runs the activation handler, or the copy, and follows a returned promise. */
export function handleActivation(host: WarButton, native: Event | undefined): void {
  const runtime = getButtonRuntime(host);
  const state = getButtonState(host);
  if (host.pendingPolicy === 'restart') runtime.activation?.abort();
  const controller = new AbortController();
  runtime.activation = controller;
  const pointerType = runtime.pointerType ?? 'virtual';
  const copy = featureModule<typeof CopyText>(host, 'copyText');
  const result =
    host.copyText !== undefined && copy
      ? copy.handleCopy(host, host.copyText)
      : host.onActivate?.({
          pointerType,
          signal: controller.signal,
          nativeEvent: native,
          value: host.value,
        });
  featureModule<typeof PerfMarks>(host, 'perfMarks')?.emitActivationMark(host);
  emitButtonEvent(host, 'activate', { pointerType, value: host.value });
  runtime.pointerType = 'virtual';
  const cooldown = () =>
    featureModule<typeof CooldownMs>(host, 'cooldownMs')?.applyCooldown(host);
  if (!isThenable(result) || !host.autoLoading) {
    cooldown();
    return;
  }
  if (!emitStateChange(host, 'loading', 'promise')) return;
  state.isPending = true;
  const settle = (error: unknown, failed: boolean) => {
    if (controller.signal.aborted || runtime.activation !== controller) return;
    host.onSettled?.(...(failed ? [error] : []));
    if (failed) emitButtonEvent(host, 'settled', { error });
    if (host.loading) {
      state.isPending = false;
      return;
    }
    if (!failed)
      featureModule<typeof AnnounceLoaded>(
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
export function handleActivationAfterPaint(host: WarButton, native: Event): void {
  const runtime = getButtonRuntime(host);
  const pointerType = runtime.pointerType;
  const run = () => {
    runtime.pointerType = pointerType;
    handleActivation(host, native);
  };
  const defer = featureModule<typeof DeferAction>(host, 'deferAction');
  if (defer) defer.handleDeferredActivation(host, run);
  else run();
}

/** Emits `war-click`, toggles, activates, routes links and submits forms. */
export function handleAcceptedClick(host: WarButton, event: MouseEvent): void {
  getButtonRuntime(host).lastOutcome = true;
  if (!emitButtonEvent(host, 'click', { type: host.type }, { cancelable: true })) {
    event.preventDefault();
    return;
  }
  featureModule<typeof Pressed>(host, 'pressed')?.togglePressed(host, event);
  const run = () => handleActivationAfterPaint(host, event);
  const debounce = featureModule<typeof DebounceMs>(host, 'debounceMs');
  if (debounce) debounce.handleDebouncedActivation(host, run);
  else run();
  if (host.href || host.as === 'a') {
    featureModule<typeof Navigate>(host, 'navigate')?.handleLinkRouting(host, event);
    return;
  }
  featureModule<typeof Type>(host, 'type')?.handleFormAction(host);
}

/** The click listener of the base element: blocks, guards, then performs. */
export function handleClick(host: WarButton, event: MouseEvent): void {
  const drop = () => {
    event.preventDefault();
    event.stopImmediatePropagation();
  };
  if (isButtonBlocked(host) || host.readOnly) {
    if (getButtonState(host).isPending) emitIgnored(host, 'pending');
    drop();
    return;
  }
  if (
    featureModule<typeof SubmitGuard>(host, 'submitGuard')?.isSubmitBlocked(host)
  ) {
    drop();
    return;
  }
  const verdict = resolveClickVerdict(host, event, () => {
    if (isButtonBlocked(host)) return;
    handleAcceptedClick(host, event);
    featureModule<typeof Href>(host, 'href')?.openDeferredLink(host);
  });
  if (verdict === 'now') handleAcceptedClick(host, event);
  else drop();
}

/** Activates through every guard; resolves whether the action ran at once. */
export async function handleActivateRequest(host: WarButton): Promise<boolean> {
  await host.updateComplete;
  const runtime = getButtonRuntime(host);
  runtime.lastOutcome = false;
  host.click();
  return Boolean(runtime.lastOutcome);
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
      getButtonState(host).isPending = false;
    },
    updated() {
      const base = getButtonBase(host);
      if (!base) return;
      applyBaseListeners(host, 'click', {
        click: (event) => handleClick(host, event as MouseEvent),
        keydown: (event) => handleKeydown(host, event as KeyboardEvent),
        keyup: (event) => handleKeyup(host, event as KeyboardEvent),
        pointerdown: (event) => handlePointerDown(host, event as PointerEvent),
        pointerup: (event) => handlePressEnd(host, true, event),
        pointercancel: (event) => handlePressEnd(host, false, event),
        pointerleave: (event) => {
          if (!getButtonRuntime(host).pressing) return;
          getButtonRuntime(host).outside = true;
          handlePressEnd(host, false, event);
        },
        pointermove: (event) => handlePointerMove(host, event as PointerEvent),
        blur: (event) => {
          handlePressEnd(host, false, event);
          if (host.disarmOnBlur)
            featureModule<typeof ConfirmMode>(host, 'confirmMode')?.closeArmedConfirm(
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

export { setPressing, handlePressStart, handlePressEnd, handlePointerMove, handlePointerDown, handlePressRequest } from '../button-click-pointer.js';
export { handleKeydown, handleKeyup } from '../button-click-keyboard.js';
