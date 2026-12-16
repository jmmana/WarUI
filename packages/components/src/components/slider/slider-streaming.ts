import type { WarSliderEventDetail } from './slider-event-types.js';
import type { WarSliderStreamDetail, WarSliderDeviceConfirmDetail, WarSliderDeviceErrorDetail } from './slider-feature-event-types.js';
import type { SliderHost } from './slider-host.js';

/** Executes pushStreamValue for the slider. */
export function handlePushStreamValue(host: SliderHost, next: number | string | Date): boolean {
  const parsed = host.parseExternalInput(next);
  if (parsed === null) return false;

  if (host.paused || (host.lockWhileDragging && host.dragging)) {
    host.pendingStreamRaw = parsed.raw;
    if (host.lockWhileDragging && host.dragging) {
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
    return host.applyStreamRaw(parsed.raw);
  }

  const now = host.now();
  const elapsed = now - host.lastStreamAppliedAt;

  if (!isHidden && elapsed >= throttleMs && host.throttleTimer === null) {
    return host.applyStreamRaw(parsed.raw);
  }

  host.pendingStreamRaw = parsed.raw;
  host.streamBatchedCount += 1;
  if (host.throttleTimer === null) {
    const waitMs = Math.max(16, throttleMs - elapsed);
    host.throttleTimer = host.scheduleTimeout(() => {
      host.throttleTimer = null;
      host.flushStreamUpdates();
    }, waitMs);
  }
  return true;
}

/** Executes flushStreamUpdates for the slider. */
export function handleFlushStreamUpdates(host: SliderHost): boolean {
  if (host.pendingStreamRaw === null) return false;
  if (host.paused || (host.lockWhileDragging && host.dragging)) return false;
  const nextRaw = host.pendingStreamRaw;
  host.pendingStreamRaw = null;
  return host.applyStreamRaw(nextRaw);
}

/** Executes cancelStreamThrottle for the slider. */
export function handleCancelStreamThrottle(host: SliderHost): void {
  if (host.throttleTimer !== null) {
    host.clearScheduledTimeout(host.throttleTimer);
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
  host.lastStreamAppliedAt = host.now();

  host.reconcileFromRaw(raw, false);
  host.value = host.toExternalValue(host.internalRaw);
  host.syncPreviewEffectTarget();
  host.syncFormValue();
  host.syncHostAttrs();
  host.syncToLinked();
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
  host.internalPending = true;
  host.pendingTargetRaw = detail.rawValue;
  host.deviceErrorText = '';
  host.syncHostAttrs();
  host.requestUpdate();
  if (host.isConnected) {
    host.enqueueAnnouncement('status', host.message('sliderPending'));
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
      host.reconcileFromRaw(parsed.raw, false);
      host.value = host.toExternalValue(host.internalRaw);
    }
  }
  host.confirmedRaw = host.internalRaw;
  host.internalPending = false;
  host.pending = false;
  host.pendingTargetRaw = null;
  host.deviceErrorText = '';
  host.syncFormValue();
  host.syncHostAttrs();
  host.syncToLinked();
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
    host.enqueueAnnouncement('status', host.message('sliderConfirmed'));
  }
  return true;
}

/** Executes rejectPending for the slider. */
export function handleRejectPending(host: SliderHost, errorMessage?: string): boolean {
  const revertRaw =
    host.confirmedRaw !== null ? host.confirmedRaw : host.resolveDefaultRaw();
  host.internalPending = false;
  host.pending = false;
  host.pendingTargetRaw = null;
  host.reconcileFromRaw(revertRaw, false);
  host.value = host.toExternalValue(host.internalRaw);
  host.deviceErrorText =
    errorMessage?.trim() || host.message('sliderDeviceError');
  host.syncFormValue();
  host.syncHostAttrs();
  host.syncToLinked();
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
    host.enqueueAnnouncement('error', host.deviceErrorText);
  }
  return true;
}
