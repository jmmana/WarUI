import type { SliderHost } from './slider-host.js';

/** Executes onTrackPointerMove for the slider. */
export function handleTrackPointerMove(host: SliderHost, event: PointerEvent): void {
  if (host.seek && !host.dragging) {
    const hoverRaw = host.rawFromPointer(event.clientX, event.clientY, 0);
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
      host.beginPointerDrag(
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

  if (!host.dragging || host.activePointerId !== event.pointerId) {
    return;
  }

  host.clearJumpAnimation();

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
      candidate =
        host.precisionAnchorRaw + (signedPx / trackLen) * (max - min);
      stepOverride = host.effectiveFineStep;
    }
  } else {
    host.precisionAnchorRaw = null;
    const raw = host.rawFromPointer(
      event.clientX,
      event.clientY,
      host.dragOffsetPx,
    );
    if (raw !== null) {
      candidate = coarseActive ? raw : host.applyPointerMagnet(raw);
      if (coarseActive) stepOverride = host.effectiveCoarseStep;
    }
  }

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
    if (moved) host.dragChanged = true;
  }
}

/** Executes onTrackPointerUp for the slider. */
export function handleTrackPointerUp(host: SliderHost, event: PointerEvent): void {
  if (host.holding && host.holdSource === 'pointer') {
    if (host.holdPointerId === event.pointerId) {
      host.cancelHold(true);
    }
    return;
  }

  if (host.touchPending && host.touchPending.pointerId === event.pointerId) {
    const pending = host.touchPending;
    host.touchPending = null;
    host.pressed = false;
    if (host.trackClick) {
      host.beginPointerDrag(
        event.pointerId,
        event.clientX,
        event.clientY,
        pending.track,
        0,
        'track',
        true,
      );
      host.finishPointerDrag(pending.track, event.pointerId);
    }
    return;
  }

  if (!host.dragging || host.activePointerId !== event.pointerId) return;
  host.finishPointerDrag(event.currentTarget as HTMLElement, event.pointerId);
}

/** Executes onTrackLostPointerCapture for the slider. */
export function handleTrackLostPointerCapture(host: SliderHost, event: PointerEvent): void {
  if (host.holding && host.holdSource === 'pointer') {
    if (host.holdPointerId === event.pointerId) {
      host.cancelHold(true);
    }
    return;
  }
  if (!host.dragging || host.activePointerId !== event.pointerId) return;
  host.finishPointerDrag(event.currentTarget as HTMLElement, event.pointerId);
}

/** Executes finishPointerDrag for the slider. */
export function handleFinishPointerDrag(host: SliderHost, track: HTMLElement, pointerId: number): void {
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
    host.dragChanged || host.internalRaw !== host.dragStartRaw;
  const startRaw = host.dragStartRaw;
  const startExternal = host.dragStartExternal;
  const cause = host.dragCause;

  host.dragging = false;
  host.pressed = false;
  host.activePointerId = null;
  host.dragTrackRect = null;
  host.dragChanged = false;
  host.precisionAnchorRaw = null;
  host.activeStepMode = 'normal';

  host.dispatchSliderEvent('war-slider-input-end', {
    value: host.getValue(),
    rawValue: host.internalRaw,
    previousValue: startExternal,
    programmatic: false,
    source: 'user',
    cause,
  });

  if (wasChanged) {
    const committed = host.scheduleOrDispatchChange({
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
      host.announceValueChangeIfEnabled();
    }
  } else if (host.pendingStreamRaw !== null && !host.controlled) {
    const deferred = host.pendingStreamRaw;
    host.pendingStreamRaw = null;
    host.applyStreamRaw(deferred);
  }
}

/** Executes cancelDrag for the slider. */
export function handleCancelDrag(host: SliderHost): void {
  host.dragging = false;
  host.pressed = false;
  host.activePointerId = null;
  host.dragTrackRect = null;
  host.dragChanged = false;
  host.touchPending = null;
  host.precisionAnchorRaw = null;
  host.activeStepMode = 'normal';
  host.clearJumpAnimation();
}
