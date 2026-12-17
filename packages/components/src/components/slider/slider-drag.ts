import type { SliderHost } from './slider-host.js';
import {
  applyPointerMagnet,
  computeRawFromPointer,
  handleBeginPointerDrag,
  handleClearJumpAnimation,
} from './slider-pointer.js';
import { emitValueChangeAnnouncement } from './slider-announce.js';
import { applyStreamRaw } from './slider-streaming.js';
import { handleCancelHold } from './slider-hold.js';
import { emitOrScheduleChange } from './slider-commit.js';

/** Executes onTrackPointerMove for the slider. */
export function handleTrackPointerMove(
  host: SliderHost,
  event: PointerEvent,
): void {
  if (host.seek && !host.isDragging) {
    const hoverRaw = computeRawFromPointer(
      host,
      event.clientX,
      event.clientY,
      0,
    );
    if (hoverRaw !== null) {
      host.scrubHoverRaw = hoverRaw;
    }
  }
  if (host.isInteractionLocked) return;

  if (host.touchPending && host.touchPending.pointerId === event.pointerId) {
    const dx = Math.abs(event.clientX - host.touchPending.startX);
    const dy = Math.abs(event.clientY - host.touchPending.startY);
    const vertical = host.effectiveOrientation === 'vertical';
    const primary = vertical ? dy : dx;
    const cross = vertical ? dx : dy;
    if (primary > 6 && primary >= cross) {
      const pending = host.touchPending;
      host.touchPending = null;
      handleBeginPointerDrag(
        host,
        event.pointerId,
        event.clientX,
        event.clientY,
        pending.track,
        0,
        pending.cause,
        true,
      );
    }
    return;
  }

  if (!host.isDragging || host.activePointerId !== event.pointerId) {
    return;
  }

  handleTrackPointerMovePart2(host, event);
}

/** Runs part 2 of handleTrackPointerMove, split out to keep each function short. */
function handleTrackPointerMovePart2(host: SliderHost, event: PointerEvent) {
  handleClearJumpAnimation(host);

  const vertical = host.effectiveOrientation === 'vertical';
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

  let candidate: number | null = null;
  let stepOverride: number | undefined;

  ({ candidate, stepOverride } = handleTrackPointerMovePart1(
    fineActive,
    vertical,
    event,
    host,
    candidate,
    stepOverride,
    coarseActive,
  ));

  if (candidate !== null) {
    const moved = host.applyRawChange(candidate, {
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

/** Runs part 1 of handleTrackPointerMove, split out to keep each function short. */
function handleTrackPointerMovePart1(
  fineActive: boolean,
  vertical: boolean,
  event: PointerEvent,
  host: SliderHost,
  candidate: number | null,
  stepOverride: number | undefined,
  coarseActive: boolean,
) {
  if (fineActive) {
    ({ candidate, stepOverride } = handleTrackPointerMovePart3(
      vertical,
      event,
      host,
      candidate,
      stepOverride,
    ));
  } else {
    host.precisionAnchorRaw = null;
    const raw = computeRawFromPointer(
      host,
      event.clientX,
      event.clientY,
      host.dragOffsetPx,
    );
    if (raw !== null) {
      candidate = coarseActive ? raw : applyPointerMagnet(host, raw);
      if (coarseActive) stepOverride = host.effectiveCoarseStep;
    }
  }
  return { candidate, stepOverride };
}

/** Runs part 3 of handleTrackPointerMove, split out to keep each function short. */
function handleTrackPointerMovePart3(
  vertical: boolean,
  event: PointerEvent,
  host: SliderHost,
  candidate: number | null,
  stepOverride: number | undefined,
) {
  const pos = vertical ? event.clientY : event.clientX;
  if (host.precisionAnchorRaw === null) {
    host.precisionAnchorRaw = host.internalRaw;
    host.precisionAnchorPos = pos;
  }
  const track = event.currentTarget as HTMLElement;
  const rect =
    host.dragTrackRect ??
    (() => {
      host.perfLayoutReadCount += 1;
      return track.getBoundingClientRect();
    })();
  const trackLen = vertical ? rect.height : rect.width;
  if (trackLen > 0) {
    const { min, max } = host.bounds;
    const deltaPx = pos - host.precisionAnchorPos;
    const signedPx =
      (vertical
        ? host.isVisuallyReversed
          ? deltaPx
          : -deltaPx
        : host.isVisuallyReversed
          ? -deltaPx
          : deltaPx) * 0.25;
    candidate = host.precisionAnchorRaw + (signedPx / trackLen) * (max - min);
    stepOverride = host.effectiveFineStep;
  }
  return { candidate, stepOverride };
}

/** Executes onTrackPointerUp for the slider. */
export function handleTrackPointerUp(
  host: SliderHost,
  event: PointerEvent,
): void {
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
      handleBeginPointerDrag(
        host,
        event.pointerId,
        event.clientX,
        event.clientY,
        pending.track,
        0,
        'track',
        true,
      );
      handleFinishPointerDrag(host, pending.track, event.pointerId);
    }
    return;
  }

  if (!host.isDragging || host.activePointerId !== event.pointerId) return;
  handleFinishPointerDrag(
    host,
    event.currentTarget as HTMLElement,
    event.pointerId,
  );
}

/** Executes onTrackLostPointerCapture for the slider. */
export function handleTrackLostPointerCapture(
  host: SliderHost,
  event: PointerEvent,
): void {
  if (host.isHolding && host.holdSource === 'pointer') {
    if (host.holdPointerId === event.pointerId) {
      handleCancelHold(host, true);
    }
    return;
  }
  if (!host.isDragging || host.activePointerId !== event.pointerId) return;
  handleFinishPointerDrag(
    host,
    event.currentTarget as HTMLElement,
    event.pointerId,
  );
}

/** Executes finishPointerDrag for the slider. */
export function handleFinishPointerDrag(
  host: SliderHost,
  track: HTMLElement,
  pointerId: number,
): void {
  const { wasChanged, startExternal, cause, startRaw } =
    handleFinishPointerDragPart1(track, pointerId, host);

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
      host.syncFormValue();
      host.syncHostAttrs();
      host.syncToLinked();
      host.requestUpdate();
      return;
    }
    if (host.isConnected && host.effectiveDebounce === 0) {
      emitValueChangeAnnouncement(host);
    }
  } else if (host.pendingStreamRaw !== null && !host.controlled) {
    const deferred = host.pendingStreamRaw;
    host.pendingStreamRaw = null;
    applyStreamRaw(host, deferred);
  }
}

/** Runs part 1 of handleFinishPointerDrag, split out to keep each function short. */
function handleFinishPointerDragPart1(
  track: HTMLElement,
  pointerId: number,
  host: SliderHost,
) {
  try {
    if (track.hasPointerCapture?.(pointerId)) {
      track.releasePointerCapture(pointerId);
    } else {
      track.releasePointerCapture?.(pointerId);
    }
  } catch {
    // Ignore if capture was not set.
  }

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

  host.emitSliderEvent('war-slider-input-end', {
    value: host.getValue(),
    rawValue: host.internalRaw,
    previousValue: startExternal,
    programmatic: false,
    source: 'user',
    cause,
  });
  return { wasChanged, startExternal, cause, startRaw };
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
