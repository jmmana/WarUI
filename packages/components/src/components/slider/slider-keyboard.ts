import {
  ratioToValue,
  resolveKeyAction,
  valueToRatio,
} from './slider-model.js';
import type { WarSliderKeymapActionDetail } from './slider-feature-event-types.js';
import type { SliderHost } from './slider-host.js';
import type { WarSliderKeyAction } from './slider-model.js';
import { closeTooltip } from './slider-modes.js';
import { handleStartHold, handleCancelHold } from './slider-hold.js';
import { emitValueChangeAnnouncement } from './slider-announce.js';
import { applyStreamRaw } from './slider-streaming.js';
import { emitOrScheduleChange } from './slider-commit.js';

/** Executes syncKeyboardStepMode for the slider. */
export function syncKeyboardStepMode(
  host: SliderHost,
  event: KeyboardEvent,
): void {
  if (event.altKey) host.activeStepMode = 'fine';
  else if (event.shiftKey) host.activeStepMode = 'coarse';
  else host.activeStepMode = 'normal';
}

/** Executes onThumbKeyDown for the slider. */
export function handleThumbKeyDown(
  host: SliderHost,
  event: KeyboardEvent,
): void {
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

  const action = handleThumbKeyDownPart5(host, event);
  if (!action) return;

  handleThumbKeyDownPart4(event, host, action);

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

  var { nextRaw, useFine, stepSize } = handleThumbKeyDownPart12(
    host,
    action,
    event,
  );

  if (!event.repeat && !host.isKeyRepeating) {
    const { startAllowed, prevExternal } = handleThumbKeyDownPart7(host);
    if (!startAllowed) return;

    host.keyRepeatStartRaw = host.internalRaw;
    host.keyRepeatStartExternal = prevExternal;
    host.isKeyRepeatChanged = false;
  }

  if (event.repeat) {
    handleThumbKeyDownPart6(host, nextRaw, useFine, stepSize);
    return;
  }

  const { moved, prevRaw, prevExternal } = handleThumbKeyDownPart11(
    host,
    nextRaw,
    useFine,
    stepSize,
  );

  if (moved) {
    if (host.effectiveCommitOn === 'release') {
      if (!host.isKeyReleasePending) {
        host.isKeyReleasePending = true;
        host.keyReleaseStartRaw = prevRaw;
        host.keyReleaseStartExternal = prevExternal;
      }
      return;
    }
    const committed = handleThumbKeyDownPart8(host, prevExternal);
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

/** Runs part 12 of handleThumbKeyDown, split out to keep each function short. */
function handleThumbKeyDownPart12(
  host: SliderHost,
  action: string,
  event: KeyboardEvent,
): { nextRaw: any; useFine: any; stepSize: any } {
  return handleThumbKeyDownPart10(host, action, event);
}

/** Runs part 11 of handleThumbKeyDown, split out to keep each function short. */
function handleThumbKeyDownPart11(
  host: SliderHost,
  nextRaw: any,
  useFine: any,
  stepSize: any,
): { moved: any; prevRaw: any; prevExternal: any } {
  return handleThumbKeyDownPart9(host, nextRaw, useFine, stepSize);
}

/** Runs part 10 of handleThumbKeyDown, split out to keep each function short. */
function handleThumbKeyDownPart10(
  host: SliderHost,
  action: string,
  event: KeyboardEvent,
): { nextRaw: any; useFine: any; stepSize: any } {
  return handleThumbKeyDownPart3(host, action, event);
}

/** Runs part 9 of handleThumbKeyDown, split out to keep each function short. */
function handleThumbKeyDownPart9(
  host: SliderHost,
  nextRaw: any,
  useFine: any,
  stepSize: any,
): { moved: any; prevRaw: any; prevExternal: any } {
  return handleThumbKeyDownPart2(host, nextRaw, useFine, stepSize);
}

/** Runs part 8 of handleThumbKeyDown, split out to keep each function short. */
function handleThumbKeyDownPart8(host: SliderHost, prevExternal: any) {
  return emitOrScheduleChange(host, {
    value: host.getValue(),
    rawValue: host.internalRaw,
    previousValue: prevExternal,
    programmatic: false,
    source: 'user',
    cause: 'keyboard',
  });
}

/** Runs part 7 of handleThumbKeyDown, split out to keep each function short. */
function handleThumbKeyDownPart7(host: SliderHost) {
  const prevExternal = host.getValue();
  const startAllowed = host.emitSliderEvent('war-slider-input-start', {
    value: prevExternal,
    rawValue: host.internalRaw,
    previousValue: prevExternal,
    programmatic: false,
    source: 'user',
    cause: 'keyboard',
  });
  return { startAllowed, prevExternal };
}

/** Runs part 6 of handleThumbKeyDown, split out to keep each function short. */
function handleThumbKeyDownPart6(
  host: SliderHost,
  nextRaw: any,
  useFine: any,
  stepSize: any,
) {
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
}

/** Runs part 5 of handleThumbKeyDown, split out to keep each function short. */
function handleThumbKeyDownPart5(host: SliderHost, event: KeyboardEvent) {
  const vertical = host.effectiveOrientation === 'vertical';
  const action = resolveKeyAction(
    event.key,
    host.keymap,
    vertical,
    host.isVisuallyReversed,
  );
  return action;
}

/** Runs part 4 of handleThumbKeyDown, split out to keep each function short. */
function handleThumbKeyDownPart4(
  event: KeyboardEvent,
  host: SliderHost,
  action: WarSliderKeyAction,
) {
  event.preventDefault();
  syncKeyboardStepMode(host, event);
  host.dispatchEvent(
    new CustomEvent<WarSliderKeymapActionDetail>('war-slider-keymap-action', {
      detail: { key: event.key, action },
      bubbles: true,
      composed: true,
    }),
  );
}

/** Runs part 3 of handleThumbKeyDown, split out to keep each function short. */
function handleThumbKeyDownPart3(
  host: SliderHost,
  action: string,
  event: KeyboardEvent,
) {
  const { min, max } = host.bounds;
  const isPage = action === 'pageUp' || action === 'pageDown';
  const useFine = !isPage && event.altKey;
  const useCoarse = isPage || event.shiftKey;
  const stepSize = useFine
    ? host.effectiveFineStep
    : useCoarse
      ? host.effectiveCoarseStep
      : host.effectiveStep;

  let nextRaw = 0;
  const nonLinear = host.effectiveScale !== 'linear';
  nextRaw = handleThumbKeyDownPart1(
    action,
    nextRaw,
    min,
    max,
    nonLinear,
    host,
    useFine,
    useCoarse,
    stepSize,
  );
  return { nextRaw, useFine, stepSize };
}

/** Runs part 2 of handleThumbKeyDown, split out to keep each function short. */
function handleThumbKeyDownPart2(
  host: SliderHost,
  nextRaw: any,
  useFine: any,
  stepSize: any,
) {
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
  return { moved, prevRaw, prevExternal };
}

/** Runs part 1 of handleThumbKeyDown, split out to keep each function short. */
function handleThumbKeyDownPart1(
  action: string,
  nextRaw: number,
  min: number,
  max: number,
  nonLinear: boolean,
  host: SliderHost,
  useFine: boolean,
  useCoarse: boolean,
  stepSize: number,
) {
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
  return nextRaw;
}
