import { DEFAULT_SLIDER_RENDER_BUDGET_MS, SLIDER_REFERENCE_STATES } from './slider-reliability.js';
import type { SliderHost } from './slider-host.js';

/** Sets the validation, linking, persistence and submit defaults. */
export function applySliderValidationDefaults(host: SliderHost): void {
  host.submitAs = 'string';
  host.required = false;
  host.invalid = false;
  host.error = '';
  host.validateOn = 'blur';
  host.validators = null;
  host.presets = null;
  host.debounce = 0;
  host.commitOn = 'change';
  host.warn = false;
  host.warnMessage = '';
  host.warnSuggestion = '';
  host.warnConfirmable = false;
  host.link = '';
  host.total = null;
  host.linkLocked = false;
  host.busy = false;
  host.onSubmit = null;
  host.persistKey = '';
  host.persistStorage = 'local';
  host.persistTtl = null;
  host.persistVersion = 1;
  host.isSubmitting = false;
  host.isDebouncing = false;
  host.isValidating = false;
  host.isValidationShown = false;
  host.isWarningConfirmed = false;
  host.submitStatus = 'idle';
  host.submitMessage = '';
  host.linkMessage = '';
}

/** Sets the media, device, schedule, rating, theme and empty-state defaults. */
export function applySliderMediaDefaults(host: SliderHost): void {
  host.media = null;
  host.volumeCurve = 'perceptual';
  host.muted = false;
  host.muteButton = false;
  host.seek = false;
  host.buffered = null;
  host.chapters = null;
  host.liveStream = false;
  host.resetButton = false;
  host.zoom = false;
  host.throttle = 0;
  host.lockWhileDragging = true;
  host.pending = false;
  host.confirm = false;
  host.schedule = null;
  host.compareImages = false;
  host.rating = false;
  host.neutralStart = false;
  host.speed = false;
  host.ssr = false;
  host.debug = false;
  host.theme = 'auto';
  host.selected = false;
  host.tokens = null;
  host.brand = null;
  host.palette = null;
  host.fontScale = null;
  host.emptyText = '';
  host.emptyMessage = '';
  host.nonce = '';
}

/** Sets the data, performance, lazy-loading and diagnostics defaults. */
export function applySliderRuntimeDefaults(host: SliderHost): void {
  host.adapter = null;
  host.model = undefined;
  host.container = null;
  host.tagPrefix = '';
  host.perf = false;
  host.renderBudget = DEFAULT_SLIDER_RENDER_BUDGET_MS;
  host.maxPoints = 200;
  host.sampling = 'auto';
  host.windowing = false;
  host.animateChanges = true;
  host.paused = false;
  host.lazyParts = false;
  host.sharedObservers = true;
  host.lazy = false;
  host.lazyLoader = null;
  host.errorState = false;
  host.resizeMode = 'auto';
  host.minSize = 160;
  host.testHooks = true;
  host.clock = null;
  host.fixedLocale = '';
  host.referenceStates = SLIDER_REFERENCE_STATES;
  host.diagnosticsPanel = false;
}

/** Sets the internal pending, schedule, slot and error state defaults. */
export function applySliderStateDefaults(host: SliderHost): void {
  host.isInternalPending = false;
  host.pendingTargetRaw = null;
  host.confirmedRaw = null;
  host.deviceErrorText = '';
  host.isScheduleActive = false;
  host.scheduleRemainingMs = 0;
  host.scheduleTotalMs = 0;
  host.scheduleLabel = '';
  host.scheduleReturnExternal = null;
  host.scrubHoverRaw = null;
  host.isSpeedPaused = false;
  host.isReducedMotion = false;
  host.isHydrated = false;
  host.mediaBuffered = null;
  host.isTooltipDismissed = false;
  host.isTooltipPinnedByKey = false;
  host.isHoveringTooltip = false;
  host.isForcedColorsMedia = false;
  host.isSlottedLabel = false;
  host.slottedLabelText = '';
  host.isSlottedHeader = false;
  host.slottedHeaderText = '';
  host.isSlottedTooltip = false;
  host.isSlottedEmpty = false;
  host.isFocusVisible = false;
  host.isVisibleInViewport = true;
  host.lazyFeatureLoading = null;
  host.lazyFeatureStatusStamp = 0;
  host.boundaryErrorState = null;
  host.diagnosticsNonce = 0;
  host.sizeTier = 'full';
  host.invalidDataHint = '';
}
