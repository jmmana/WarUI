/**
 * Interaction state: the `getState()` snapshot, `setState()`, `reset()` and
 * the state attributes (`aria-busy`, `aria-disabled`, `data-state`,
 * `data-war-state`). Loaded by every feature that changes the state.
 */
import { setAttributeValue } from '../../../base/attributes.js';
import {
  featureModule,
  loadFeature,
  type WarFeatureController,
} from '../../../base/features.js';
import {
  getButtonBase,
  getButtonRuntime,
  isButtonBlocked,
  isButtonBusy,
  isHardDisabled,
  isSoftDisabled,
  getButtonState,
} from '../button-host.js';
import {
  resolveButtonState,
  type WarButtonStateSnapshot,
} from '../button-state.js';
import type { WarButton } from '../war-button.js';
import type * as Feedback from './feedback.js';
import type * as Loading from './loading.js';
import type * as StateChange from './state-change.js';
import type * as SubmitGuard from './submit-guard.js';

type RequestedState = 'idle' | 'loading' | 'success' | 'error';

/** Returns the serialisable snapshot of the current interaction state. */
export function getState(host: WarButton): WarButtonStateSnapshot {
  const runtime = getButtonRuntime(host);
  const flags = {
    disabled: isHardDisabled(host),
    softDisabled: isSoftDisabled(host),
    loading: isButtonBusy(host),
    cooldown: Boolean(runtime.cooling),
    feedback: runtime.feedback,
    readOnly: host.readOnly,
    selected: host.pressed === true,
  };
  return {
    ...flags,
    state: resolveButtonState(flags),
    spinnerVisible: Boolean(runtime.spinnerShown),
  };
}

/** Announces a state change; false when a `war-before-state-change` listener vetoed it. */
export function emitStateChange(
  host: WarButton,
  to: string,
  source: 'user' | 'promise' | 'timer' | 'api' | 'prop',
): boolean {
  return (
    featureModule<typeof StateChange>(host, 'stateChange')?.emitStateChange(
      host,
      to,
      source,
    ) ?? true
  );
}

/** Shows success or error feedback, loading the feedback feature first when needed. */
export function applyFeedbackSoon(
  host: WarButton,
  state: 'success' | 'error',
  source: 'promise' | 'api',
  error: unknown,
): boolean {
  const feedback = featureModule<typeof Feedback>(host, 'feedback');
  if (feedback) return feedback.applyFeedback(host, state, source, error);
  void loadFeature<typeof Feedback>(host, 'feedback').then((module) =>
    module?.applyFeedback(host, state, source, error),
  );
  return true;
}

/** Moves to a state programmatically; returns false when vetoed. */
export function setState(host: WarButton, state: RequestedState): boolean {
  if (state === 'success' || state === 'error')
    return applyFeedbackSoon(host, state, 'api', undefined);
  if (!emitStateChange(host, state, 'api')) return false;
  featureModule<typeof Feedback>(host, 'feedback')?.closeFeedback(host);
  getButtonState(host).isPending = state === 'loading';
  if (state === 'idle') host.loading = false;
  return true;
}

/** Cancels timers and pending work and returns to idle. */
export function applyReset(host: WarButton): void {
  const runtime = getButtonRuntime(host);
  runtime.activation?.abort();
  runtime.activation = undefined;
  featureModule<typeof SubmitGuard>(host, 'submitGuard')?.setSubmitted(host, false);
  featureModule<typeof Loading>(host, 'loading')?.closeSpinnerTimer(host);
  getButtonState(host).isPending = false;
  host.loading = false;
  runtime.spinnerShown = false;
  featureModule<typeof Feedback>(host, 'feedback')?.closeFeedback(host);
  host.requestUpdate();
}

/** Writes the state attributes on the base element and the host. */
export function syncStateAttributes(host: WarButton): void {
  const base = getButtonBase(host);
  const state = getState(host);
  setAttributeValue(base, 'aria-busy', String(isButtonBusy(host)));
  setAttributeValue(base, 'aria-disabled', String(isButtonBlocked(host)));
  setAttributeValue(base, 'data-state', state.state);
  setAttributeValue(host, 'data-war-state', state.state);
}

/** Applies a state requested before this feature loaded, then keeps the attributes in sync. */
export function createController(host: WarButton): WarFeatureController {
  return {
    willUpdate() {
      const requested = getButtonState(host).requestedState;
      if (requested === undefined) return;
      getButtonState(host).requestedState = undefined;
      setState(host, requested);
    },
    updated() {
      syncStateAttributes(host);
    },
  };
}
