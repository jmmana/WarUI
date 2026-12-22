import { applyRawChange } from './slider-change.js';
import { toggleTooltipByKey } from './slider-modes.js';
import { syncToLinked } from './slider-feedback.js';
import { syncHostAttrs } from './slider-theming.js';
import { syncFormValue } from './slider-form-state.js';
import { emitSliderEvent } from './slider-events.js';
import { getBounds } from './slider-option-getters.js';
import { getEffectiveFineStep, getEffectiveCoarseStep, getEffectiveOrientation, getEffectiveStep } from './slider-scale-getters.js';
import { getEffectiveScale, isVisuallyReversedState } from './slider-locale-props.js';
import { getEffectiveCommitOn, getEffectiveDebounce, isInteractionLockedState } from './slider-validation-getters.js';
import { ratioToValue, resolveKeyAction, valueToRatio } from './slider-model.js';
import type { WarSliderKeyAction } from './slider-model.js';
import type { WarSliderKeymapActionDetail } from './slider-feature-event-types.js';
import type { SliderHost } from './slider-host.js';
import { closeTooltip, isTooltipVisibleState } from './slider-modes.js';
import { handleStartHold, handleCancelHold } from './slider-hold.js';
import { emitValueChangeAnnouncement } from './slider-announce.js';
import { applyStreamRaw } from './slider-streaming.js';
import { emitOrScheduleChange } from './slider-commit.js';

/** Executes syncKeyboardStepMode for the slider. */
export function syncKeyboardStepMode(host: SliderHost, event: KeyboardEvent): void {
  if (event.altKey) host.activeStepMode = 'fine';
  else if (event.shiftKey) host.activeStepMode = 'coarse';
  else host.activeStepMode = 'normal';
}

/** Executes onThumbKeyDown for the slider. */
export function handleThumbKeyDown(host: SliderHost, event: KeyboardEvent): void {
  if (isInteractionLockedState(host)) return;
  if (event.isComposing || event.key === 'Process' || event.keyCode === 229) {
    return;
  }

  if (
    event.key === 'Shift' ||
    event.key === 'Alt' ||
    event.key === 'Control' ||
    event.key === 'Meta'
  ) {
    syncKeyboardStepMode(host, event);
    return;
  }

  // Never intercept browser shortcuts when Ctrl or Meta is held unless explicitly mapped.
  const hasCustomBinding = Boolean(host.keymap?.[event.key]);
  if ((event.ctrlKey || event.metaKey) && !hasCustomBinding) {
    return;
  }

  if (handleEscapeKey(host, event, hasCustomBinding)) return;

  if (handleHoldKeyPress(host, event)) return;

  const action = resolveThumbKeyAction(host, event);
  if (!action) return;

  if (handleKeymapAction(host, event, action)) return;

  const { useFine, useCoarse, stepSize } = computeKeyStepModifiers(host, action, event);

  const nextRaw = computeKeyboardNextRaw(host, action, useFine, useCoarse, stepSize);

  if (handleKeyRepeatPhase(host, event, nextRaw, useFine, stepSize)) return;

  applyKeyboardStep(host, nextRaw, useFine, stepSize);
}

/** Cancels a hold or hides the tooltip on Escape; true when handled. */
function handleEscapeKey(host: SliderHost, event: KeyboardEvent, hasCustomBinding: boolean): boolean {
  if (event.key === 'Escape' && !hasCustomBinding) {
    if (host.isHolding && host.holdSource === 'keyboard') {
      event.preventDefault();
      event.stopPropagation();
      host.isPressed = false;
      handleCancelHold(host, true);
      return true;
    }
    if (isTooltipVisibleState(host)) {
      event.preventDefault();
      event.stopPropagation();
      closeTooltip(host, true);
      return true;
    }
    return true;
  }
  return false;
}

/** Starts a keyboard hold for the hold-to-fill keys; true when handled. */
function handleHoldKeyPress(host: SliderHost, event: KeyboardEvent): boolean {
  if (host.holdToFill && (event.key === ' ' || event.key === 'Enter')) {
    event.preventDefault();
    if (!event.repeat) {
      host.isPressed = true;
      handleStartHold(host, 'keyboard');
    }
    return true;
  }
  return false;
}

/** Resolves the keymap action for the pressed key. */
function resolveThumbKeyAction(host: SliderHost, event: KeyboardEvent) {
  const vertical = getEffectiveOrientation(host) === 'vertical';
  const action = resolveKeyAction(
    event.key,
    host.keymap,
    vertical,
    isVisuallyReversedState(host),
  );
  return action;
}

/** Dispatches the keymap event and runs the dismiss, tooltip and reset actions; true when handled. */
function handleKeymapAction(host: SliderHost, event: KeyboardEvent, action: WarSliderKeyAction): boolean {
  event.preventDefault();
  syncKeyboardStepMode(host, event);
  host.dispatchEvent(
    new CustomEvent<WarSliderKeymapActionDetail>('war-slider-keymap-action', {
      detail: { key: event.key, action },
      bubbles: true,
      composed: true,
    }),
  );

  if (action === 'dismiss') {
    closeTooltip(host, true);
    return true;
  }
  if (action === 'tooltip') {
    toggleTooltipByKey(host);
    return true;
  }
  if (action === 'reset') {
    host.reset();
    return true;
  }
  return false;
}

