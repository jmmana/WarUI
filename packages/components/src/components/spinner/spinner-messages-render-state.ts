import { getFailureText, getSuccessText } from './spinner-role-semantics.js';
import { html } from 'lit';
import { WarUITestMode } from '../../base/dev-warn.js';
import { clamp } from '../../base/variants.js';
import { DEFAULT_DURATION_MS } from './spinner-constants.js';
import { normalizeStages,taskSummaryText } from './spinner-control.js';
import type { SpinnerHost } from './spinner-host.js';
import { joinSyncGroup,leaveSyncGroup,parseMessages } from './spinner-shared.js';
import { viewRoot } from './spinner-portal-service.js';
import { getResolvedTransition } from './spinner-progress-state.js';
import { getEscalationMessage } from './spinner-timers-escalation.js';

/** Executes settle for WarSpinner. */
export function handleSettle(host: SpinnerHost, from: number): void {
  const ring = viewRoot(host).querySelector('.ring');
  const duration = getResolvedTransition(host);
  if (
    !ring ||
    !duration ||
    reducedMotion(host) ||
    WarUITestMode.instantTransitions
  )
    return;
  if (typeof ring.animate !== 'function') return;
  ring.animate(
    [{ transform: `rotate(${from}deg)` }, { transform: 'rotate(270deg)' }],
    { duration, easing: 'ease-out' },
  );
}

/** Executes stopTimer for WarSpinner. */
export function stopTimer(host: SpinnerHost): void {
  if (host.timer !== undefined) clearInterval(host.timer);
  host.timer = undefined;
}

/** Computes resolvedCycleMs for WarSpinner. */
export function resolvedCycleMs(host: SpinnerHost): number {
  const speed = clamp(host.speed, 0.1, 10, 1);
  const baseDuration =
    typeof host.duration === 'number' &&
    Number.isFinite(host.duration) &&
    host.duration > 0
      ? clamp(host.duration, 16, 600000)
      : undefined;
  return Math.round((baseDuration ?? DEFAULT_DURATION_MS) / speed);
}

/** Executes syncGroupClock for WarSpinner. */
export function syncGroupClock(host: SpinnerHost): void {
  const next =
    host.isConnected && host.presented && host.running
      ? host.syncGroup?.trim() || undefined
      : undefined;
  if (host.activeSyncGroup && host.activeSyncGroup !== next) {
    leaveSyncGroup(host, host.activeSyncGroup);
    host.activeSyncGroup = undefined;
  }
  if (!next) {
    host.syncOffsetMs = 0;
    return;
  }
  if (host.activeSyncGroup !== next) {
    host.activeSyncGroup = next;
    const elapsed = joinSyncGroup(host, next);
    const cycle = resolvedCycleMs(host);
    host.syncOffsetMs = cycle > 0 ? elapsed % cycle : 0;
  }
}

/** Computes resolvedMessages for WarSpinner. */
export function resolvedMessages(host: SpinnerHost): string[] {
  return parseMessages(host.messages);
}

/** Computes currentMessage for WarSpinner. */
export function getCurrentMessage(host: SpinnerHost): string | undefined {
  const list = resolvedMessages(host);
  if (list.length === 0 || !host.presented || host.resolvedOutcome !== undefined)
    return undefined;
  return list[host.messageIndex % list.length];
}

/** Executes stopMessageTimer for WarSpinner. */
export function stopMessageTimer(host: SpinnerHost): void {
  if (host.messageTimer !== undefined) clearInterval(host.messageTimer);
  host.messageTimer = undefined;
}

/** Computes labelText for WarSpinner. */
export function labelText(host: SpinnerHost): string {
  const raw = (host.label ?? '').trim();
  const label = raw === 'Loading' ? host.strings.loadingLabel : raw;
  const state = host.paused ? (host.pausedText ?? '').trim() : '';
  return state ? (label ? `${label} (${state})` : state) : label;
}

/** Computes progressName for WarSpinner. */
export function getProgressName(host: SpinnerHost): string {
  const raw = (host.label ?? '').trim();
  if (raw !== 'Loading') return labelText(host) || host.strings.progressLabel;
  const state = host.paused ? (host.pausedText ?? '').trim() : '';
  const label = host.strings.progressLabel;
  return state ? `${label} (${state})` : label;
}

/** Computes statusMessages for WarSpinner. */
export function getStatusMessages(host: SpinnerHost): { polite: string; assertive: string } {
  const outcome = host.resolvedOutcome;
  if (outcome === 'error')
    return { polite: '', assertive: host.outcomeMessage ?? getFailureText(host) };
  if (outcome === 'success')
    return { polite: host.outcomeMessage ?? getSuccessText(host), assertive: '' };
  const parts = [
    getEscalationMessage(host),
    host.stageInfo?.text ?? '',
    taskSummaryText(host.taskSummary),
    host.restored ? 'Loading restored' : '',
  ].filter((part) => part !== '');
  return { polite: parts.join(' · '), assertive: '' };
}

/** Computes hasLiveRegions for WarSpinner. */
export function hasLiveRegions(host: SpinnerHost): boolean {
  return (
    host.escalation ||
    host.resolvedOutcome !== undefined ||
    host.trackOutcome ||
    host.persist ||
    host.taskMap.size > 0 ||
    normalizeStages(host.stages).length > 0
  );
}

/** Executes renderMark for WarSpinner. */
export function renderMark(host: SpinnerHost) {
  const success = host.resolvedOutcome === 'success';
  return html`<svg
    part="mark"
    class="mark"
    viewBox="0 0 24 24"
    aria-hidden="true"
    focusable="false"
    ><path d=${success ? 'M5 12.5l4.5 4.5L19 7.5' : 'M6 6l12 12M18 6L6 18'}
  /></svg>`;
}

/** Computes reducedMotion for WarSpinner. */
export function reducedMotion(host: SpinnerHost): boolean {
  if (!host.respectReducedMotion) return false;
  if (host.motionQuery && host.motionReduced) return true;
  return (
    host.ownerDocument.defaultView?.matchMedia?.(
      '(prefers-reduced-motion: reduce)',
    )?.matches ?? false
  );
}

/** Executes currentAngle for WarSpinner. */
export function getCurrentAngle(host: SpinnerHost): number | undefined {
  const ring = viewRoot(host).querySelector('.ring.turning');
  if (!ring) return undefined;
  const transform = host.ownerDocument.defaultView?.getComputedStyle(ring)
    .transform;
  const match = /^matrix\(([^)]+)\)$/.exec(transform ?? '');
  const [a, b] = (match?.[1] ?? '').split(',').map(Number);
  if (a === undefined || b === undefined || !Number.isFinite(a + b))
    return undefined;
  const degrees = (Math.atan2(b, a) * 180) / Math.PI;
  return ((((degrees + 90) % 360) + 360) % 360) - 90;
}
