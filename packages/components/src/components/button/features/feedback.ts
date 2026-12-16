/**
 * Success and error feedback after an activation or `setState()`: the
 * `success`/`error` state, its text and its reset after `feedback-duration`.
 * Loaded by `success-text`, `error-text`, `feedback-duration`, or a settled
 * activation promise.
 */
import { css } from 'lit';
import { loadFeature, type WarFeatureController } from '../../../base/features.js';
import { getButtonLiveRegion } from '../button-content.js';
import { getButtonRuntime, getButtonState } from '../button-host.js';
import { getButtonString } from '../button-text.js';
import type { WarButton } from '../war-button.js';
import { emitStateChange } from './state.js';

export const styles = css`
  @layer war.components {
    [part='base'][data-state='success'] {
      outline: 2px solid var(--war-color-success);
    }

    [part='base'][data-state='error'] {
      outline: 2px dashed var(--war-color-danger);
    }
  }
`;

const FEEDBACK_TIMERS = new WeakMap<WarButton, ReturnType<typeof setTimeout>>();

/** Clears the feedback state and its text. */
export function closeFeedback(host: WarButton): void {
  clearTimeout(FEEDBACK_TIMERS.get(host));
  const runtime = getButtonRuntime(host);
  runtime.feedback = undefined;
  runtime.feedbackText = '';
  host.requestUpdate();
}

/** Returns the success or error text, from the props or the copy strings. */
export function getFeedbackText(
  host: WarButton,
  state: 'success' | 'error',
  error: unknown,
): string | undefined {
  const copying = host.copyText !== undefined;
  if (state === 'success')
    return (
      host.successText ?? (copying ? getButtonString(host, 'copied') : undefined)
    );
  if (typeof host.errorText === 'function') return host.errorText(error);
  return (
    host.errorText ?? (copying ? getButtonString(host, 'copyFailed') : undefined)
  );
}

/** Shows success or error; returns false when the change was vetoed. */
export function applyFeedback(
  host: WarButton,
  state: 'success' | 'error',
  source: 'promise' | 'api',
  error: unknown,
): boolean {
  if (!emitStateChange(host, state, source)) return false;
  clearTimeout(FEEDBACK_TIMERS.get(host));
  const runtime = getButtonRuntime(host);
  getButtonState(host).isPending = false;
  host.loading = false;
  runtime.feedback = state;
  const text = getFeedbackText(host, state, error);
  runtime.feedbackText = text ?? '';
  if (text) {
    void loadFeature(host, 'label');
    getButtonLiveRegion(
      host.ownerDocument,
      state === 'error' ? 'assertive' : 'polite',
    ).textContent = text;
  }
  if (host.feedbackDuration > 0)
    FEEDBACK_TIMERS.set(
      host,
      setTimeout(() => {
        if (emitStateChange(host, 'idle', 'timer')) closeFeedback(host);
      }, host.feedbackDuration),
    );
  host.requestUpdate();
  return true;
}

/** Loads the state feature and clears the timer on disconnect. */
export function createController(host: WarButton): WarFeatureController {
  void loadFeature(host, 'state');
  return {
    hostDisconnected() {
      clearTimeout(FEEDBACK_TIMERS.get(host));
    },
  };
}
