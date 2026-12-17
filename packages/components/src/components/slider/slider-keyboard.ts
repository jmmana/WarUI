import { ratioToValue, resolveKeyAction, valueToRatio } from './slider-model.js';
import type { WarSliderKeymapActionDetail } from './slider-feature-event-types.js';
import type { SliderHost } from './slider-host.js';
import { closeTooltip } from './slider-modes.js';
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
  if (host.isInteractionLocked) return;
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

  if (event.key === 'Escape' && !hasCustomBinding) {
    if (host.isHolding && host.holdSource === 'keyboard') {
      event.preventDefault();
      event.stopPropagation();
      host.isPressed = false;
      handleCancelHold(host, true);
      return;
    }
    if (host.isTooltipVisible) {
      event.preventDefault();
      event.stopPropagation();
      closeTooltip(host, true);
      return;
    }
    return;
  }

  if (host.holdToFill && (event.key === ' ' || event.key === 'Enter')) {
    event.preventDefault();
    if (!event.repeat) {
      host.isPressed = true;
      handleStartHold(host, 'keyboard');
    }
    return;
  }

  const vertical = host.effectiveOrientation === 'vertical';
  const action = resolveKeyAction(
    event.key,
    host.keymap,
    vertical,
    host.isVisuallyReversed,
  );
  if (!action) return;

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
    return;
  }
  if (action === 'tooltip') {
    host.toggleTooltipByKey();
    return;
  }
  if (action === 'reset') {
    host.reset();
    return;
  }

  const { min, max } = host.bounds;
  const isPage = action === 'pageUp' || action === 'pageDown';
  const useFine = !isPage && event.altKey;
  const useCoarse = isPage || event.shiftKey;
  const stepSize = useFine
    ? host.effectiveFineStep
    : useCoarse
      ? host.effectiveCoarseStep
      : host.effectiveStep;

  let nextRaw: number;
  const nonLinear = host.effectiveScale !== 'linear';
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
      host.effectiveScale,
      host.scaleExponent,
      host.scaleFn,
    );
    const ratioStep = useFine ? 0.01 : useCoarse ? 0.2 : 0.05;
    const nextRatio = Math.min(1, Math.max(0, currentRatio + dir * ratioStep));
    nextRaw = ratioToValue(
      nextRatio,
      min,
      max,
      host.effectiveScale,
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

  if (!event.repeat && !host.isKeyRepeating) {
    const prevExternal = host.getValue();
    const startAllowed = host.emitSliderEvent('war-slider-input-start', {
      value: prevExternal,
      rawValue: host.internalRaw,
      previousValue: prevExternal,
      programmatic: false,
      source: 'user',
      cause: 'keyboard',
    });
    if (!startAllowed) return;

    host.keyRepeatStartRaw = host.internalRaw;
    host.keyRepeatStartExternal = prevExternal;
    host.isKeyRepeatChanged = false;
  }

  if (event.repeat) {
    host.isKeyRepeating = true;
    const moved = host.applyRawChange(nextRaw, {
      programmatic: false,
      source: 'user',
      cause: 'keyboard',
      emitInput: true,
      emitChange: false,
      stepOverride: useFine ? stepSize : undefined,
      feedback: true,
    });
    if (moved) host.isKeyRepeatChanged = true;
    return;
  }

  const prevRaw = host.internalRaw;
  const prevExternal = host.getValue();
  const moved = host.applyRawChange(nextRaw, {
    programmatic: false,
    source: 'user',
    cause: 'keyboard',
    emitInput: true,
    emitChange: false,
    stepOverride: useFine ? stepSize : undefined,
    feedback: true,
  });

  host.emitSliderEvent('war-slider-input-end', {
    value: host.getValue(),
    rawValue: host.internalRaw,
    previousValue: prevExternal,
    programmatic: false,
    source: 'user',
    cause: 'keyboard',
  });

  if (moved) {
    if (host.effectiveCommitOn === 'release') {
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
