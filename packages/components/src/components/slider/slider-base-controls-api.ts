import { handleLinkedInput, handleLinkedChange } from './slider-feedback.js';
import { getSliderHost } from './slider-host.js';
import { handleHostWheel } from './slider-wheel.js';
import { handleRetry } from './slider-hold.js';
import { openPopover, closePopover, handleDocumentPointerDown } from './slider-popover.js';
import { handleMediaVolumeChange, handleMediaTimeUpdate, handleMediaProgress, handleMediaDurationChange } from './slider-media.js';
import { applySeekTo, toggleMute, setMuted, applyFitZoom, applyResetZoom } from './slider-media-controls.js';
import { handlePushStreamValue, handleFlushStreamUpdates, handleCancelStreamThrottle, handleConfirmPending, handleRejectPending } from './slider-streaming.js';
import { type WarSliderScheduleRule, type WarSliderScheduleState } from './slider-model.js';
import { handleStartSchedule, handleCancelSchedule, handleRestartSchedule, getScheduleState } from './slider-schedule.js';
import { SliderFormApiBase } from './slider-base-form-api.js';

/** Declares the wheel, popover, media, stream and schedule controls of the slider. */
export class SliderControlsApiBase extends SliderFormApiBase {
  private readonly handleLinkedInput = (event: Event): void => handleLinkedInput(getSliderHost(this), event);

  private readonly handleLinkedChange = (event: Event): void => handleLinkedChange(getSliderHost(this), event);

  private readonly handleHostWheel = (event: WheelEvent): void => handleHostWheel(getSliderHost(this), event);

  /** Dispatches `war-slider-retry` and recovers from a submission or boundary error. */
  retry(): void { handleRetry(getSliderHost(this)); }

  /** Opens the floating popover panel (when `floating` is enabled). */
  openPopover(): void { openPopover(getSliderHost(this)); }

  /** Closes the floating popover panel and optionally restores focus to the trigger button. */
  closePopover(restoreFocus = true): void { closePopover(getSliderHost(this), restoreFocus); }

  private readonly handleDocumentPointerDown = (event: PointerEvent): void => handleDocumentPointerDown(getSliderHost(this), event);

  private readonly handleMediaVolumeChange = (): void => handleMediaVolumeChange(getSliderHost(this));

  private readonly handleMediaTimeUpdate = (): void => handleMediaTimeUpdate(getSliderHost(this));

  private readonly handleMediaProgress = (): void => handleMediaProgress(getSliderHost(this));

  private readonly handleMediaDurationChange = (): void => handleMediaDurationChange(getSliderHost(this));

  /** Programmatically seeks to `timeSeconds` when in seek mode. */
  seekTo(timeSeconds: number): boolean { return applySeekTo(getSliderHost(this), timeSeconds); }

  /** Toggles audio mute state and synchronizes any attached `media` element. */
  toggleMute(): boolean { return toggleMute(getSliderHost(this)); }

  /** Sets audio mute state explicitly and dispatches `war-slider-mute-change`. */
  setMuted(nextMuted: boolean, announce = true): boolean { return setMuted(getSliderHost(this), nextMuted, announce); }

  /** Zooms to the configured fit level when `zoom` is enabled. */
  fitZoom(): boolean { return applyFitZoom(getSliderHost(this)); }

  /** Resets zoom level back to the configured default zoom level. */
  resetZoom(): boolean { return applyResetZoom(getSliderHost(this)); }

  /** Pushes a live streaming value with throttling, batching, and drag-lock protection. */
  pushStreamValue(next: number | string | Date): boolean { return handlePushStreamValue(getSliderHost(this), next); }

  /** Flushes any throttled/batched live stream value immediately (respecting drag lock). */
  flushStreamUpdates(): boolean { return handleFlushStreamUpdates(getSliderHost(this)); }

  /** Cancels any pending throttled stream timer. */
  cancelStreamThrottle(): void { handleCancelStreamThrottle(getSliderHost(this)); }

  /** Confirms a pending smart-device update and clears the local pending marker. */
  confirmPending(confirmedValue?: number | string | Date): boolean { return handleConfirmPending(getSliderHost(this), confirmedValue); }

  /** Rejects a pending smart-device update, reverting to the last confirmed value. */
  rejectPending(errorMessage?: string): boolean { return handleRejectPending(getSliderHost(this), errorMessage); }

  /** Activates a time-limited schedule rule and starts the automatic return timer. */
  startSchedule(ruleOrIndex?: WarSliderScheduleRule | number): boolean { return handleStartSchedule(getSliderHost(this), ruleOrIndex); }

  /** Cancels the active schedule timer and optionally reverts to the saved return value. */
  cancelSchedule(revert = true): boolean { return handleCancelSchedule(getSliderHost(this), revert); }

  /** Restarts the active or configured schedule from full duration. */
  restartSchedule(): boolean { return handleRestartSchedule(getSliderHost(this)); }

  /** Returns the current schedule timer state. */
  getScheduleState(): WarSliderScheduleState { return getScheduleState(getSliderHost(this)); }
}
