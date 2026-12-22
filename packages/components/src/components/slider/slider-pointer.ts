import { applyRawChange } from './slider-change.js';
import { resolveDefaultRaw } from './slider-value.js';
import { emitSliderEvent } from './slider-events.js';
import { getBounds } from './slider-option-getters.js';
import { getEffectiveReducedMotion } from './slider-modes.js';
import { getActiveRenderRoot } from './slider-observers.js';
import { getEffectiveScale, isVisuallyReversedState } from './slider-locale-props.js';
import { getEffectiveTouchAction, isInteractionLockedState } from './slider-validation-getters.js';
import { getEffectiveShape, getNormalizedMarks, getNormalizedMarkers, getEffectiveOrientation } from './slider-scale-getters.js';
import { applyMagnetSnap, pointerToArcRatio, ratioToValue, resolveArcAngles, resolveZoomConfig, type NormalizedSliderMark } from './slider-model.js';
import type { WarSliderInteractionCause } from './slider-event-types.js';
import type { SliderHost } from './slider-host.js';
import { handleStartHold } from './slider-hold.js';
import { handleClearScheduledTimeout, createScheduledTimeout } from './slider-clock.js';

/** Executes applyPointerMagnet for the slider. */
export function applyPointerMagnet(host: SliderHost, raw: number): number {
  const { min, max } = getBounds(host);
  const targets: NormalizedSliderMark[] = [];
  if (host.zoom) {
    const zCfg = resolveZoomConfig(
      host.zoom,
      min,
      max,
      resolveDefaultRaw(host),
    );
    for (const lvl of zCfg.snapLevels) {
      targets.push({ rawValue: lvl, label: `${lvl}%` });
    }
    if (targets.length > 0) {
      const snappedZoom = applyMagnetSnap(raw, targets, zCfg.snapRadius);
      if (snappedZoom.snapped) return snappedZoom.value;
    }
  }
  if (host.magnet) {
    targets.push(...getNormalizedMarks(host));
    for (const marker of getNormalizedMarkers(host)) {
      targets.push({ rawValue: marker.rawValue, label: marker.label });
    }
    if (targets.length === 0 && host.defaultValue !== null) {
      targets.push({ rawValue: resolveDefaultRaw(host), label: '' });
    }
  } else {
    for (const marker of getNormalizedMarkers(host)) {
      if (marker.snap) {
        targets.push({ rawValue: marker.rawValue, label: marker.label });
      }
    }
  }
  if (targets.length === 0) return raw;
  const span = max - min;
  const radius =
    typeof host.magnetRadius === 'number' &&
    Number.isFinite(host.magnetRadius) &&
    host.magnetRadius > 0
      ? host.magnetRadius
      : span > 0
        ? span * 0.05
        : 0;
  return applyMagnetSnap(raw, targets, radius).value;
}

/** Executes rawFromPointer for the slider. */
export function computeRawFromPointer(host: SliderHost, clientX: number, clientY: number, offsetPx = 0,): number | null {
  const { min, max } = getBounds(host);
  const shape = getEffectiveShape(host);
  if (shape === 'arc' || shape === 'circle') {
    const arcEl = getActiveRenderRoot(host)?.querySelector<HTMLElement>('.arc-wrap');
    if (!arcEl) return null;
    host.perfLayoutReadCount += 1;
    const rect = arcEl.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return null;
    const angles = resolveArcAngles(shape, host.startAngle, host.endAngle);
    const ratio = pointerToArcRatio(
      clientX,
      clientY,
      rect,
      angles.startDeg,
      angles.endDeg,
      isVisuallyReversedState(host),
    );
    return ratioToValue(
      ratio,
      min,
      max,
      getEffectiveScale(host),
      host.scaleExponent,
      host.scaleFn,
    );
  }
  return computeRawFromTrack(host, clientY, offsetPx, clientX, min, max);
}

/** Computes the raw value for a pointer position over the linear track. */
function computeRawFromTrack(host: SliderHost, clientY: number, offsetPx: number, clientX: number, min: number, max: number): number | null {
  let rect = host.dragTrackRect;
  if (!rect) {
    const track = getActiveRenderRoot(host)?.querySelector<HTMLElement>(
      '.track, .compare-stage',
    );
    if (!track) return null;
    host.perfLayoutReadCount += 1;
    rect = track.getBoundingClientRect();
  }
  let ratio: number;
  if (getEffectiveOrientation(host) === 'vertical') {
    if (rect.height <= 0) return null;
    const fromTop = (clientY - offsetPx - rect.top) / rect.height;
    ratio = isVisuallyReversedState(host) ? fromTop : 1 - fromTop;
  } else {
    if (rect.width <= 0) return null;
    const fromLeft = (clientX - offsetPx - rect.left) / rect.width;
    ratio = isVisuallyReversedState(host) ? 1 - fromLeft : fromLeft;
  }
  const clampedRatio = Math.min(1, Math.max(0, ratio));
  return ratioToValue(
    clampedRatio,
    min,
    max,
    getEffectiveScale(host),
    host.scaleExponent,
    host.scaleFn,
  );
}

/** Executes triggerJumpAnimation for the slider. */
export function handleTriggerJumpAnimation(host: SliderHost): void {
  if (!host.animateTrackClick || !host.animateChanges || getEffectiveReducedMotion(host)) return;
  if (host.jumpTimer !== null) {
    handleClearScheduledTimeout(host, host.jumpTimer);
  }
  host.isJumping = true;
  host.jumpTimer = createScheduledTimeout(host, () => {
    host.isJumping = false;
    host.jumpTimer = null;
  }, 180);
}

