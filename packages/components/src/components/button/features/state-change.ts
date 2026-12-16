/**
 * `war-before-state-change` (cancelable) and `war-state-change` events.
 * Loaded when a listener for either event is added.
 */
import { loadFeature, type WarFeatureController } from '../../../base/features.js';
import { emitButtonEvent } from '../button-host.js';
import type { WarButton } from '../war-button.js';
import { getState } from './state.js';

/** Emits the state-change events; false when the transition was vetoed. */
export function emitStateChange(
  host: WarButton,
  to: string,
  source: 'user' | 'promise' | 'timer' | 'api' | 'prop',
): boolean {
  const detail = { from: getState(host).state, to, source };
  if (!emitButtonEvent(host, 'before-state-change', detail, { cancelable: true }))
    return false;
  queueMicrotask(() => emitButtonEvent(host, 'state-change', detail));
  return true;
}

/** Loads the state feature this one reports on. */
export function createController(host: WarButton): WarFeatureController {
  void loadFeature(host, 'state');
  return {};
}
