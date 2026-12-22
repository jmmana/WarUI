import { handleEnqueueAnnouncement } from './slider-announce.js';
import { applyRawChange } from './slider-change.js';
import { syncValidity } from './slider-validation.js';
import { syncHostAttrs } from './slider-theming.js';
import { syncFormValue } from './slider-form-state.js';
import { isInteractionLockedState } from './slider-validation-getters.js';
import { getEffectivePrecision, getEffectiveStep } from './slider-scale-getters.js';
import { isNeutralUntouchedState, getBounds } from './slider-option-getters.js';
import { getEffectiveTooltipMode } from './slider-locale-props.js';
import { formatSpeedValue, snapAndClamp } from './slider-model.js';
import type { WarSliderSpeedDetail } from './slider-feature-event-types.js';
import type { SliderHost } from './slider-host.js';

/** Executes getRatingValue for the slider. */
export function getRatingValue(host: SliderHost): number | null {
  if (isNeutralUntouchedState(host)) return null;
  return host.internalRaw;
}

/** Executes clearRating for the slider. */
export function handleClearRating(host: SliderHost): void {
  const { min, max } = getBounds(host);
  const mid = snapAndClamp(
    (min + max) / 2,
    min,
    max,
    getEffectiveStep(host),
    getEffectivePrecision(host),
  ).value;
  host.hasExplicitValue = false;
  host.isDirty = false;
  host.internalRaw = mid;
  if (!host.controlled) {
    host.value = null;
  }
  syncFormValue(host);
  syncValidity(host);
  syncHostAttrs(host);
  host.requestUpdate();
}

/** Executes selectRatingStop for the slider. */
export function handleSelectRatingStop(host: SliderHost, val: number): void {
  if (isInteractionLockedState(host)) return;
  host.isTouched = true;
  applyRawChange(host, val, {
    programmatic: false,
    source: 'user',
    cause: 'preset',
    emitInput: true,
    emitChange: true,
    feedback: true,
  });
}

/** Computes the effectiveReducedMotion value for the slider. */
export function getEffectiveReducedMotion(host: SliderHost): boolean {
  if (host.motion === 'reduce') return true;
  if (host.motion === 'full') return false;
  return host.isReducedMotion;
}

/** Computes the effectiveForcedColors value for the slider. */
export function getEffectiveForcedColors(host: SliderHost): boolean {
  if (host.forcedColors === 'active') return true;
  if (host.forcedColors === 'none') return false;
  return host.isForcedColorsMedia;
}

/** Computes the isTooltipVisible value for the slider. */
export function isTooltipVisibleState(host: SliderHost): boolean {
  const tooltipMode = getEffectiveTooltipMode(host);
  return (
    !host.disabled &&
    !host.print &&
    !host.isTooltipDismissed &&
    tooltipMode !== 'never' &&
    (tooltipMode === 'always' ||
      host.isHovering ||
      host.isHoveringTooltip ||
      host.isPressed ||
      (host.isFocused && host.showOnFocus) ||
      host.isTooltipPinnedByKey ||
      host.isDragging ||
      host.isHolding)
  );
}

/** Executes dismissTooltip for the slider. */
export function closeTooltip(host: SliderHost, announce = false): void {
  if (!isTooltipVisibleState(host)) return;
  host.isTooltipDismissed = true;
  host.isTooltipPinnedByKey = false;
  host.isHoveringTooltip = false;
  if (announce && host.isConnected) {
    handleEnqueueAnnouncement(host, 'status', host.getMessage('sliderTooltipDismissed'));
  }
}

/** Executes toggleTooltipByKey for the slider. */
export function toggleTooltipByKey(host: SliderHost): void {
  if (getEffectiveTooltipMode(host) === 'never') return;
  if (isTooltipVisibleState(host)) {
    closeTooltip(host, true);
  } else {
    host.isTooltipDismissed = false;
    host.isTooltipPinnedByKey = true;
  }
}

/** Executes syncReducedMotionPreference for the slider. */
export function syncReducedMotionPreference(host: SliderHost): void {
  try {
    const mq = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
    host.isReducedMotion = Boolean(mq?.matches);
    if (mq && mq !== host.reducedMotionMq) {
      host.reducedMotionMq?.removeEventListener?.(
        'change',
        host.handleReducedMotionChange,
      );
      host.reducedMotionMq = mq;
      mq.addEventListener?.('change', host.handleReducedMotionChange);
    }
  } catch {
    host.isReducedMotion = false;
  }
}

