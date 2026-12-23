import { type WarSliderScheduleRule, type WarSliderSpeedPreset, type WarSliderRatingStop, type WarSliderScheduleState } from './slider-model.js';
import { handleReducedMotionChange, handleForcedColorsChange, getRatingValue, handleClearRating, handleSelectRatingStop, toggleTooltipByKey, togglePause, applyResetSpeed } from './slider-modes.js';
import { getSliderHost } from './slider-host.js';
import { getEffectiveSpeedConfig, isNeutralUntouchedState, getNormalizedRatingStops } from './slider-option-getters.js';
import { applySeekTo, toggleMute, setMuted, applyFitZoom, applyResetZoom } from './slider-media-controls.js';
import { handlePushStreamValue, handleFlushStreamUpdates, handleCancelStreamThrottle, handleConfirmPending, handleRejectPending } from './slider-streaming.js';
import { handleStartSchedule, handleCancelSchedule, handleRestartSchedule, getScheduleState } from './slider-schedule.js';
import { getSsrMarkup, applyHydrate, applyHydrateFromSsr, parseFromModel, formatToModel, getModel } from './slider-ssr.js';
import { SliderPointerPopoverBase } from './slider-base-pointer-popover.js';

/** Holds the media, zoom, live stream, pending confirmation, schedule, rating, speed and server rendering members of the slider. */
export class SliderMediaModesBase extends SliderPointerPopoverBase {
  private boundMediaEl: HTMLMediaElement | null = null;

  private isMediaSyncing = false;

  private throttleTimer: number | null = null;

  private lastStreamAppliedAt = 0;

  private pendingStreamRaw: number | null = null;

  private streamBatchedCount = 0;

  private streamDroppedWhileDragging = 0;

  private deviceToken = 0;

  private scheduleTimer: number | null = null;

  private scheduleInterval: number | null = null;

  private scheduleEndsAt = 0;

  private activeScheduleRule: WarSliderScheduleRule | null = null;

  private isScheduleAutoStarted = false;

  private lastNonZeroSpeed = 1;

  private isSsrHydrateMatched = true;

  private isSsrHydrateNotified = false;

  private reducedMotionMq: MediaQueryList | null = null;

  private forcedColorsMq: MediaQueryList | null = null;

  private readonly handleReducedMotionChange = (e: MediaQueryListEvent): void => handleReducedMotionChange(getSliderHost(this), e);

  private readonly handleForcedColorsChange = (e: MediaQueryListEvent): void => handleForcedColorsChange(getSliderHost(this), e);

  private get effectiveSpeedConfig(): { enabled: boolean; presets: readonly WarSliderSpeedPreset[]; defaultSpeed: number; allowPause: boolean; respectReducedMotion: boolean; } { return getEffectiveSpeedConfig(getSliderHost(this)); }

  private get isNeutralUntouched(): boolean { return isNeutralUntouchedState(getSliderHost(this)); }

  private get normalizedRatingStops(): WarSliderRatingStop[] { return getNormalizedRatingStops(getSliderHost(this)); }

  private readonly handleMediaVolumeChange = (): void => this.feature<typeof import('./features/media.js')>('media')?.handleMediaVolumeChange(getSliderHost(this));

  private readonly handleMediaTimeUpdate = (): void => this.feature<typeof import('./features/media.js')>('media')?.handleMediaTimeUpdate(getSliderHost(this));

  private readonly handleMediaProgress = (): void => this.feature<typeof import('./features/media.js')>('media')?.handleMediaProgress(getSliderHost(this));

  private readonly handleMediaDurationChange = (): void => this.feature<typeof import('./features/media.js')>('media')?.handleMediaDurationChange(getSliderHost(this));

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

  /** Returns the rating as a number once touched/selected, or `null` when `neutralStart` is untouched. */
  getRatingValue(): number | null { return getRatingValue(getSliderHost(this)); }

  /** Clears a selected rating back to the untouched neutral starting state. */
  clearRating(): void { handleClearRating(getSliderHost(this)); }

  private setRatingStop(val: number): void { handleSelectRatingStop(getSliderHost(this), val); }

  private toggleTooltipByKey(): void { toggleTooltipByKey(getSliderHost(this)); }

  /** Toggles pause/resume when `speed` mode is active. */
  togglePause(): boolean { return togglePause(getSliderHost(this)); }

  /** Resets playback speed back to the configured default speed (typically `1x`). */
  resetSpeed(): boolean { return applyResetSpeed(getSliderHost(this)); }

  /** Returns server-safe static HTML markup for SSR pre-rendering. */
  getSsrMarkup(): string { return getSsrMarkup(getSliderHost(this)); }

  /** Public alias for `hydrateFromSsr(emitEvent)` to finalize client hydration. */
  hydrate(emitEvent = true): boolean { return applyHydrate(getSliderHost(this), emitEvent); }

  /** Hydrates SSR-rendered attributes/fallbacks smoothly without value jump. */
  hydrateFromSsr(emitEvent = true): boolean { return applyHydrateFromSsr(getSliderHost(this), emitEvent); }

  /** Converts an external domain/API model into the slider value via `adapter` and applies it. */
  fromModel<TModel = unknown>(model: TModel): number | string | Date | null { return parseFromModel<TModel>(getSliderHost(this), model); }

  /** Converts the current slider value back into the external domain/API shape via `adapter`. */
  toModel<TModel = unknown>(previousModel?: TModel): TModel { return formatToModel<TModel>(getSliderHost(this), previousModel); }

  /** Returns the current slider value converted through `adapter` (or raw external value if no adapter). */
  getModel<TModel = unknown>(): TModel { return getModel<TModel>(getSliderHost(this)); }
}
