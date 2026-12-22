import { applyRawChange } from './slider-change.js';
import { syncToLinked } from './slider-feedback.js';
import { syncHostAttrs } from './slider-theming.js';
import { syncFormValue } from './slider-form-state.js';
import { emitSliderEvent } from './slider-events.js';
import { getBounds } from './slider-option-getters.js';
import { getEffectiveDebounce, isInteractionLockedState } from './slider-validation-getters.js';
import { isVisuallyReversedState } from './slider-locale-props.js';
import { getEffectiveFineStep, getEffectiveCoarseStep, getEffectiveOrientation } from './slider-scale-getters.js';
import type { SliderHost } from './slider-host.js';
import type { WarSliderInteractionCause } from './slider-event-types.js';
import { applyPointerMagnet, computeRawFromPointer, handleBeginPointerDrag, handleClearJumpAnimation } from './slider-pointer.js';
import { emitValueChangeAnnouncement } from './slider-announce.js';
import { applyStreamRaw } from './slider-streaming.js';
import { handleCancelHold } from './slider-hold.js';
import { emitOrScheduleChange } from './slider-commit.js';

/** Executes onTrackPointerMove for the slider. */
export function handleTrackPointerMove(host: SliderHost, event: PointerEvent): void {
  if (host.seek && !host.isDragging) {
    const hoverRaw = computeRawFromPointer(host, event.clientX, event.clientY, 0);
    if (hoverRaw !== null) {
      host.scrubHoverRaw = hoverRaw;
    }
  }
  if (isInteractionLockedState(host)) return;

  if (handleTouchPendingMove(host, event)) return;

  if (!host.isDragging || host.activePointerId !== event.pointerId) {
    return;
  }

  handleClearJumpAnimation(host);

  const vertical = getEffectiveOrientation(host) === 'vertical';
  const crossDelta = vertical
    ? event.clientX - host.dragStartClientX
    : event.clientY - host.dragStartClientY;
  const fineActive = event.altKey || Math.abs(crossDelta) > 48;
  const coarseActive = !fineActive && event.shiftKey;
  host.activeStepMode = fineActive
    ? 'fine'
    : coarseActive
      ? 'coarse'
      : 'normal';

  const { candidate, stepOverride } = computePointerCandidate(host, fineActive, vertical, event, coarseActive);

  applyPointerCandidate(host, candidate, stepOverride);
}

/** Promotes a pending touch to a drag once it moves far enough. */
function handleTouchPendingMove(host: SliderHost, event: PointerEvent): boolean {
  if (host.touchPending && host.touchPending.pointerId === event.pointerId) {
    const dx = Math.abs(event.clientX - host.touchPending.startX);
    const dy = Math.abs(event.clientY - host.touchPending.startY);
    const vertical = getEffectiveOrientation(host) === 'vertical';
    const primary = vertical ? dy : dx;
    const cross = vertical ? dx : dy;
    if (primary > 6 && primary >= cross) {
      const pending = host.touchPending;
      host.touchPending = null;
      handleBeginPointerDrag(host, event.pointerId, event.clientX, event.clientY, pending.track, 0, pending.cause, true);
    }
    return true;
  }
  return false;
}

/** Computes the candidate raw value and step override for a drag move. */
function computePointerCandidate(host: SliderHost, fineActive: boolean, vertical: boolean, event: PointerEvent, coarseActive: boolean) {
  let candidate: number | null = null;
  let stepOverride: number | undefined;

  if (fineActive) {
    const pos = vertical ? event.clientY : event.clientX;
    if (host.precisionAnchorRaw === null) {
      host.precisionAnchorRaw = host.internalRaw;
      host.precisionAnchorPos = pos;
    }
    const track = event.currentTarget as HTMLElement;
    const rect = host.dragTrackRect ?? (() => {
      host.perfLayoutReadCount += 1;
      return track.getBoundingClientRect();
    })();
    const trackLen = vertical ? rect.height : rect.width;
    if (trackLen > 0) {
      const { min, max } = getBounds(host);
      const deltaPx = pos - host.precisionAnchorPos;
      const signedPx =
        (vertical
          ? isVisuallyReversedState(host)
            ? deltaPx
            : -deltaPx
          : isVisuallyReversedState(host)
            ? -deltaPx
            : deltaPx) * 0.25;
      candidate =
        host.precisionAnchorRaw + (signedPx / trackLen) * (max - min);
      stepOverride = getEffectiveFineStep(host);
    }
  } else {
    host.precisionAnchorRaw = null;
    const raw = computeRawFromPointer(host, event.clientX, event.clientY, host.dragOffsetPx);
    if (raw !== null) {
      candidate = coarseActive ? raw : applyPointerMagnet(host, raw);
      if (coarseActive) stepOverride = getEffectiveCoarseStep(host);
    }
  }
  return { candidate, stepOverride };
}

