import {
  applyMagnetSnap,
  pointerToArcRatio,
  ratioToValue,
  resolveArcAngles,
  resolveZoomConfig,
  type NormalizedSliderMark,
} from './slider-model.js';
import type { WarSliderInteractionCause } from './slider-event-types.js';
import type { SliderHost } from './slider-host.js';
import { handleStartHold } from './slider-hold.js';
import { handleClearScheduledTimeout } from './slider-clock.js';

/** Executes applyPointerMagnet for the slider. */
export function applyPointerMagnet(host: SliderHost, raw: number): number {
  const { min, max } = host.bounds;
  const targets: NormalizedSliderMark[] = [];
  if (host.zoom) {
    const zCfg = resolveZoomConfig(
      host.zoom,
      min,
      max,
      host.resolveDefaultRaw(),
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
    targets.push(...host.normalizedMarks);
    for (const marker of host.normalizedMarkers) {
      targets.push({ rawValue: marker.rawValue, label: marker.label });
    }
    if (targets.length === 0 && host.defaultValue !== null) {
      targets.push({ rawValue: host.resolveDefaultRaw(), label: '' });
    }
  } else {
    for (const marker of host.normalizedMarkers) {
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
export function computeRawFromPointer(
  host: SliderHost,
  clientX: number,
  clientY: number,
  offsetPx = 0,
): number | null {
  const { min, max } = host.bounds;
  const shape = host.effectiveShape;
  if (shape === 'arc' || shape === 'circle') {
    const arcEl =
      host.activeRenderRoot?.querySelector<HTMLElement>('.arc-wrap');
    if (!arcEl) return null;
    host.perfLayoutReadCount += 1;
    const rect = arcEl.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return null;
    const ratio = computeRawFromPointerPart2(
      shape,
      host,
      clientX,
      clientY,
      rect,
    );
    return ratioToValue(
      ratio,
      min,
      max,
      host.effectiveScale,
      host.scaleExponent,
      host.scaleFn,
    );
  }
  let rect = host.dragTrackRect;
  if (!rect) {
    const track = host.activeRenderRoot?.querySelector<HTMLElement>(
      '.track, .compare-stage',
    );
    if (!track) return null;
    host.perfLayoutReadCount += 1;
    rect = track.getBoundingClientRect();
  }
  let ratio: number;
  if (host.effectiveOrientation === 'vertical') {
    if (rect.height <= 0) return null;
    const fromTop = (clientY - offsetPx - rect.top) / rect.height;
    ratio = host.isVisuallyReversed ? fromTop : 1 - fromTop;
  } else {
    if (rect.width <= 0) return null;
    const fromLeft = (clientX - offsetPx - rect.left) / rect.width;
    ratio = host.isVisuallyReversed ? 1 - fromLeft : fromLeft;
  }
  const clampedRatio = Math.min(1, Math.max(0, ratio));
  return ratioToValue(
    clampedRatio,
    min,
    max,
    host.effectiveScale,
    host.scaleExponent,
    host.scaleFn,
  );
}

/** Runs part 2 of computeRawFromPointer, split out to keep each function short. */
function computeRawFromPointerPart2(
  shape: 'linear' | 'arc' | 'circle',
  host: SliderHost,
  clientX: number,
  clientY: number,
  rect: DOMRect,
) {
  return computeRawFromPointerPart1(shape, host, clientX, clientY, rect);
}

/** Runs part 1 of computeRawFromPointer, split out to keep each function short. */
function computeRawFromPointerPart1(
  shape: 'linear' | 'arc' | 'circle',
  host: SliderHost,
  clientX: number,
  clientY: number,
  rect: DOMRect,
) {
  const angles = resolveArcAngles(shape, host.startAngle, host.endAngle);
  const ratio = pointerToArcRatio(
    clientX,
    clientY,
    rect,
    angles.startDeg,
    angles.endDeg,
    host.isVisuallyReversed,
  );
  return ratio;
}

/** Executes triggerJumpAnimation for the slider. */
export function handleTriggerJumpAnimation(host: SliderHost): void {
  if (
    !host.animateTrackClick ||
    !host.animateChanges ||
    host.effectiveReducedMotion
  )
    return;
  if (host.jumpTimer !== null) {
    handleClearScheduledTimeout(host, host.jumpTimer);
  }
  host.isJumping = true;
  host.jumpTimer = host.setScheduledTimeout(() => {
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
export function handleTrackPointerDown(
  host: SliderHost,
  event: PointerEvent,
): void {
  if (host.isInteractionLocked || host.pointerDisabled) return;
  if (event.button !== 0 && event.pointerType === 'mouse') return;

  const track = event.currentTarget as HTMLElement;
  host.focus();

  if (host.holdToFill) {
    host.isPressed = true;
    handleStartHold(host, 'pointer', event.pointerId, track);
    return;
  }

  const thumb = host.activeRenderRoot?.querySelector<HTMLElement>('.thumb');
  const onThumb = thumb ? event.composedPath().includes(thumb) : false;

  if (!host.trackClick && !onThumb) {
    return;
  }

  const cause: WarSliderInteractionCause = onThumb ? 'pointer' : 'track';

  // Defer touch value mutation when track allows page scrolling until horizontal/vertical intent is clear.
  if (
    event.pointerType === 'touch' &&
    host.effectiveTouchAction !== 'none' &&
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
    return;
  }

  handleTrackPointerDownPart1(onThumb, thumb, host, event, track, cause);
}

/** Runs part 1 of handleTrackPointerDown, split out to keep each function short. */
function handleTrackPointerDownPart1(
  onThumb: boolean,
  thumb: HTMLElement | null | undefined,
  host: SliderHost,
  event: PointerEvent,
  track: HTMLElement,
  cause: WarSliderInteractionCause,
) {
  let offsetPx = 0;
  if (onThumb && thumb) {
    host.perfLayoutReadCount += 1;
    const thumbRect = thumb.getBoundingClientRect();
    if (thumbRect.width > 0 && thumbRect.height > 0) {
      offsetPx =
        host.effectiveOrientation === 'vertical'
          ? event.clientY - (thumbRect.top + thumbRect.height / 2)
          : event.clientX - (thumbRect.left + thumbRect.width / 2);
    }
  }

  handleBeginPointerDrag(
    host,
    event.pointerId,
    event.clientX,
    event.clientY,
    track,
    offsetPx,
    cause,
    !onThumb,
  );
}

/** Executes beginPointerDrag for the slider. */
export function handleBeginPointerDrag(
  host: SliderHost,
  pointerId: number,
  clientX: number,
  clientY: number,
  track: HTMLElement,
  offsetPx: number,
  cause: WarSliderInteractionCause,
  jumpToPointer: boolean,
): void {
  const startAllowed = host.emitSliderEvent('war-slider-input-start', {
    value: host.getValue(),
    rawValue: host.internalRaw,
    previousValue: host.getValue(),
    programmatic: false,
    source: 'user',
    cause,
  });
  if (!startAllowed) return;

  const raw = handleBeginPointerDragPart1(
    host,
    pointerId,
    track,
    clientX,
    clientY,
    offsetPx,
    cause,
    jumpToPointer,
  );
  if (raw !== null) {
    const candidate = applyPointerMagnet(host, raw);
    const moved = host.applyRawChange(candidate, {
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

/** Runs part 1 of handleBeginPointerDrag, split out to keep each function short. */
function handleBeginPointerDragPart1(
  host: SliderHost,
  pointerId: number,
  track: HTMLElement,
  clientX: number,
  clientY: number,
  offsetPx: number,
  cause: WarSliderInteractionCause,
  jumpToPointer: boolean,
) {
  host.activePointerId = pointerId;
  host.isDragging = true;
  host.isPressed = true;
  if (host.perf && host.perfPendingRequestsInCycle > 0) {
    host.perfYieldedToInputCount += 1;
  }
  if (host.effectiveShape === 'linear') {
    host.perfLayoutReadCount += 1;
    host.dragTrackRect = track.getBoundingClientRect();
  }
  host.dragStartRaw = host.internalRaw;
  host.dragStartExternal = host.getValue();
  host.dragStartClientX = clientX;
  host.dragStartClientY = clientY;
  host.dragOffsetPx = offsetPx;
  host.dragCause = cause;
  host.isDragChanged = false;
  host.precisionAnchorRaw = null;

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

  const raw = computeRawFromPointer(host, clientX, clientY, offsetPx);
  return raw;
}
