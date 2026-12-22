import { handleEnqueueAnnouncement } from './slider-announce.js';
import { resolveDefaultRaw } from './slider-value.js';
import { syncToLinked } from './slider-feedback.js';
import { syncHostAttrs } from './slider-theming.js';
import { syncFormValue } from './slider-form-state.js';
import { formatExternalValue } from './slider-value.js';
import type { WarSliderEventDetail } from './slider-event-types.js';
import type { WarSliderStreamDetail, WarSliderDeviceConfirmDetail, WarSliderDeviceErrorDetail } from './slider-feature-event-types.js';
import type { SliderHost } from './slider-host.js';
import { syncPreviewEffectTarget } from './slider-media-controls.js';
import { syncReconcileFromRaw } from './slider-change.js';
import { getCurrentTime, handleClearScheduledTimeout, createScheduledTimeout } from './slider-clock.js';

/** Executes pushStreamValue for the slider. */
export function handlePushStreamValue(host: SliderHost, next: number | string | Date): boolean {
  const parsed = host.parseExternalInput(next);
  if (parsed === null) return false;

  if (host.paused || (host.lockWhileDragging && host.isDragging)) {
    host.pendingStreamRaw = parsed.raw;
    if (host.lockWhileDragging && host.isDragging) {
      host.streamDroppedWhileDragging += 1;
    } else {
      host.streamBatchedCount += 1;
    }
    return false;
  }

  const throttleMs =
    Number.isFinite(host.throttle) && host.throttle > 0
      ? Math.round(host.throttle)
      : 0;
  const isHidden =
    typeof document !== 'undefined' && document.hidden === true;

  if (throttleMs <= 0 && !isHidden) {
    return applyStreamRaw(host, parsed.raw);
  }

  const now = getCurrentTime(host);
  const elapsed = now - host.lastStreamAppliedAt;

  if (!isHidden && elapsed >= throttleMs && host.throttleTimer === null) {
    return applyStreamRaw(host, parsed.raw);
  }

  host.pendingStreamRaw = parsed.raw;
  host.streamBatchedCount += 1;
  if (host.throttleTimer === null) {
    const waitMs = Math.max(16, throttleMs - elapsed);
    host.throttleTimer = createScheduledTimeout(host, () => {
      host.throttleTimer = null;
      host.flushStreamUpdates();
    }, waitMs);
  }
  return true;
}

/** Executes flushStreamUpdates for the slider. */
export function handleFlushStreamUpdates(host: SliderHost): boolean {
  if (host.pendingStreamRaw === null) return false;
  if (host.paused || (host.lockWhileDragging && host.isDragging)) return false;
  const nextRaw = host.pendingStreamRaw;
  host.pendingStreamRaw = null;
  return applyStreamRaw(host, nextRaw);
}

/** Executes cancelStreamThrottle for the slider. */
export function handleCancelStreamThrottle(host: SliderHost): void {
  if (host.throttleTimer !== null) {
    handleClearScheduledTimeout(host, host.throttleTimer);
    host.throttleTimer = null;
  }
  host.pendingStreamRaw = null;
  host.streamBatchedCount = 0;
}

/** Executes applyStreamRaw for the slider. */
export function applyStreamRaw(host: SliderHost, raw: number): boolean {
  const batched = Math.max(1, host.streamBatchedCount || 1);
  const dropped = host.streamDroppedWhileDragging;
  host.streamBatchedCount = 0;
  host.streamDroppedWhileDragging = 0;
  host.lastStreamAppliedAt = getCurrentTime(host);

  syncReconcileFromRaw(host, raw, false);
  host.value = formatExternalValue(host, host.internalRaw);
  syncPreviewEffectTarget(host);
  syncFormValue(host);
  syncHostAttrs(host);
  syncToLinked(host);
  host.requestUpdate();

  host.dispatchEvent(
    new CustomEvent<WarSliderStreamDetail>('war-slider-stream-update', {
      detail: {
        value: host.getValue(),
        rawValue: host.internalRaw,
        batchedCount: batched,
        droppedWhileDragging: dropped,
      },
      bubbles: true,
      composed: true,
    }),
  );
  return true;
}