/** Applies the pointer-derived candidate value to the slider. */
function applyPointerCandidate(host: SliderHost, candidate: number | null, stepOverride: number | undefined) {
  if (candidate !== null) {
    const moved = applyRawChange(host, candidate, {
      programmatic: false,
      source: 'user',
      cause: host.dragCause,
      emitInput: true,
      emitChange: false,
      stepOverride,
      feedback: true,
    });
    if (moved) host.isDragChanged = true;
  }
}

/** Executes onTrackPointerUp for the slider. */
export function handleTrackPointerUp(host: SliderHost, event: PointerEvent): void {
  if (host.isHolding && host.holdSource === 'pointer') {
    if (host.holdPointerId === event.pointerId) {
      handleCancelHold(host, true);
    }
    return;
  }

  if (host.touchPending && host.touchPending.pointerId === event.pointerId) {
    const pending = host.touchPending;
    host.touchPending = null;
    host.isPressed = false;
    if (host.trackClick) {
      handleBeginPointerDrag(host, event.pointerId, event.clientX, event.clientY, pending.track, 0, 'track', true);
      handleFinishPointerDrag(host, pending.track, event.pointerId);
    }
    return;
  }

  if (!host.isDragging || host.activePointerId !== event.pointerId) return;
  handleFinishPointerDrag(host, event.currentTarget as HTMLElement, event.pointerId);
}

/** Executes onTrackLostPointerCapture for the slider. */
export function handleTrackLostPointerCapture(host: SliderHost, event: PointerEvent): void {
  if (host.isHolding && host.holdSource === 'pointer') {
    if (host.holdPointerId === event.pointerId) {
      handleCancelHold(host, true);
    }
    return;
  }
  if (!host.isDragging || host.activePointerId !== event.pointerId) return;
  handleFinishPointerDrag(host, event.currentTarget as HTMLElement, event.pointerId);
}

/** Executes finishPointerDrag for the slider. */
export function handleFinishPointerDrag(host: SliderHost, track: HTMLElement, pointerId: number): void {
  applyTrackCaptureRelease(track, pointerId);

  const wasChanged =
    host.isDragChanged || host.internalRaw !== host.dragStartRaw;
  const startRaw = host.dragStartRaw;
  const startExternal = host.dragStartExternal;
  const cause = host.dragCause;

  host.isDragging = false;
  host.isPressed = false;
  host.activePointerId = null;
  host.dragTrackRect = null;
  host.isDragChanged = false;
  host.precisionAnchorRaw = null;
  host.activeStepMode = 'normal';

  emitDragEnd(host, startExternal, cause, wasChanged, startRaw);
}

/** Releases the pointer capture held by the track. */
function applyTrackCaptureRelease(track: HTMLElement, pointerId: number) {
  try {
    if (track.hasPointerCapture?.(pointerId)) {
      track.releasePointerCapture(pointerId);
    } else {
      track.releasePointerCapture?.(pointerId);
    }
  } catch {
    // Ignore if capture was not set.
  }
}

/** Emits the input-end event and commits or rolls back the drag change. */
function emitDragEnd(host: SliderHost, startExternal: string | number | Date, cause: WarSliderInteractionCause, wasChanged: boolean, startRaw: number) {
  emitSliderEvent(host, 'war-slider-input-end', {
    value: host.getValue(),
    rawValue: host.internalRaw,
    previousValue: startExternal,
    programmatic: false,
    source: 'user',
    cause,
  });

  if (wasChanged) {
    const committed = emitOrScheduleChange(host, {
      value: host.getValue(),
      rawValue: host.internalRaw,
      previousValue: startExternal,
      programmatic: false,
      source: 'user',
      cause,
    });
    if (!committed && !host.controlled) {
      host.internalRaw = startRaw;
      host.value = startExternal;
      syncFormValue(host);
      syncHostAttrs(host);
      syncToLinked(host);
      host.requestUpdate();
      return;
    }
    if (host.isConnected && getEffectiveDebounce(host) === 0) {
      emitValueChangeAnnouncement(host);
    }
  } else if (host.pendingStreamRaw !== null && !host.controlled) {
    const deferred = host.pendingStreamRaw;
    host.pendingStreamRaw = null;
    applyStreamRaw(host, deferred);
  }
}

/** Executes cancelDrag for the slider. */
export function handleCancelDrag(host: SliderHost): void {
  host.isDragging = false;
  host.isPressed = false;
  host.activePointerId = null;
  host.dragTrackRect = null;
  host.isDragChanged = false;
  host.touchPending = null;
  host.precisionAnchorRaw = null;
  host.activeStepMode = 'normal';
  handleClearJumpAnimation(host);
}
