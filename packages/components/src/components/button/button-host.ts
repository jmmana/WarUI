/**
 * Plumbing the button's features share: the host type with its private state,
 * the per-host runtime record, events, listeners, inline styles, development
 * warnings and the blocked/busy rules. Imported only by features, so it never
 * loads with the core.
 */
import { isDevMode } from '../../base/dev-warn.js';
import { enumOr } from '../../base/variants.js';
import { featureModule, loadFeature } from '../../base/features.js';
import type { WarButton, WarButtonDevWarning } from './war-button.js';
import type { WarButtonActivateEvent } from './button-state.js';
import type { ResolvedButtonProviderConfig } from './button-config.js';
import type * as Development from './features/development.js';

export { getButtonState } from '../../functions/dom/get-button-state.js';
export { getButtonRuntime } from '../../functions/dom/get-button-runtime.js';
export { getButtonId } from '../../functions/dom/get-button-id.js';
export { getButtonBase } from '../../functions/dom/get-button-base.js';
export { emitButtonEvent } from '../../functions/dom/emit-button-event.js';
export { isButtonDevelopment } from '../../functions/dom/is-button-development.js';
export { emitDevWarning } from '../../functions/dom/emit-dev-warning.js';
export { isHardDisabled } from '../../functions/dom/is-hard-disabled.js';
export { isSoftDisabled } from '../../functions/dom/is-soft-disabled.js';
export { isButtonBusy } from '../../functions/dom/is-button-busy.js';
export { isButtonBlocked } from '../../functions/dom/is-button-blocked.js';
export { applyListeners } from '../../functions/dom/apply-listeners.js';
export { applyBaseListeners } from '../../functions/dom/apply-base-listeners.js';
export { setBaseStyles } from '../../functions/dom/set-base-styles.js';
export { getSlottedLabelText } from '../../functions/dom/get-slotted-label-text.js';
export { isLabelHidden } from '../../functions/dom/is-label-hidden.js';
export { syncDescribedBy } from '../../functions/dom/sync-described-by.js';
export { applyEnumFallback } from '../../functions/dom/apply-enum-fallback.js';
export { createAncestorObserver } from '../../functions/dom/create-ancestor-observer.js';
export { emitModifierVariantWarning } from '../../functions/dom/emit-modifier-variant-warning.js';

/** The private reactive state the core declares for its features. */
export interface ButtonState {
  isPending: boolean;
  isDisabledByForm: boolean;
  requestedState: 'idle' | 'loading' | 'success' | 'error' | undefined;
}

/** Per-host state shared by several features; every field starts unset. */
export interface ButtonRuntime {
  id?: string;
  ripples?: { live: HTMLElement[]; pool: HTMLElement[] };
  hold?: { progress: number; timer?: ReturnType<typeof setInterval> };
  cooling?: boolean;
  feedback?: 'success' | 'error';
  feedbackText?: string;
  spinnerShown?: boolean;
  lockedWidth?: number;
  pressing?: boolean;
  outside?: boolean;
  armed?: boolean;
  asking?: boolean;
  checking?: boolean;
  pointerType?: WarButtonActivateEvent['pointerType'];
  swallowClick?: boolean;
  lastAccepted?: number;
  lastOutcome?: boolean;
  approved?: () => void;
  submitting?: boolean;
  activation?: AbortController;
  isLabelTruncated?: boolean;
  isMultiline?: boolean;
  tooltipOpen?: boolean;
  tooltipDismissed?: boolean;
  hasStartSlot?: boolean;
  hasEndSlot?: boolean;
  resolvedDir?: 'ltr' | 'rtl';
  provider?: ResolvedButtonProviderConfig;
}

export const RUNTIMES = new WeakMap<Element, ButtonRuntime>();
export const idCounter = { next: 0 };

export const BOUND = new WeakMap<EventTarget, Set<string>>();

export const BASE_STYLES = new WeakMap<
  Element,
  Map<string, Record<string, string | undefined>>
>();
