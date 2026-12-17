import { syncHostAttrs } from './slider-theming.js';
import { syncFormValue } from './slider-form-state.js';
import { formatExternalValue } from './slider-value.js';
import { getBounds } from './slider-option-getters.js';
import { getEffectiveType } from './slider-locale-props.js';
import { getEffectivePrecision, getEffectiveStep } from './slider-scale-getters.js';
import { getEffectiveCommitOn, getEffectiveValidateOn, getEffectiveDebounce } from './slider-validation-getters.js';
import { resolvePrecision, snapAndClamp } from './slider-model.js';
import type { WarSliderChangeSource, WarSliderInteractionCause, WarSliderEventDetail } from './slider-event-types.js';
import type { SliderHost } from './slider-host.js';
import { syncToMediaVolume } from './slider-media.js';
import { handleTriggerFeedback, syncToLinked } from './slider-feedback.js';
import { handleWarnTransition, syncValidity } from './slider-validation.js';
import { handleZoneTransition, emitClamp, emitSliderEvent } from './slider-events.js';
import { emitValueChangeAnnouncement } from './slider-announce.js';
import { syncPreviewEffectTarget } from './slider-media-controls.js';
import { emitOrScheduleChange } from './slider-commit.js';

/** Executes reconcileModel for the slider. */
export function syncReconcileModel(host: SliderHost, shouldEmitClamp: boolean): void {
  const raw = host.hasExplicitValue
    ? host.internalRaw
    : host.resolveDefaultRaw();
  syncReconcileFromRaw(host, raw, shouldEmitClamp);
}

/** Executes reconcileFromRaw for the slider. */
export function syncReconcileFromRaw(host: SliderHost, raw: number, shouldEmitClamp: boolean): void {
  const { min, max } = getBounds(host);
  const step = getEffectiveStep(host);
  const precision = getEffectivePrecision(host);
  const snapped = snapAndClamp(raw, min, max, step, precision);
  host.internalRaw = snapped.value;
  if (shouldEmitClamp && snapped.clamped && snapped.bound) {
    emitClamp(host, raw, snapped.value, min, max, snapped.bound);
  }
}

/** Executes applyRawChange for the slider. */
export function applyRawChange(host: SliderHost, candidateRaw: number, options: { programmatic: boolean; source: WarSliderChangeSource; cause: WarSliderInteractionCause; emitInput: boolean; emitChange: boolean; stepOverride?: number; skipSnap?: boolean; feedback?: boolean; },): boolean {
  if (!Number.isFinite(candidateRaw)) return false;
  const { min, max } = getBounds(host);
  const step = options.stepOverride ?? getEffectiveStep(host);
  const precision =
    options.stepOverride !== undefined
      ? resolvePrecision(
          host.precision,
          step,
          min,
          getEffectiveType(host),
        )
      : getEffectivePrecision(host);
  const prevRaw = host.internalRaw;
  const prevExternal = host.getValue();
  const prevDirty = host.isDirty;
  const prevHasExplicit = host.hasExplicitValue;

  const snapped = options.skipSnap
    ? {
        value: Number(
          Math.min(max, Math.max(min, candidateRaw)).toFixed(
            Math.max(precision, 4),
          ),
        ),
        clamped: candidateRaw < min || candidateRaw > max,
        bound:
          candidateRaw < min
            ? ('min' as const)
            : candidateRaw > max
              ? ('max' as const)
              : null,
      }
    : snapAndClamp(candidateRaw, min, max, step, precision);

  if (snapped.clamped && snapped.bound) {
    emitClamp(host, candidateRaw, snapped.value, min, max, snapped.bound);
  }

  let finalRaw = snapped.value;
  let linkedPeersToSync: Array<{ peer: SliderHost; value: number }> | null =
    null;
  if (
    !host.isRebalancing &&
    host.link.trim() &&
    host.total !== null &&
    Number.isFinite(host.total)
  ) {
    const rebalanced = host.computeLinkedRebalance(finalRaw);
    if (rebalanced) {
      finalRaw = rebalanced.activeValue;
      linkedPeersToSync = rebalanced.peerUpdates;
      host.linkMessage = rebalanced.constrained
        ? host.getMessage('sliderLinkLocked')
        : '';
    }
  }

  if (finalRaw === prevRaw) return false;

  const nextExternal = formatExternalValue(host, finalRaw);
  const detail: WarSliderEventDetail = {
    value: nextExternal,
    rawValue: finalRaw,
    previousValue: prevExternal,
    programmatic: options.programmatic,
    source: options.source,
    cause: options.cause,
  };

  if (host.controlled) {
    if (options.emitInput) {
      emitSliderEvent(host, 'war-slider-input', detail);
    }
    if (options.emitChange || (getEffectiveCommitOn(host) === 'immediate' && options.source === 'user')) {
      emitOrScheduleChange(host, detail);
    }
    return true;
  }

  if (options.emitInput) {
    const allowed = emitSliderEvent(host, 'war-slider-input', detail);
    if (!allowed) return false;
  }

  host.internalRaw = finalRaw;
  host.hasExplicitValue = true;
  host.isDirty = true;
  host.isWarningConfirmed = false;
  host.value = nextExternal;
  if (host.speed && finalRaw > 0 && host.isSpeedPaused) {
    host.isSpeedPaused = false;
  }
  if (!host.isChangeInitialized) {
    host.changeBaselineRaw = prevRaw;
    host.isChangeInitialized = true;
  }
  host.changeUpdateCount += 1;
  if (finalRaw > min && host.muted && !host.seek && (host.muteButton || host.media)) {
    host.setMuted(false, false);
  }
  syncToMediaVolume(host);
  syncPreviewEffectTarget(host);
  syncFormValue(host);
  syncValidity(host);
  syncHostAttrs(host);
  syncToLinked(host);
  host.requestUpdate();

  if (linkedPeersToSync) {
    host.applyLinkedPeerUpdates(linkedPeersToSync);
  }

  if (options.feedback && !options.programmatic) {
    handleTriggerFeedback(host, finalRaw, min, max);
  }

  handleZoneTransition(host, finalRaw, nextExternal, !options.programmatic);
  handleWarnTransition(host);

  if (
    getEffectiveValidateOn(host) === 'input' ||
    getEffectiveValidateOn(host) === 'always'
  ) {
    void host.validate({ show: true, silent: true });
  }

  const shouldEmitChange =
    options.emitChange ||
    (getEffectiveCommitOn(host) === 'immediate' && options.source === 'user');

  if (shouldEmitChange) {
    const committed = emitOrScheduleChange(host, detail);
    if (!committed) {
      host.internalRaw = prevRaw;
      host.hasExplicitValue = prevHasExplicit;
      host.isDirty = prevDirty;
      host.value = prevExternal;
      syncFormValue(host);
      syncValidity(host);
      syncHostAttrs(host);
      syncToLinked(host);
      host.requestUpdate();
      return false;
    }
    if (host.isConnected && getEffectiveDebounce(host) === 0) {
      emitValueChangeAnnouncement(host);
    }
  }
  return true;
}