/** Executes syncForcedColorsPreference for the slider. */
export function syncForcedColorsPreference(host: SliderHost): void {
  try {
    const mq = globalThis.matchMedia?.('(forced-colors: active)');
    host.isForcedColorsMedia = Boolean(mq?.matches);
    if (mq && mq !== host.forcedColorsMq) {
      host.forcedColorsMq?.removeEventListener?.(
        'change',
        host.handleForcedColorsChange,
      );
      host.forcedColorsMq = mq;
      mq.addEventListener?.('change', host.handleForcedColorsChange);
    }
  } catch {
    host.isForcedColorsMedia = false;
  }
}

/** Executes teardownMediaQueryListeners for the slider. */
export function closeMediaQueryListeners(host: SliderHost): void {
  host.reducedMotionMq?.removeEventListener?.(
    'change',
    host.handleReducedMotionChange,
  );
  host.reducedMotionMq = null;
  host.forcedColorsMq?.removeEventListener?.(
    'change',
    host.handleForcedColorsChange,
  );
  host.forcedColorsMq = null;
}

/** Executes togglePause for the slider. */
export function togglePause(host: SliderHost): boolean {
  if (isInteractionLockedState(host)) return host.isSpeedPaused;
  if (host.isSpeedPaused) {
    host.isSpeedPaused = false;
    const target = host.lastNonZeroSpeed > 0 ? host.lastNonZeroSpeed : 1;
    if (host.internalRaw <= 0) {
      applyRawChange(host, target, {
        programmatic: false,
        source: 'user',
        cause: 'button',
        emitInput: true,
        emitChange: true,
      });
    } else {
      emitSpeedChange(host);
    }
  } else {
    if (host.internalRaw > 0) {
      host.lastNonZeroSpeed = host.internalRaw;
    }
    host.isSpeedPaused = true;
    if (host.effectiveSpeedConfig.allowPause && getBounds(host).min <= 0) {
      applyRawChange(host, 0, {
        programmatic: false,
        source: 'user',
        cause: 'button',
        emitInput: true,
        emitChange: true,
      });
    } else {
      emitSpeedChange(host);
    }
  }
  return host.isSpeedPaused;
}

/** Executes resetSpeed for the slider. */
export function applyResetSpeed(host: SliderHost): boolean {
  host.isSpeedPaused = false;
  const def = host.effectiveSpeedConfig.defaultSpeed;
  const moved = applyRawChange(host, def, {
    programmatic: false,
    source: 'reset',
    cause: 'reset',
    emitInput: true,
    emitChange: true,
  });
  if (!moved) {
    emitSpeedChange(host);
  }
  return moved;
}

/** Executes dispatchSpeedChange for the slider. */
export function emitSpeedChange(host: SliderHost): void {
  const cfg = host.effectiveSpeedConfig;
  const currentSpeed = host.isSpeedPaused ? 0 : host.internalRaw;
  const preset = cfg.presets.find(
    (p) => Math.abs(p.value - currentSpeed) < 1e-6,
  );
  const label =
    preset?.label ??
    formatSpeedValue(currentSpeed, host.getMessage('sliderSpeedPaused'));
  host.dispatchEvent(
    new CustomEvent<WarSliderSpeedDetail>('war-slider-speed-change', {
      detail: {
        speed: currentSpeed,
        paused: host.isSpeedPaused || currentSpeed <= 0,
        label,
        reducedMotion:
          host.motion === 'reduce' ||
          (host.motion !== 'full' &&
            cfg.respectReducedMotion &&
            host.isReducedMotion),
      },
      bubbles: true,
      composed: true,
    }),
  );
}

/** Handles onReducedMotionChange event on the slider host. */
export function handleReducedMotionChange(host: SliderHost, e: MediaQueryListEvent): void {
  host.isReducedMotion = e.matches;
}

/** Handles onForcedColorsChange event on the slider host. */
export function handleForcedColorsChange(host: SliderHost, e: MediaQueryListEvent): void {
  host.isForcedColorsMedia = e.matches;
}
