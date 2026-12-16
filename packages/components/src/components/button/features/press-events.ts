/**
 * Press lifecycle reports: `onPressStart`, `onPressUp`, `onPressEnd`,
 * `onPressCancel`, `onPressChange` and the `war-press-*` events.
 */
import { loadFeature, type WarFeatureController } from '../../../base/features.js';
import { emitButtonEvent } from '../button-host.js';
import type { WarButtonPressEvent } from '../button-press.js';
import type { WarButton } from '../war-button.js';

const CALLBACKS = {
  start: 'onPressStart',
  up: 'onPressUp',
  cancel: 'onPressCancel',
  end: 'onPressEnd',
} as const;

/** Calls the press callback and emits `war-press-<phase>`. */
export function emitPressEvent(
  host: WarButton,
  phase: keyof typeof CALLBACKS,
  event: WarButtonPressEvent,
): void {
  host[CALLBACKS[phase]]?.(event);
  emitButtonEvent(host, `press-${phase}`, event);
}

/** Loads the activation feature that reports presses. */
export function createController(host: WarButton): WarFeatureController {
  void loadFeature(host, 'click');
  return {};
}