/** Executes clearJumpAnimation for the slider. */
export function handleClearJumpAnimation(host: SliderHost): void {
  if (host.jumpTimer !== null) {
    handleClearScheduledTimeout(host, host.jumpTimer);
    host.jumpTimer = null;
  }
  host.isJumping = false;
}

/** Executes onTrackPointerDown for the slider. */
export function handleTrackPointerDown(host: SliderHost, event: PointerEvent): void {
  if (isInteractionLockedState(host) || host.pointerDisabled) return;
  if (event.button !== 0 && event.pointerType === 'mouse') return;

  const track = event.currentTarget as HTMLElement;
  host.focus();

  if (host.holdToFill) {
    host.isPressed = true;
    handleStartHold(host, 'pointer', event.pointerId, track);
    return;
  }

  const thumb = getActiveRenderRoot(host)?.querySelector<HTMLElement>('.thumb');
  const onThumb = thumb ? event.composedPath().includes(thumb) : false;

  if (!host.trackClick && !onThumb) {
    return;
  }

  const cause: WarSliderInteractionCause = onThumb ? 'pointer' : 'track';

  // Defer touch value mutation when track allows page scrolling until horizontal/vertical intent is clear.
  if (handleDeferTouchPress(host, event, onThumb, track, cause)) return;

  const offsetPx = computeThumbOffset(host, onThumb, thumb, event);

  handleBeginPointerDrag(host, event.pointerId, event.clientX, event.clientY, track, offsetPx, cause, !onThumb);
}

/** Defers a touch press on the track until its scroll intent is clear; true when deferred. */
function handleDeferTouchPress(host: SliderHost, event: PointerEvent, onThumb: boolean, track: HTMLElement, cause: WarSliderInteractionCause): boolean {
  if (
    event.pointerType === 'touch' &&
    getEffectiveTouchAction(host) !== 'none' &&
    !onThumb
  ) {
    host.isPressed = true;
    host.touchPending = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      track,
      cause,
    };
    return true;
  }
  return false;
}

/** Computes the pixel offset between the pointer and the thumb center. */
function computeThumbOffset(host: SliderHost, onThumb: boolean, thumb: HTMLElement | null | undefined, event: PointerEvent) {
  let offsetPx = 0;
  if (onThumb && thumb) {
    host.perfLayoutReadCount += 1;
    const thumbRect = thumb.getBoundingClientRect();
    if (thumbRect.width > 0 && thumbRect.height > 0) {
      offsetPx =
        getEffectiveOrientation(host) === 'vertical'
          ? event.clientY - (thumbRect.top + thumbRect.height / 2)
          : event.clientX - (thumbRect.left + thumbRect.width / 2);
    }
  }
  return offsetPx;
}

/** Executes beginPointerDrag for the slider. */
export function handleBeginPointerDrag(host: SliderHost, pointerId: number, clientX: number, clientY: number, track: HTMLElement, offsetPx: number, cause: WarSliderInteractionCause, jumpToPointer: boolean,): void {
  const startAllowed = emitSliderEvent(host, 'war-slider-input-start', {
    value: host.getValue(),
    rawValue: host.internalRaw,
    previousValue: host.getValue(),
    programmatic: false,
    source: 'user',
    cause,
  });
  if (!startAllowed) return;

  host.activePointerId = pointerId;
  host.isDragging = true;
  host.isPressed = true;
  if (host.perf && host.perfPendingRequestsInCycle > 0) {
    host.perfYieldedToInputCount += 1;
  }
  if (getEffectiveShape(host) === 'linear') {
    host.perfLayoutReadCount += 1;
    host.dragTrackRect = track.getBoundingClientRect();
  }
  handleInitDragState(host, clientX, clientY, offsetPx, cause);

  if (jumpToPointer) {
    handleTriggerJumpAnimation(host);
  } else {
    handleClearJumpAnimation(host);
  }

  try {
    track.setPointerCapture?.(pointerId);
  } catch {
    // Synthetic pointer events in test environments may not support capture.
  }

  applyDragStartValue(host, clientX, clientY, offsetPx, cause);
}

/** Stores the start state of a pointer drag. */
function handleInitDragState(host: SliderHost, clientX: number, clientY: number, offsetPx: number, cause: WarSliderInteractionCause) {
  host.dragStartRaw = host.internalRaw;
  host.dragStartExternal = host.getValue();
  host.dragStartClientX = clientX;
  host.dragStartClientY = clientY;
  host.dragOffsetPx = offsetPx;
  host.dragCause = cause;
  host.isDragChanged = false;
  host.precisionAnchorRaw = null;
}

/** Moves the value to the pointer position when a drag starts. */
function applyDragStartValue(host: SliderHost, clientX: number, clientY: number, offsetPx: number, cause: WarSliderInteractionCause) {
  const raw = computeRawFromPointer(host, clientX, clientY, offsetPx);
  if (raw !== null) {
    const candidate = applyPointerMagnet(host, raw);
    const moved = applyRawChange(host, candidate, {
      programmatic: false,
      source: 'user',
      cause,
      emitInput: true,
      emitChange: false,
      feedback: true,
    });
    if (moved) host.isDragChanged = true;
  }
}