/** Computes the fine, coarse and step-size modifiers for a key press. */
function computeKeyStepModifiers(host: SliderHost, action: WarSliderKeyAction, event: KeyboardEvent) {
  const isPage = action === 'pageUp' || action === 'pageDown';
  const useFine = !isPage && event.altKey;
  const useCoarse = isPage || event.shiftKey;
  const stepSize = useFine
    ? getEffectiveFineStep(host)
    : useCoarse
      ? getEffectiveCoarseStep(host)
      : getEffectiveStep(host);
  return { useFine, useCoarse, stepSize };
}

/** Computes the next raw value for a keymap action. */
function computeKeyboardNextRaw(host: SliderHost, action: WarSliderKeyAction, useFine: boolean, useCoarse: boolean, stepSize: number) {
  const { min, max } = getBounds(host);
  let nextRaw = host.internalRaw;
  const nonLinear = getEffectiveScale(host) !== 'linear';
  if (action === 'min') {
    nextRaw = min;
  } else if (action === 'max') {
    nextRaw = max;
  } else if (nonLinear) {
    const dir = action === 'increment' || action === 'pageUp' ? 1 : -1;
    const currentRatio = valueToRatio(
      host.internalRaw,
      min,
      max,
      getEffectiveScale(host),
      host.scaleExponent,
      host.scaleFn,
    );
    const ratioStep = useFine ? 0.01 : useCoarse ? 0.2 : 0.05;
    const nextRatio = Math.min(1, Math.max(0, currentRatio + dir * ratioStep));
    nextRaw = ratioToValue(
      nextRatio,
      min,
      max,
      getEffectiveScale(host),
      host.scaleExponent,
      host.scaleFn,
    );
  } else {
    switch (action) {
      case 'increment':
      case 'pageUp':
        nextRaw = host.internalRaw + stepSize;
        break;
      case 'decrement':
      case 'pageDown':
        nextRaw = host.internalRaw - stepSize;
        break;
    }
  }
  return nextRaw;
}

/** Handles the start gate and the auto-repeat phase of a key press; true when handled. */
function handleKeyRepeatPhase(host: SliderHost, event: KeyboardEvent, nextRaw: number, useFine: boolean, stepSize: number): boolean {
  if (!event.repeat && !host.isKeyRepeating) {
    const prevExternal = host.getValue();
    const startAllowed = emitSliderEvent(host, 'war-slider-input-start', {
      value: prevExternal,
      rawValue: host.internalRaw,
      previousValue: prevExternal,
      programmatic: false,
      source: 'user',
      cause: 'keyboard',
    });
    if (!startAllowed) return true;

    host.keyRepeatStartRaw = host.internalRaw;
    host.keyRepeatStartExternal = prevExternal;
    host.isKeyRepeatChanged = false;
  }

  if (event.repeat) {
    host.isKeyRepeating = true;
    const moved = applyRawChange(host, nextRaw, {
      programmatic: false,
      source: 'user',
      cause: 'keyboard',
      emitInput: true,
      emitChange: false,
      stepOverride: useFine ? stepSize : undefined,
      feedback: true,
    });
    if (moved) host.isKeyRepeatChanged = true;
    return true;
  }
  return false;
}

/** Applies a keyboard step, closes the input interaction and commits the change. */
function applyKeyboardStep(host: SliderHost, nextRaw: number, useFine: boolean, stepSize: number) {
  const prevRaw = host.internalRaw;
  const prevExternal = host.getValue();
  const moved = applyRawChange(host, nextRaw, {
    programmatic: false,
    source: 'user',
    cause: 'keyboard',
    emitInput: true,
    emitChange: false,
    stepOverride: useFine ? stepSize : undefined,
    feedback: true,
  });

  emitSliderEvent(host, 'war-slider-input-end', {
    value: host.getValue(),
    rawValue: host.internalRaw,
    previousValue: prevExternal,
    programmatic: false,
    source: 'user',
    cause: 'keyboard',
  });

  emitKeyboardCommit(host, moved, prevRaw, prevExternal);
}

/** Commits a keyboard change after release rules, or rolls it back when rejected. */
function emitKeyboardCommit(host: SliderHost, moved: boolean, prevRaw: number, prevExternal: string | number | Date) {
  if (moved) {
    if (getEffectiveCommitOn(host) === 'release') {
      if (!host.isKeyReleasePending) {
        host.isKeyReleasePending = true;
        host.keyReleaseStartRaw = prevRaw;
        host.keyReleaseStartExternal = prevExternal;
      }
      return;
    }
    const committed = emitOrScheduleChange(host, {
      value: host.getValue(),
      rawValue: host.internalRaw,
      previousValue: prevExternal,
      programmatic: false,
      source: 'user',
      cause: 'keyboard',
    });
    if (!committed && !host.controlled) {
      host.internalRaw = prevRaw;
      host.value = prevExternal;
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