/** Executes triggerDeviceConfirmation for the slider. */
export function handleTriggerDeviceConfirmation(host: SliderHost, detail: WarSliderEventDetail): void {
  const token = ++host.deviceToken;
  host.isInternalPending = true;
  host.pendingTargetRaw = detail.rawValue;
  host.deviceErrorText = '';
  syncHostAttrs(host);
  host.requestUpdate();
  if (host.isConnected) {
    handleEnqueueAnnouncement(host, 'status', host.getMessage('sliderPending'));
  }

  if (typeof host.confirm === 'function') {
    let result: boolean | Promise<boolean>;
    try {
      result = host.confirm(
        detail.value,
        detail.rawValue,
        host,
      );
    } catch (err: unknown) {
      const msg =
        err instanceof Error && err.message ? err.message : undefined;
      host.rejectPending(msg);
      return;
    }
    Promise.resolve(result).then(
      (ok) => {
        if (token !== host.deviceToken) return;
        if (ok === false) {
          host.rejectPending();
        } else {
          host.confirmPending(detail.rawValue);
        }
      },
      (err: unknown) => {
        if (token !== host.deviceToken) return;
        const msg =
          err instanceof Error && err.message ? err.message : undefined;
        host.rejectPending(msg);
      },
    );
  }
}

/** Executes confirmPending for the slider. */
export function handleConfirmPending(host: SliderHost, confirmedValue?: number | string | Date): boolean {
  if (confirmedValue !== undefined) {
    const parsed = host.parseExternalInput(confirmedValue);
    if (parsed !== null) {
      syncReconcileFromRaw(host, parsed.raw, false);
      host.value = formatExternalValue(host, host.internalRaw);
    }
  }
  host.confirmedRaw = host.internalRaw;
  host.isInternalPending = false;
  host.pending = false;
  host.pendingTargetRaw = null;
  host.deviceErrorText = '';
  syncFormValue(host);
  syncHostAttrs(host);
  syncToLinked(host);
  host.requestUpdate();
  host.dispatchEvent(
    new CustomEvent<WarSliderDeviceConfirmDetail>('war-slider-device-confirm', {
      detail: {
        value: host.getValue(),
        rawValue: host.internalRaw,
        confirmedValue: host.confirmedRaw,
      },
      bubbles: true,
      composed: true,
    }),
  );
  if (host.isConnected) {
    handleEnqueueAnnouncement(host, 'status', host.getMessage('sliderConfirmed'));
  }
  return true;
}

/** Executes rejectPending for the slider. */
export function handleRejectPending(host: SliderHost, errorMessage?: string): boolean {
  const revertRaw =
    host.confirmedRaw !== null ? host.confirmedRaw : resolveDefaultRaw(host);
  host.isInternalPending = false;
  host.pending = false;
  host.pendingTargetRaw = null;
  syncReconcileFromRaw(host, revertRaw, false);
  host.value = formatExternalValue(host, host.internalRaw);
  host.deviceErrorText =
    errorMessage?.trim() || host.getMessage('sliderDeviceError');
  syncFormValue(host);
  syncHostAttrs(host);
  syncToLinked(host);
  host.requestUpdate();
  host.dispatchEvent(
    new CustomEvent<WarSliderDeviceErrorDetail>('war-slider-device-error', {
      detail: {
        value: host.getValue(),
        rawValue: host.internalRaw,
        revertedTo: revertRaw,
        error: host.deviceErrorText,
      },
      bubbles: true,
      composed: true,
    }),
  );
  if (host.isConnected) {
    handleEnqueueAnnouncement(host, 'error', host.deviceErrorText);
  }
  return true;
}
