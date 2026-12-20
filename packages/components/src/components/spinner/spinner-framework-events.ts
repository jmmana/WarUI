import type { WarSpinnerTaskSummary } from './spinner-control.js';
import type { WarSpinnerDiagnosticsEventDetail,WarSpinnerStallDetail } from './spinner-reliability.js';
import { type WarSpinnerCancelDetail,type WarSpinnerEscalateDetail,type WarSpinnerLifecycleDetail,type WarSpinnerMessageChangeDetail,type WarSpinnerRetryDetail,type WarSpinnerSettled,type WarSpinnerStageChangeDetail } from './war-spinner.js';

/** Detail of `war-countchange`. */
export interface WarSpinnerCountChangeDetail {
  count: number;
}

/** Detail of `war-modechange`. */
export interface WarSpinnerModeChangeDetail {
  determinate: boolean;
}

/** Detail of `war-settle`. */
export interface WarSpinnerSettleDetail {
  result: WarSpinnerSettled;
  pending: number;
}

/** Detail of `war-restore`. */
export interface WarSpinnerRestoreDetail {
  active: boolean;
  elapsed: number;
}

/** Every event emitted by `WarSpinner` with its typed `CustomEvent` detail. */
export interface WarSpinnerEventMap {
  'war-cancel': CustomEvent<WarSpinnerCancelDetail>;
  'war-countchange': CustomEvent<WarSpinnerCountChangeDetail>;
  'war-show': CustomEvent<WarSpinnerLifecycleDetail>;
  'war-hide': CustomEvent<WarSpinnerLifecycleDetail>;
  'war-timeout': CustomEvent<WarSpinnerLifecycleDetail>;
  'war-modechange': CustomEvent<WarSpinnerModeChangeDetail>;
  'war-settle': CustomEvent<WarSpinnerSettleDetail>;
  'war-escalate': CustomEvent<WarSpinnerEscalateDetail>;
  'war-stagechange': CustomEvent<WarSpinnerStageChangeDetail>;
  'war-retry': CustomEvent<WarSpinnerRetryDetail>;
  'war-taskchange': CustomEvent<WarSpinnerTaskSummary>;
  'war-restore': CustomEvent<WarSpinnerRestoreDetail>;
  'war-spinner-message-change': CustomEvent<WarSpinnerMessageChangeDetail>;
  'war-spinner-stall': CustomEvent<WarSpinnerStallDetail>;
  'war-spinner-diagnostics': CustomEvent<WarSpinnerDiagnosticsEventDetail>;
}

export type WarSpinnerEventName = keyof WarSpinnerEventMap;

/** Event names in declaration order for listeners and documentation. */
export const spinnerEventNames: readonly WarSpinnerEventName[] = Object.freeze([
  'war-cancel',
  'war-countchange',
  'war-show',
  'war-hide',
  'war-timeout',
  'war-modechange',
  'war-settle',
  'war-escalate',
  'war-stagechange',
  'war-retry',
  'war-taskchange',
  'war-restore',
  'war-spinner-message-change',
  'war-spinner-stall',
  'war-spinner-diagnostics',
]);

/** Subscribes to a typed spinner event and returns the unsubscribe callback. */
export function listenSpinner<K extends WarSpinnerEventName>(
  element: EventTarget,
  name: K,
  listener: (event: WarSpinnerEventMap[K]) => void,
): () => void {
  const handler = (event: Event): void =>
    listener(event as WarSpinnerEventMap[K]);
  element.addEventListener(name, handler);
  return () => element.removeEventListener(name, handler);
}
