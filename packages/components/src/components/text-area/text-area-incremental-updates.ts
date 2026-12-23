import {
  type WarTextAreaIncrementalUpdate,
  applyIncrementalPatch,
  computeIncrementalDiff,
} from './text-area-reliability-helpers.js';
import type { WarTextAreaIncrementalUpdateDetail } from './text-area-feature-event-types.js';
import type { WarTextAreaEventSource } from './text-area-helpers.js';
import type { WarTextAreaChangeDetail } from './text-area-event-types.js';
import { emitWarChange } from './text-area-validation-events.js';
import { syncFormValue } from './text-area-form-integration.js';
import type { WarTextAreaHost } from './text-area-host.js';

/** Merges a patch into the pending one while updates are paused, and reports it. */
function queuePausedIncrementalUpdate(
  host: WarTextAreaHost,
  patch: string | WarTextAreaIncrementalUpdate,
  previousValue: string,
): void {
  const base = host.pendingIncrementalPatch
    ? applyIncrementalPatch(host.value, host.pendingIncrementalPatch)
    : host.value;
  const merged = applyIncrementalPatch(base, patch); host.pendingIncrementalPatch = {
    value: merged,
    source:
      typeof patch === 'object' && patch?.source
        ? patch.source
        : 'programmatic',
  }; host.emit<WarTextAreaIncrementalUpdateDetail>(
    'text-area-incremental-update',
    {
      value: merged,
      previousValue,
      changedStart: 0,
      changedEnd: 0,
      reusedElements: true,
      animated: false,
      paused: true,
    },
  );
}

/** Applies an incremental text patch while reusing existing DOM elements. */
export function applyIncrementalUpdate( host: WarTextAreaHost, patch: string | WarTextAreaIncrementalUpdate,
): boolean {
  const previousValue = host.value;
  if (host.paused) {
    queuePausedIncrementalUpdate(host, patch, previousValue);
    return false;
  }

  const nextValue = applyIncrementalPatch(previousValue, patch);
  const diff = computeIncrementalDiff(previousValue, nextValue);
  if (!diff.changed) return false;

  const source: WarTextAreaEventSource =
    typeof patch === 'object' && patch?.source ? patch.source : 'programmatic'; host.pendingInternalValue = nextValue; host.value = nextValue; host.committedValue = nextValue;
  const ta = host.textareaElement;
  if (ta && ta.value !== nextValue) {
    ta.value = nextValue;
  } syncFormValue(host);

  const shouldAnimate = Boolean(host.animated) && !host.isMotionReduced;
  if (shouldAnimate) { applyIncrementalAnimation(host);
  } host.emit<WarTextAreaIncrementalUpdateDetail>(
    'text-area-incremental-update',
    {
      value: nextValue,
      previousValue,
      changedStart: diff.start,
      changedEnd: diff.end,
      reusedElements: true,
      animated: shouldAnimate,
      paused: false,
    },
  );
  const detail: WarTextAreaChangeDetail = {
    value: nextValue,
    previousValue,
    programmatic: true,
    source,
  }; host.emit<WarTextAreaChangeDetail>('text-area-change', detail);
  if (host.lastWarChangeValue !== nextValue) { emitWarChange(host, detail);
  }
  return true;
}

/** Trigger incremental animation for the text area. */
export function applyIncrementalAnimation(host: WarTextAreaHost): void {
  host.isIncrementalAnimating = true;
  if (host.incrementalAnimTimer !== undefined) {
    clearTimeout(host.incrementalAnimTimer);
  }
  host.incrementalAnimTimer = setTimeout(() => {
    host.incrementalAnimTimer = undefined;
    host.isIncrementalAnimating = false;
  }, 180);
}
