import { nothing, render, type PropertyValues, type TemplateResult } from 'lit';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import { LiveRegionController } from '../../controllers/live-region.js';
import type { WarSliderBidiMode, WarSliderDateFormat, WarSliderLocaleInfo, WarSliderMessage, WarSliderNumberFormat, WarSliderUnitConversion, WarSliderWritingMode } from './slider-i18n.js';
import { bufferedConverter, compareImagesConverter, confirmConverter, defaultTrueConverter, previewConverter, ratingConverter, speedConverter, ticksConverter, warnConverter, zoomConverter, type NormalizedSliderMark, type NormalizedSliderMarker, type NormalizedSliderStop, type NormalizedSliderZone, type WarSliderAnnounceLevel, type WarSliderAnnouncementCategory, type WarSliderAnnouncementEntry, type WarSliderBufferedRange, type WarSliderChapter, type WarSliderDebugState, type WarSliderItemSemantics, type WarSliderKeymapEntry, type WarSliderPreset, type WarSliderPreviewEffect, type WarSliderRatingStop, type WarSliderScheduleRule, type WarSliderScheduleState, type WarSliderSpeedPreset, type WarSliderStats, type WarSliderTick, type WarSliderVolumeCurve } from './slider-model.js';
import { buildSliderThemeStyles, exportSliderTokens, sliderTokens, type WarSliderBrandInput, type WarSliderColorPalette, type WarSliderContrastCheck, type WarSliderExportOptions, type WarSliderResolvedTheme, type WarSliderState } from './slider-theme.js';
import { DEFAULT_SLIDER_RENDER_BUDGET_MS, SLIDER_REFERENCE_STATES, getSliderSharedObserverStats, type WarSliderBoundaryError, type WarSliderDataSummary, type WarSliderDiagnosticsReport, type WarSliderEventLogEntry, type WarSliderIncrementalPatch, type WarSliderLazyFeature, type WarSliderLazyFeatureStatus, type WarSliderPerfMetrics, type WarSliderResizeMode, type WarSliderResourceCounts, type WarSliderSamplingMethod, type WarSliderSeedReplayResult, type WarSliderSharedObserverStats } from './slider-reliability.js';
import { catalog, type ValueKind } from './slider-constants.js';
import type { WarSliderChangeSource, WarSliderInteractionCause, WarSliderEventDetail, WarSliderHoldDetail, WarSliderInteractionStates, WarSliderInteractionDetail } from './slider-event-types.js';
import { en as sliderEnglish } from '@warlockcode/warui-core/i18n/messages/slider';
import { registerMessages } from '../../base/messages.js';
import { defineFeatures } from '../../base/features.js';
import { sliderBaseStyles } from './slider-styles-base.js';
import { sliderTrackStyles } from './slider-styles-track.js';
import { sliderThumbStyles } from './slider-styles-thumb.js';
import { sliderAdornmentsStyles } from './slider-styles-adornments.js';
import { sliderGradientsStyles } from './slider-styles-gradients.js';
import { sliderVariantsStyles } from './slider-styles-variants.js';
import { sliderModesStyles } from './slider-styles-modes.js';
import { sliderFormsStyles } from './slider-styles-forms.js';
import { sliderPanelsStyles } from './slider-styles-panels.js';
import { getSliderHost } from './slider-host.js';
import { renderSlider } from './slider-render.js';
import { getEmptyContent, setEmptyContent, getCurrentTime, createScheduledTimeout, handleClearScheduledTimeout, createScheduledInterval, handleClearScheduledInterval } from './slider-clock.js';
import { isDirtyState, isTouchedState, isPristineState, isUntouchedState, getAssociatedForm, getValidityState, getValidationMessage, canValidate, getValidationErrors, getValidationWarnings, isBusyState, getInteractionStates, getFormValue, syncFormValue, handleFormReset, handleFormDisabled, handleFormStateRestore } from './slider-form-state.js';
import { getResolvedLocale, getResolvedDirection, getEffectiveWritingMode, getEffectiveBidi, getEffectiveAxis, getEffectiveType, getEffectiveScale, getEffectiveNotation, getEffectiveFill, getEffectiveGradient, getEffectiveTooltipMode, isVisuallyReversedState } from './slider-locale-props.js';
import { getNormalizedStops, getEffectivePresets, getEffectiveVolumeCurve, getEffectiveSpeedConfig, getNormalizedRatingStops, isNeutralUntouchedState, getEffectivePreviewEffect, getNormalizedBuffered, getNormalizedChapters, isPendingStatus, getBounds } from './slider-option-getters.js';
import { getNormalizedMarks, getNormalizedZones, getNormalizedMarkers, getActiveZone, getComputedTicks, getEffectiveStep, getEffectiveFineStep, getEffectiveCoarseStep, getEffectivePrecision, getEffectiveOrientation, getEffectiveSize, getEffectiveDensity, getEffectiveVariant, getEffectiveThumbShape, getEffectiveLabelPosition, getEffectiveShape, getEffectivePopoverPlacement } from './slider-scale-getters.js';
import { isInteractionLockedState, getEffectiveSubmitAs, getEffectiveValidateOn, getEffectiveCommitOn, isValueMissingState, getActiveErrorMessages, getActiveWarningMessages, canShowValidationErrors, isCurrentlyInvalidState, getEffectiveResizeMode, getEffectiveSizeTier, isResponsiveCompactState, getEffectiveDisplayAs, getEffectiveTouchAction, getEffectiveWheelModifier, getEffectiveDebounce, isEmptyStateCheck, getActiveStates, getResolvedTheme } from './slider-validation-getters.js';
import { setMessages, getLocaleInfo, getUnitConversionHint, hasTranslatedMessage, isPseudoActive, formatVisualText, formatVisualMessage, renderBidi, formatSliderCatalogMessage, syncCatalog } from './slider-messages.js';
import { parseExternalInput, formatExternalValue, resolveDefaultRaw, getValue, getRawValue, getDefaultValue, setValue, applyStepUp, applyStepDown, applyReset } from './slider-value.js';
import { formatRawValue, formatTemplateVars, getFormattedValue, getTooltipText } from './slider-format.js';
import { getActiveRenderRoot, getPortalContainer, getPortalRoot, syncUpgradePredefinedProperties, createResizeObserver, closeResizeObservers, createIntersectionObserver, closeIntersectionObservers, getShadowActiveElement, getResourceCounts, handleDestroy } from './slider-observers.js';
import { handleConnected, handleDisconnected, handleFirstUpdated, handleUpdated } from './slider-lifecycle.js';
import { handleHostPointerEnter, handleHostPointerLeave, handleHostFocusIn, handleHostFocusOut, handleDocumentVisibilityChange } from './slider-host-events.js';
import { handleWillUpdate } from './slider-will-update.js';
import { syncReconcileModel, syncReconcileFromRaw, applyRawChange } from './slider-change.js';
import { emitSliderEvent, emitHoldEvent, emitZoneChange, handleZoneTransition, emitClamp } from './slider-events.js';
import { syncHostAttrs, syncStates, syncTheme, resolveActiveBrandInput, getBrandContrast, getPaletteColors, formatExportedTokens, applyInheritThemeTo } from './slider-theming.js';
import { syncCustomVars } from './slider-custom-vars.js';
import { syncInitialLightDomSlots, handleSlotChange, applyCssomMap, syncShadowStyles, syncNonce } from './slider-shadow-dom.js';
import { emitOrScheduleChange, handleChangeCommitted, resolveInteractionType, handleCancelDebounce, handleFlushDebounce, setTouchedState, setPristineState } from './slider-commit.js';
import { setCustomValidity, syncValidity, isValidityValid, handleReportValidity, computeValidation, emitInvalidEvent, applyPreset, handleConfirmWarning, handleWarnTransition } from './slider-validation.js';
import { syncRegisterLinkGroup, syncUnregisterLinkGroup, getLinkedPeers, computeLinkedRebalance, applyLinkedPeerUpdates } from './slider-links.js';
import { handleSubmit, handleCancelSubmit } from './slider-submit.js';
import { getPersistStorageArea, syncPersistedValue, loadPersistedValue, handleClearPersistedValue, updateInteractionStats, getStats, handleResetStats } from './slider-persistence.js';
import { handleTriggerFeedback, emitFeedbackTone, resolveLinkedTarget, syncAttachLinkedElement, closeLinkedElement, syncToLinked, handleLinkedInput, handleLinkedChange, handleLinkedEvent } from './slider-feedback.js';
import { applyPointerMagnet, computeRawFromPointer, handleTriggerJumpAnimation, handleClearJumpAnimation, handleTrackPointerDown, handleBeginPointerDrag } from './slider-pointer.js';
import { handleTrackPointerMove, handleTrackPointerUp, handleTrackLostPointerCapture, handleFinishPointerDrag, handleCancelDrag } from './slider-drag.js';
import { isEventInsideBase, handleHostWheel } from './slider-wheel.js';
import { syncKeyboardStepMode, handleThumbKeyDown } from './slider-keyboard.js';
import { handleFlushPendingKeyRelease, handleThumbKeyUp, handleFinishKeyRepeat } from './slider-keyboard-release.js';
import { applyStepByButton, handleStepButtonPointerDown, handleStepButtonPointerUp, handleStepButtonClick, handleClearRepeatTimers, handleFinishButtonRepeat } from './slider-buttons.js';
import { handleStartHold, handleCompleteHold, handleCancelHold, handleClearHoldTimer, handleCancelAllInteractions, handleRetry } from './slider-hold.js';
import { openPopover, closePopover, togglePopoverPanel, handlePopoverApply, handlePopoverKeyDown, handleDocumentPointerDown, syncBindPopoverOutside, closePopoverOutside, handleThumbFocus, handleThumbBlur } from './slider-popover.js';
import { resolveMediaTarget, syncAttachMediaElement, closeMediaElement, handleMediaVolumeChange, handleMediaTimeUpdate, handleMediaProgress, handleMediaDurationChange, syncFromMediaVolume, syncToMediaVolume, syncMutedToMedia, syncFromMediaPlayback, handleCommitMediaSeek } from './slider-media.js';
import { applySeekTo, toggleMute, setMuted, getMediaIconName, syncPreviewEffectTarget, applyFitZoom, applyResetZoom } from './slider-media-controls.js';
import { handlePushStreamValue, handleFlushStreamUpdates, handleCancelStreamThrottle, applyStreamRaw, handleTriggerDeviceConfirmation, handleConfirmPending, handleRejectPending } from './slider-streaming.js';
import { resolveScheduleRule, handleAutoStartSchedule, handleStartSchedule, handleCompleteSchedule, handleCancelSchedule, handleRestartSchedule, getScheduleState, handleClearScheduleTimers } from './slider-schedule.js';
import { getRatingValue, handleClearRating, handleSelectRatingStop, getEffectiveReducedMotion, getEffectiveForcedColors, isTooltipVisibleState, closeTooltip, toggleTooltipByKey, syncReducedMotionPreference, syncForcedColorsPreference, closeMediaQueryListeners, togglePause, applyResetSpeed, emitSpeedChange, handleReducedMotionChange, handleForcedColorsChange } from './slider-modes.js';
import { getSsrMarkup, applyHydrate, applyHydrateFromSsr, applyModelWithAdapter, parseFromModel, formatToModel, getModel, emitHydrateEvent } from './slider-ssr.js';
import { resolvePortalContainer, syncPortal, closePortal, getState } from './slider-portal.js';
import { getEffectiveAnimate, getEffectiveTestHooks, getEffectiveSamplingMethod, getTestId, getEventLog, handleClearEventLog, updateDiagnosticWarning, handleCaptureBoundaryError, handleClearBoundaryError, applyIncrementalUpdate, setPausedState, handleResume } from './slider-reliability-ops.js';
import { loadFeature, getPerfMetrics, getDataSummary, computeReplaySeed, getDiagnosticsReport } from './slider-diagnostics.js';
import { getEffectiveAnnounceLevel, handleClearAnnouncementTimers, emitValueChangeAnnouncement, handleEnqueueAnnouncement, emitAnnouncementBurst, emitAnnouncement, resolveExternalAriaText, getAccessibleName, formatDescription, getAccessibleDescription } from './slider-announce.js';
import { getKeymapEntries, getKeymapHelpText, getFocusedTarget, getItemSemantics, computeChangeSummaryData, getChangeSummary, formatChangeSummary } from './slider-semantics.js';
import { renderThumbInner, renderEndIcon } from './slider-render-icons.js';

registerMessages('slider', 'en', sliderEnglish);

export type {
  WarSliderChangeSource,
  WarSliderInteractionCause,
  WarSliderEventDetail,
  WarSliderHoldDetail,
  WarSliderInteractionStates,
  WarSliderClampDetail,
  WarSliderSyncErrorDetail,
  WarSliderZoneChangeDetail,
  WarSliderRetryDetail,
  WarSliderPopoverDetail,
  WarSliderFocusDetail,
  WarSliderInvalidDetail,
  WarSliderPresetDetail,
  WarSliderWarningConfirmDetail,
  WarSliderLinkUpdateDetail,
  WarSliderSubmitDetail,
  WarSliderRestoreDetail,
  WarSliderInteractionDetail,
  WarSliderValidator,
  WarSliderSubmitHandler,
  WarSliderMuteDetail,
  WarSliderSeekDetail,
  WarSliderZoomDetail,
} from './slider-event-types.js';
export type {
  WarSliderStreamDetail,
  WarSliderDeviceConfirmDetail,
  WarSliderDeviceErrorDetail,
  WarSliderScheduleDetail,
  WarSliderSpeedDetail,
  WarSliderHydrateDetail,
  WarSliderAnnounceDetail,
  WarSliderChangeSummaryDetail,
  WarSliderKeymapActionDetail,
  WarSliderLocaleChangeDetail,
  WarSliderErrorDetail,
  WarSliderFeatureDetail,
  WarSliderPauseDetail,
} from './slider-feature-event-types.js';
export type { WarSliderEventMap } from './slider-event-map.js';
import './slider-event-map.js';

/**
 * A form-associated single-value slider supporting numeric, date, time,
 * duration, and named-stop value models, controlled mode, percentage/relative
 * display, reversed/vertical orientation, two-way linked value displays, and
 * pointer/track/keyboard/wheel/magnet/touch/button/hold interactions.
 *
 * @tag war-slider
 * @fires war-slider-input-start - Fired when a user interaction begins (cancelable).
 * @fires war-slider-input - Fired continuously while the value changes (cancelable).
 * @fires war-slider-input-end - Fired when a user interaction finishes.
 * @fires war-slider-change - Fired when a value change is committed (cancelable).
 * @fires war-slider-clamp - Fired when an out-of-range value is clamped to min/max.
 * @fires war-slider-sync-error - Fired when a linked input contains an unparseable value.
 * @fires war-slider-hold-complete - Fired when a hold-to-fill interaction reaches completion.
 * @fires war-slider-hold-cancel - Fired when a hold-to-fill interaction is released early.
 * @fires war-slider-zone-change - Fired when the slider enters or leaves a threshold zone.
 * @fires war-slider-retry - Fired when the user triggers retry after a loading error.
 * @fires war-slider-popover-open - Fired when the floating popover panel opens.
 * @fires war-slider-popover-close - Fired when the floating popover panel closes.
 * @fires war-slider-popover-apply - Fired when the user clicks Apply inside the floating popover panel.
 * @fires war-slider-focus - Fired when the slider thumb receives focus.
 * @fires war-slider-blur - Fired when the slider thumb loses focus.
 * @fires war-slider-invalid - Fired when validation fails.
 * @fires war-slider-preset-select - Fired when a quick preset button is activated.
 * @fires war-slider-warning-confirm - Fired when the user confirms a soft-limit warning.
 * @fires war-slider-link-update - Fired when linked sliders rebalance to maintain a total.
 * @fires war-slider-submit - Fired when a submission starts (cancelable).
 * @fires war-slider-submit-success - Fired when a submission succeeds.
 * @fires war-slider-submit-error - Fired when a submission fails.
 * @fires war-slider-submit-cancel - Fired when an in-flight submission is canceled.
 * @fires war-slider-restore - Fired when a persisted value is restored from storage.
 * @fires war-slider-interaction - Analytics-free local usage hook fired on user interactions.
 * @fires war-slider-mute-change - Fired when audio mute state changes.
 * @fires war-slider-seek - Fired when a video/audio seek position is committed.
 * @fires war-slider-zoom-fit - Fired when the zoom Fit control is activated.
 * @fires war-slider-zoom-reset - Fired when the zoom Reset control is activated.
 * @fires war-slider-stream-update - Fired when a batched live stream update is applied.
 * @fires war-slider-device-confirm - Fired when a pending device change is confirmed.
 * @fires war-slider-device-error - Fired when a pending device change fails and reverts.
 * @fires war-slider-schedule-start - Fired when a timed/scheduled value starts.
 * @fires war-slider-schedule-end - Fired when a timed/scheduled value expires and reverts.
 * @fires war-slider-schedule-cancel - Fired when an active schedule is canceled.
 * @fires war-slider-speed-change - Fired when playback speed or pause state changes.
 * @fires war-slider-hydrate - Fired when an SSR slider completes client hydration.
 * @fires war-slider-announce - Fired when a polite screen-reader announcement is flushed.
 * @fires war-slider-change-summary - Fired when `describeChanges()` produces a change summary.
 * @fires war-slider-keymap-action - Fired when a mapped key executes a slider action.
 * @fires war-slider-locale-change - Fired when the resolved locale or writing direction changes at runtime.
 * @fires war-slider-error - Fired when a runtime error boundary contains a renderer, adapter, formatter, or handler error.
 * @fires war-slider-feature-load - Fired when a lazy-loaded optional feature finishes loading.
 * @fires war-slider-feature-error - Fired when a lazy-loaded optional feature falls back after a load error.
 * @fires war-slider-pause-change - Fired when incremental updates are paused or resumed.
 * @slot thumb - Optional custom content rendered inside the slider thumb.
 * @slot label - Optional custom label markup replacing the default `label` text while preserving the accessible name.
 * @slot header - Optional custom header markup replacing the default header row.
 * @slot tooltip - Optional custom tooltip markup replacing the default floating value bubble content.
 * @slot empty - Optional custom empty-state markup displayed when the slider has no selected value.
 * @slot before - Optional before layer for `compareImages` mode.
 * @slot after - Optional after layer for `compareImages` mode.
 * @csspart base - Outer wrapper of the slider.
 * @csspart header - Optional label and value readout row.
 * @csspart label - Visible label text.
 * @csspart value - Visible formatted value readout.
 * @csspart readout - Positioned current value readout output.
 * @csspart timezone - Explicit time zone badge for date/time axes.
 * @csspart control-row - Wrapper containing optional stepper buttons, end icons, and track.
 * @csspart start-icon - Optional start icon or end adornment.
 * @csspart end-icon - Optional end icon or end adornment.
 * @csspart decrement-button - Optional minus stepper button.
 * @csspart increment-button - Optional plus stepper button.
 * @csspart histogram - Optional distribution histogram behind/above the track.
 * @csspart histogram-bar - Individual bar inside the histogram.
 * @csspart preview - Optional preview strip behind/above the track.
 * @csspart preview-item - Individual item inside the preview strip.
 * @csspart track - Interactive rail container.
 * @csspart rail - Background track bar.
 * @csspart zones - Container for threshold zone bands inside the rail.
 * @csspart zone - Individual threshold zone band.
 * @csspart zone-labels - Container for threshold zone labels.
 * @csspart zone-label - Individual threshold zone label.
 * @csspart fill - Active range fill bar.
 * @csspart marks - Container for mark ticks along the rail.
 * @csspart mark - Individual mark tick marker.
 * @csspart markers - Container for reference markers along the rail.
 * @csspart marker - Individual reference marker.
 * @csspart marker-label - Individual reference marker label.
 * @csspart ticks - Container for scale ticks and labels.
 * @csspart tick - Individual major or minor tick.
 * @csspart tick-label - Individual tick label.
 * @csspart end-labels - Container for min and max end labels.
 * @csspart min-label - Minimum end label.
 * @csspart max-label - Maximum end label.
 * @csspart thumb - Focusable `role="slider"` handle.
 * @csspart bubble - Floating value tooltip/bubble shown during interaction.
 * @csspart tooltip - Alias part on the floating tooltip bubble for `::part(tooltip)`.
 * @csspart empty - Container for the `empty` slot when no value is selected.
 * @csspart step-hint - Active fine/coarse step indicator badge.
 * @csspart stops - Container for named stop ticks and labels.
 * @csspart stop - Individual named stop marker.
 * @csspart reason - Helper note explaining disabled or read-only state.
 * @csspart loader - Animated loading indicator shown while busy.
 * @csspart loading-status - Visible busy status text.
 * @csspart error - Error container shown when `loadingError` is set.
 * @csspart retry-button - Retry button shown when `loadingError` is set.
 * @csspart arc - Interactive SVG container for arc/circular sliders.
 * @csspart arc-rail - Background ring path of an arc/circular slider.
 * @csspart arc-fill - Active ring path of an arc/circular slider.
 * @csspart arc-readout - Center value readout inside an arc/circular slider.
 * @csspart print-summary - Static accessible text summary for print/static rendering.
 * @csspart popover-trigger - Button that opens the floating popover slider.
 * @csspart popover-panel - Floating dialog panel containing the slider.
 * @csspart popover-apply - Apply button inside the floating popover panel.
 * @csspart popover-close - Close button inside the floating popover panel.
 * @csspart keymap - Optional keyboard shortcut reference panel.
 * @csspart text-alternative - Text alternative summary for assistive technology or visible display.
 * @csspart keyboard-alternatives - Pointer-free button controls bar.
 * @csspart change-summary - Concise spoken/visible change summary container.
 * @csspart presets - Container for quick preset buttons.
 * @csspart preset - Individual quick preset button.
 * @csspart validation-error - Validation error message container.
 * @csspart warning - Non-blocking soft-limit warning message container.
 * @csspart warning-confirm - Optional confirm button inside the warning message.
 * @csspart submit-status - Submission success or status message container.
 * @csspart link-status - Linked slider constraint status message.
 * @csspart mute-button - Speaker mute/unmute toggle button for media volume.
 * @csspart buffered - Container for buffered media ranges inside the rail.
 * @csspart buffered-range - Individual buffered range segment.
 * @csspart chapters - Container for video seek chapter markers.
 * @csspart chapter - Individual chapter marker on the seek bar.
 * @csspart effect-preview - Live visual effect preview card for brightness/colour controls.
 * @csspart zoom-controls - Container for zoom Fit and Reset buttons.
 * @csspart zoom-fit - Zoom Fit button.
 * @csspart zoom-reset - Zoom Reset button.
 * @csspart reset-button - Standalone Reset to default button.
 * @csspart pending-marker - Confirmed-value marker on the track while a device update is pending.
 * @csspart pending-status - Status indicator while awaiting device confirmation.
 * @csspart schedule-status - Active schedule timer banner.
 * @csspart schedule-cancel - Cancel button inside the active schedule banner.
 * @csspart compare - Before/after image comparison stage.
 * @csspart compare-before - Before comparison layer.
 * @csspart compare-after - After comparison layer.
 * @csspart compare-before-label - Label for the before comparison layer.
 * @csspart compare-after-label - Label for the after comparison layer.
 * @csspart compare-divider - Draggable divider handle in compare mode.
 * @csspart rating-stops - Container for rating emoji/label stop buttons.
 * @csspart rating-stop - Individual rating stop button.
 * @csspart rating-clear - Clear rating button when a rating is selected.
 * @csspart speed-presets - Container for playback speed preset buttons.
 * @csspart speed-preset - Individual playback speed preset button.
 * @csspart speed-pause - Pause/play toggle button in speed mode.
 * @csspart speed-reset - Reset speed button in speed mode.
 * @csspart speed-preview - Live animation preview indicator scaled by playback speed.
 * @csspart debug - Optional debug diagnostics panel showing model and bounds state.
 * @csspart data-summary - Accessible summary of sampled or windowed large datasets.
 * @csspart partial-status - Notice shown when partial/invalid entries were skipped safely.
 * @csspart lazy-placeholder - Polite status placeholder shown while a lazy feature loads.
 * @csspart diagnostics - Optional local-only diagnostics panel with timings, warnings, and seed replay.
 * @cssprop --war-slider-track-size - Thickness of the track bar.
 * @cssprop --war-slider-track-radius - Border radius of the track bar.
 * @cssprop --war-slider-track-border - Optional border around the track bar.
 * @cssprop --war-slider-thumb-size - Diameter of the slider thumb.
 * @cssprop --war-slider-track-color - Background color of the rail.
 * @cssprop --war-slider-track-hover-color - Background color of the rail on hover.
 * @cssprop --war-slider-fill-color - Color of the active fill bar.
 * @cssprop --war-slider-fill-gradient - Optional gradient override for the active fill bar.
 * @cssprop --war-slider-fill-hover-color - Color of the active fill bar on hover.
 * @cssprop --war-slider-fill-active-color - Color of the active fill bar while dragging.
 * @cssprop --war-slider-thumb-color - Fill color of the thumb.
 * @cssprop --war-slider-thumb-border - Border color of the thumb.
 * @cssprop --war-slider-focus-ring - Focus ring color on `:focus-visible`.
 * @cssprop --war-slider-hover-ring - Hover/press halo color around the thumb.
 * @cssprop --war-slider-bubble-bg - Background color of the floating value bubble.
 * @cssprop --war-slider-bubble-text - Text color of the floating value bubble.
 * @cssprop --war-slider-bubble-border - Border color of the floating value bubble.
 * @cssprop --war-slider-mark-color - Tick mark color along the track.
 * @cssprop --war-slider-vertical-size - Block size of a vertical slider.
 * @cssprop --war-slider-arc-size - Diameter of an arc or circular slider.
 * @cssprop --war-slider-track-tint - Tint color for opacity track image preset.
 */

export class WarSlider extends WarElement {
  /** Getter so wrapper-gen does not force a string-only form value type. */
  static get formAssociated(): boolean {
    return true;
  }

  static override get observedAttributes(): string[] {
    return [...super.observedAttributes, 'dir', 'empty-content'];
  }

  /** Enables development warnings for `<war-slider>` instances when true. */
  static development = false;

  /** Global toggle allowing test hooks (`data-testid`, `eventLog`) to be stripped in production builds. */
  static testHooksEnabled = true;

  /** Enables or disables test hooks globally across all `<war-slider>` instances. */
  static enableTestHooks(enabled: boolean): void {
    WarSlider.testHooksEnabled = Boolean(enabled);
  }

  /** Returns shared observer pool and formatter cache metrics across all instances. */
  static getSharedObserverStats(): WarSliderSharedObserverStats {
    return getSliderSharedObserverStats();
  }

  /** Documented `--war-slider-*` design token contract. */
  static readonly tokens = sliderTokens;

  /** Exports base and slider design tokens as plain CSS text. */
  static readonly exportTokens = exportSliderTokens;

  static override features = defineFeatures({
    speed: {
      props: { speed: false },
      load: () => import('./features/speed.js'),
    },
    rating: {
      props: { rating: false },
      load: () => import('./features/rating.js'),
    },
    zoom: {
      props: { zoom: false },
      load: () => import('./features/zoom.js'),
    },
    presets: {
      props: { presets: null },
      load: () => import('./features/presets.js'),
    },
    keyboardAlternatives: {
      props: { keyboardAlternatives: false, showKeymap: false },
      load: () => import('./features/keyboard-alternatives.js'),
    },
  });

  static override properties = {
    value: {},
    defaultValue: { attribute: 'default-value' },
    min: {},
    max: {},
    step: { type: Number },
    precision: { type: Number },
    type: { reflect: true },
    format: {},
    timeZone: { attribute: 'time-zone' },
    stops: { attribute: false },
    labelField: { attribute: 'label-field' },
    valueField: { attribute: 'value-field' },
    disabled: { type: Boolean, reflect: true },
    readOnly: { type: Boolean, attribute: 'readonly', reflect: true },
    disabledReason: { attribute: 'disabled-reason' },
    readOnlyReason: { attribute: 'readonly-reason' },
    controlled: { type: Boolean, reflect: true },
    displayAs: { attribute: 'display-as', reflect: true },
    relativeBase: { type: Number, attribute: 'relative-base' },
    reverse: { type: Boolean, reflect: true },
    orientation: { reflect: true },
    syncWith: { attribute: 'sync-with' },
    showValue: { type: Boolean, attribute: 'show-value', reflect: true },
    name: { reflect: true },
    label: {},
    ariaLabel: { attribute: 'aria-label' },
    ariaLabelledby: { attribute: 'aria-labelledby' },
    ariaDescribedby: { attribute: 'aria-describedby' },
    ariaPosinset: { type: Number, attribute: 'aria-posinset' },
    ariaSetsize: { type: Number, attribute: 'aria-setsize' },
    locale: {},
    numberFormat: {
      attribute: 'number-format',
      converter: {
        fromAttribute: (val: string | null) => {
          if (val === null) return null;
          const trimmed = val.trim();
          if (!trimmed) return null;
          if (trimmed.startsWith('{')) {
            try {
              return JSON.parse(trimmed) as Intl.NumberFormatOptions;
            } catch {
              return null;
            }
          }
          return trimmed as WarSliderNumberFormat;
        },
        toAttribute: (val: unknown) =>
          typeof val === 'string' ? val : null,
      },
    },
    dateFormat: {
      attribute: 'date-format',
      converter: {
        fromAttribute: (val: string | null) => {
          if (val === null) return null;
          const trimmed = val.trim();
          if (!trimmed) return null;
          if (trimmed.startsWith('{')) {
            try {
              return JSON.parse(trimmed) as Intl.DateTimeFormatOptions;
            } catch {
              return null;
            }
          }
          return trimmed as WarSliderDateFormat;
        },
        toAttribute: (val: unknown) =>
          typeof val === 'string' ? val : null,
      },
    },
    calendar: {},
    bidi: { reflect: true },
    isolate: {
      converter: defaultTrueConverter,
      reflect: true,
    },
    numberingSystem: { attribute: 'numbering-system' },
    messageFormat: {
      attribute: 'message-format',
      converter: {
        fromAttribute: (val: string | null) => {
          if (val === null) return null;
          const trimmed = val.trim();
          if (!trimmed) return null;
          if (trimmed.startsWith('{') && trimmed.includes('"type"')) {
            try {
              return JSON.parse(trimmed) as WarSliderMessage;
            } catch {
              return trimmed;
            }
          }
          return trimmed;
        },
      },
    },
    pluralRules: {
      attribute: 'plural-rules',
      converter: {
        fromAttribute: (val: string | null) => {
          if (val === null) return null;
          const trimmed = val.trim();
          if (!trimmed) return null;
          if (trimmed.startsWith('{')) {
            try {
              return JSON.parse(trimmed) as Intl.PluralRulesOptions;
            } catch {
              return null;
            }
          }
          if (trimmed === 'ordinal' || trimmed === 'cardinal') {
            return { type: trimmed } as Intl.PluralRulesOptions;
          }
          return null;
        },
      },
    },
    messages: { attribute: false },
    unitSystem: { attribute: 'unit-system', reflect: true },
    collator: {
      converter: {
        fromAttribute: (val: string | null) => {
          if (val === null) return null;
          const trimmed = val.trim().toLowerCase();
          if (trimmed === 'false') return false;
          if (trimmed === '' || trimmed === 'true') return true;
          if (trimmed === 'asc' || trimmed === 'desc') return trimmed;
          if (trimmed.startsWith('{')) {
            try {
              return JSON.parse(trimmed) as Intl.CollatorOptions;
            } catch {
              return true;
            }
          }
          return true;
        },
      },
    },
    abbreviate: {
      converter: {
        fromAttribute: (val: string | null) => {
          if (val === null) return false;
          const trimmed = val.trim().toLowerCase();
          if (trimmed === 'false') return false;
          if (trimmed === '' || trimmed === 'true') return true;
          const num = Number(trimmed);
          return Number.isFinite(num) && num > 0 ? num : true;
        },
      },
    },
    pseudoLocale: {
      attribute: 'pseudo-locale',
      converter: {
        fromAttribute: (val: string | null) => {
          if (val === null) return false;
          const trimmed = val.trim().toLowerCase();
          if (trimmed === 'false') return false;
          if (
            trimmed === 'expand' ||
            trimmed === 'rtl' ||
            trimmed === 'accent' ||
            trimmed === 'bidi'
          ) {
            return trimmed;
          }
          return true;
        },
      },
    },
    writingMode: { attribute: 'writing-mode', reflect: true },
    lineHeight: { attribute: 'line-height' },
    maxLabelLength: { type: Number, attribute: 'max-label-length' },
    announceChange: { type: Boolean, attribute: 'announce-change' },
    announceLevel: { attribute: 'announce-level', reflect: true },
    textAlternative: { attribute: 'text-alternative', reflect: true },
    showKeymap: { type: Boolean, attribute: 'show-keymap', reflect: true },
    keyboardAlternatives: {
      type: Boolean,
      attribute: 'keyboard-alternatives',
      reflect: true,
    },
    pointerDisabled: {
      type: Boolean,
      attribute: 'pointer-disabled',
      reflect: true,
    },
    showOnFocus: {
      attribute: 'show-on-focus',
      converter: defaultTrueConverter,
      reflect: true,
    },
    forcedColors: { attribute: 'forced-colors', reflect: true },
    motion: { reflect: true },
    touchTargets: { attribute: 'touch-targets', reflect: true },
    trackClick: {
      attribute: 'track-click',
      converter: defaultTrueConverter,
      reflect: true,
    },
    animateTrackClick: {
      attribute: 'animate-track-click',
      converter: defaultTrueConverter,
      reflect: true,
    },
    keymap: { attribute: false },
    wheel: { type: Boolean, reflect: true },
    wheelModifier: { attribute: 'wheel-modifier', reflect: true },
    fineStep: { type: Number, attribute: 'fine-step' },
    coarseStep: { type: Number, attribute: 'coarse-step' },
    showStepHint: { type: Boolean, attribute: 'show-step-hint', reflect: true },
    marks: { attribute: false },
    magnet: { type: Boolean, reflect: true },
    magnetRadius: { type: Number, attribute: 'magnet-radius' },
    touchAction: { attribute: 'touch-action', reflect: true },
    haptics: { type: Boolean, reflect: true },
    sound: { type: Boolean, reflect: true },
    buttons: { type: Boolean, reflect: true },
    repeat: {
      attribute: 'repeat',
      converter: defaultTrueConverter,
      reflect: true,
    },
    repeatDelay: { type: Number, attribute: 'repeat-delay' },
    repeatInterval: { type: Number, attribute: 'repeat-interval' },
    valueBubble: { attribute: 'value-bubble', reflect: true },
    holdToFill: { type: Boolean, attribute: 'hold-to-fill', reflect: true },
    holdDuration: { type: Number, attribute: 'hold-duration' },
    holdResetOnRelease: {
      attribute: 'hold-reset-on-release',
      converter: defaultTrueConverter,
      reflect: true,
    },
    ticks: { converter: ticksConverter },
    minorTicks: { type: Number, attribute: 'minor-ticks' },
    tickPosition: { attribute: 'tick-position', reflect: true },
    tickFormat: { attribute: false },
    tooltip: { reflect: true },
    tooltipFormat: { attribute: 'tooltip-format' },
    unit: { reflect: true },
    currency: {},
    notation: { reflect: true },
    scale: { reflect: true },
    scaleExponent: { type: Number, attribute: 'scale-exponent' },
    scaleFn: { attribute: false },
    fill: { reflect: true },
    fillOrigin: { type: Number, attribute: 'fill-origin' },
    gradient: { reflect: true },
    zones: { attribute: false },
    markers: { attribute: false },
    startIcon: { attribute: 'start-icon' },
    endIcon: { attribute: 'end-icon' },
    startIconLabel: { attribute: 'start-icon-label' },
    endIconLabel: { attribute: 'end-icon-label' },
    mirrorIcons: {
      attribute: 'mirror-icons',
      converter: defaultTrueConverter,
      reflect: true,
    },
    axis: { reflect: true },
    histogram: { attribute: false },
    preview: { converter: previewConverter },
    previewSummary: { attribute: 'preview-summary' },
    endLabels: { type: Boolean, attribute: 'end-labels', reflect: true },
    minLabel: { attribute: 'min-label' },
    maxLabel: { attribute: 'max-label' },
    readout: { reflect: true },
    readoutTemplate: { attribute: 'readout-template' },
    size: { reflect: true },
    density: { reflect: true },
    variant: { reflect: true },
    thumbShape: { attribute: 'thumb-shape', reflect: true },
    thumbTemplate: { attribute: 'thumb-template' },
    showThumbValue: {
      type: Boolean,
      attribute: 'show-thumb-value',
      reflect: true,
    },
    labelPosition: { attribute: 'label-position', reflect: true },
    responsive: { type: Boolean, reflect: true },
    compactBreakpoint: { type: Number, attribute: 'compact-breakpoint' },
    loading: { type: Boolean, reflect: true },
    loadingLabel: { attribute: 'loading-label' },
    loadingError: { attribute: 'loading-error' },
    shape: { reflect: true },
    startAngle: { type: Number, attribute: 'start-angle' },
    endAngle: { type: Number, attribute: 'end-angle' },
    arcSize: { type: Number, attribute: 'arc-size' },
    trackImage: { attribute: 'track-image' },
    trackCheckerboard: {
      type: Boolean,
      attribute: 'track-checkerboard',
      reflect: true,
    },
    print: { type: Boolean, reflect: true },
    floating: { type: Boolean, reflect: true },
    popoverOpen: { type: Boolean, attribute: 'popover-open', reflect: true },
    popoverLabel: { attribute: 'popover-label' },
    popoverPlacement: { attribute: 'popover-placement', reflect: true },
    submitAs: { attribute: 'submit-as', reflect: true },
    required: { type: Boolean, reflect: true },
    invalid: { type: Boolean, reflect: true },
    error: {},
    validateOn: { attribute: 'validate-on', reflect: true },
    validators: { attribute: false },
    presets: { attribute: false },
    debounce: { type: Number, reflect: true },
    commitOn: { attribute: 'commit-on', reflect: true },
    warn: { converter: warnConverter },
    warnMessage: { attribute: 'warn-message' },
    warnSuggestion: { attribute: 'warn-suggestion' },
    warnConfirmable: {
      type: Boolean,
      attribute: 'warn-confirmable',
      reflect: true,
    },
    link: { reflect: true },
    total: { type: Number, reflect: true },
    linkLocked: { type: Boolean, attribute: 'link-locked', reflect: true },
    busy: { type: Boolean, reflect: true },
    onSubmit: { attribute: false },
    persistKey: { attribute: 'persist-key', reflect: true },
    persistStorage: { attribute: 'persist-storage', reflect: true },
    persistTtl: { type: Number, attribute: 'persist-ttl' },
    persistVersion: { type: Number, attribute: 'persist-version' },
    media: { attribute: 'media' },
    volumeCurve: { attribute: 'volume-curve', reflect: true },
    muted: { type: Boolean, reflect: true },
    muteButton: { type: Boolean, attribute: 'mute-button', reflect: true },
    seek: { type: Boolean, reflect: true },
    buffered: { converter: bufferedConverter },
    chapters: { attribute: false },
    liveStream: { type: Boolean, attribute: 'live-stream', reflect: true },
    resetButton: { type: Boolean, attribute: 'reset-button', reflect: true },
    zoom: { converter: zoomConverter },
    throttle: { type: Number, reflect: true },
    lockWhileDragging: {
      attribute: 'lock-while-dragging',
      converter: defaultTrueConverter,
      reflect: true,
    },
    pending: { type: Boolean, reflect: true },
    confirm: { converter: confirmConverter },
    schedule: { attribute: false },
    compareImages: {
      attribute: 'compare-images',
      converter: compareImagesConverter,
    },
    rating: { converter: ratingConverter },
    neutralStart: { type: Boolean, attribute: 'neutral-start', reflect: true },
    speed: { converter: speedConverter },
    ssr: { type: Boolean, reflect: true },
    debug: { type: Boolean, reflect: true },
    theme: { reflect: true },
    selected: { type: Boolean, reflect: true },
    tokens: { attribute: false },
    brand: { attribute: false },
    palette: {
      converter: {
        fromAttribute: (raw: string | null) => {
          if (raw === null) return null;
          const trimmed = raw.trim();
          if (!trimmed) return null;
          if (trimmed.startsWith('{')) {
            try {
              return JSON.parse(trimmed) as WarSliderColorPalette;
            } catch {
              return trimmed;
            }
          }
          return trimmed;
        },
        toAttribute: (val: unknown) =>
          typeof val === 'string' ? val : null,
      },
    },
    fontScale: { type: Number, attribute: 'font-scale' },
    emptyText: { attribute: 'empty-text' },
    emptyMessage: { attribute: 'empty-message' },
    nonce: { reflect: true },
    adapter: { attribute: false },
    model: { attribute: false },
    container: { attribute: false },
    tagPrefix: { attribute: 'tag-prefix' },
    perf: { type: Boolean, reflect: true },
    renderBudget: { type: Number, attribute: 'render-budget' },
    maxPoints: { type: Number, attribute: 'max-points' },
    sampling: { reflect: true },
    windowing: { type: Boolean, reflect: true },
    animateChanges: {
      attribute: 'animate',
      converter: defaultTrueConverter,
      reflect: true,
    },
    paused: { type: Boolean, reflect: true },
    lazyParts: { type: Boolean, attribute: 'lazy-parts', reflect: true },
    sharedObservers: {
      attribute: 'shared-observers',
      converter: defaultTrueConverter,
      reflect: true,
    },
    lazy: { type: Boolean, reflect: true },
    lazyLoader: { attribute: false },
    errorState: { type: Boolean, attribute: 'error-state', reflect: true },
    resizeMode: { attribute: 'resize-mode', reflect: true },
    minSize: { type: Number, attribute: 'min-size' },
    testHooks: {
      attribute: 'test-hooks',
      converter: defaultTrueConverter,
      reflect: true,
    },
    clock: { attribute: false },
    fixedLocale: { attribute: 'fixed-locale', reflect: true },
    referenceStates: { attribute: false },
    diagnosticsPanel: {
      type: Boolean,
      attribute: 'diagnostics-panel',
      reflect: true,
    },
    isDragging: { state: true },
    isHovering: { state: true },
    isPressed: { state: true },
    isFocused: { state: true },
    isJumping: { state: true },
    isHolding: { state: true },
    activeStepMode: { state: true },
    trackWidth: { state: true },
    containerWidth: { state: true },
    stamp: { state: true },
    isSubmitting: { state: true },
    isDebouncing: { state: true },
    isValidating: { state: true },
    isValidationShown: { state: true },
    isWarningConfirmed: { state: true },
    submitStatus: { state: true },
    submitMessage: { state: true },
    linkMessage: { state: true },
    isInternalPending: { state: true },
    pendingTargetRaw: { state: true },
    confirmedRaw: { state: true },
    deviceErrorText: { state: true },
    isScheduleActive: { state: true },
    scheduleRemainingMs: { state: true },
    scheduleTotalMs: { state: true },
    scheduleLabel: { state: true },
    scheduleReturnExternal: { state: true },
    scrubHoverRaw: { state: true },
    isSpeedPaused: { state: true },
    isReducedMotion: { state: true },
    isHydrated: { state: true },
    mediaBuffered: { state: true },
    isTooltipDismissed: { state: true },
    isTooltipPinnedByKey: { state: true },
    isHoveringTooltip: { state: true },
    isForcedColorsMedia: { state: true },
    isSlottedLabel: { state: true },
    slottedLabelText: { state: true },
    isSlottedHeader: { state: true },
    slottedHeaderText: { state: true },
    isSlottedTooltip: { state: true },
    isSlottedEmpty: { state: true },
    isFocusVisible: { state: true },
    isVisibleInViewport: { state: true },
    lazyFeatureLoading: { state: true },
    lazyFeatureStatusStamp: { state: true },
    boundaryErrorState: { state: true },
    diagnosticsNonce: { state: true },
    sizeTier: { state: true },
    invalidDataHint: { state: true },
  };


  static override styles = [
    WarElement.styles,
    buildSliderThemeStyles(),
    sliderBaseStyles,
    sliderTrackStyles,
    sliderThumbStyles,
    sliderAdornmentsStyles,
    sliderGradientsStyles,
    sliderVariantsStyles,
    sliderModesStyles,
    sliderFormsStyles,
    sliderPanelsStyles,
  ];


  declare value: number | string | Date | null;
  declare defaultValue: number | string | Date | null;
  declare min: number | string | Date | null;
  declare max: number | string | Date | null;
  declare step: number | null;
  declare precision: number | null;
  declare type: 'number' | 'date' | 'time' | 'duration';
  declare format:
    | string
    | ((value: number | Date, locale: string) => string)
    | null;
  declare timeZone: string;
  declare stops: readonly (string | number | Record<string, unknown>)[] | null;
  declare labelField: string;
  declare valueField: string;
  declare disabled: boolean;
  declare readOnly: boolean;
  declare disabledReason: string;
  declare readOnlyReason: string;
  declare controlled: boolean;
  declare displayAs: 'value' | 'percentage' | 'relative';
  declare relativeBase: number | null;
  declare reverse: boolean;
  declare orientation: 'horizontal' | 'vertical';
  declare syncWith: HTMLElement | string | null;
  declare showValue: boolean;
  declare name: string;
  declare label: string;
  declare ariaLabel: string | null;
  declare ariaLabelledby: string | null;
  declare ariaDescribedby: string | null;
  declare ariaPosinset: number | null;
  declare ariaSetsize: number | null;
  declare locale: string;
  declare numberFormat:
    | Intl.NumberFormatOptions
    | 'standard'
    | 'compact'
    | 'scientific'
    | 'engineering'
    | null;
  declare dateFormat:
    | 'short'
    | 'medium'
    | 'long'
    | 'full'
    | 'relative'
    | Intl.DateTimeFormatOptions
    | null;
  declare calendar: string;
  declare bidi: 'auto' | 'isolate' | 'plaintext' | 'off';
  declare isolate: boolean;
  declare numberingSystem: string;
  declare messageFormat:
    | string
    | {
        type: 'plural' | 'select';
        argument: string;
        variants: Record<string, unknown>;
      }
    | null;
  declare pluralRules:
    | Intl.PluralRulesOptions
    | ((count: number, locale: string) => string)
    | null;
  declare messages: Record<
    string,
    | string
    | {
        type: 'plural' | 'select';
        argument: string;
        variants: Record<string, unknown>;
      }
  > | null;
  declare unitSystem: 'auto' | 'metric' | 'imperial' | 'us' | 'uk';
  declare collator: boolean | 'asc' | 'desc' | Intl.CollatorOptions | null;
  declare abbreviate: boolean | number | null;
  declare pseudoLocale: boolean | 'expand' | 'rtl' | 'accent' | 'bidi' | null;
  declare writingMode:
    | 'horizontal-tb'
    | 'vertical-rl'
    | 'vertical-lr'
    | 'sideways-rl'
    | 'sideways-lr';
  declare lineHeight: number | string | null;
  declare maxLabelLength: number | null;
  declare announceChange: boolean;
  declare announceLevel: 'off' | 'minimal' | 'normal' | 'verbose';
  declare textAlternative: 'sr-only' | 'visible' | 'hidden';
  declare showKeymap: boolean;
  declare keyboardAlternatives: boolean;
  declare pointerDisabled: boolean;
  declare showOnFocus: boolean;
  declare forcedColors: 'auto' | 'active' | 'none';
  declare motion: 'auto' | 'reduce' | 'full';
  declare touchTargets: 'auto' | 'comfortable' | 'large';
  declare trackClick: boolean;
  declare animateTrackClick: boolean;
  declare keymap: Record<string, string> | null;
  declare wheel: boolean;
  declare wheelModifier: 'none' | 'shift' | 'alt' | 'ctrl' | 'meta';
  declare fineStep: number | null;
  declare coarseStep: number | null;
  declare showStepHint: boolean;
  declare marks: readonly (number | { value: number | string | Date; label?: string })[] | null;
  declare magnet: boolean;
  declare magnetRadius: number | null;
  declare touchAction: 'auto' | 'pan-y' | 'pan-x' | 'none';
  declare haptics: boolean;
  declare sound: boolean;
  declare buttons: boolean;
  declare repeat: boolean;
  declare repeatDelay: number;
  declare repeatInterval: number;
  declare valueBubble: 'auto' | 'always' | 'never';
  declare holdToFill: boolean;
  declare holdDuration: number;
  declare holdResetOnRelease: boolean;
  declare ticks: number | boolean | null;
  declare minorTicks: number;
  declare tickPosition: 'below' | 'above';
  declare tickFormat: ((value: number | Date, locale: string) => string) | null;
  declare tooltip: 'auto' | 'always' | 'never' | null;
  declare tooltipFormat:
    | string
    | ((value: number | Date, locale: string) => string)
    | null;
  declare unit: string;
  declare currency: string;
  declare notation: 'standard' | 'compact' | 'scientific' | 'engineering';
  declare scale: 'linear' | 'log' | 'power' | 'custom';
  declare scaleExponent: number;
  declare scaleFn: {
    toPosition: (value: number, min: number, max: number) => number;
    fromPosition: (position: number, min: number, max: number) => number;
  } | null;
  declare fill: 'start' | 'origin' | 'none';
  declare fillOrigin: number | null;
  declare gradient: 'none' | 'temperature' | 'spectrum' | 'semantic' | 'accent';
  declare zones:
    | readonly {
        from: number | string | Date;
        to: number | string | Date;
        label?: string;
        tone?: 'neutral' | 'info' | 'success' | 'warning' | 'danger';
      }[]
    | null;
  declare markers:
    | readonly {
        value: number | string | Date;
        label?: string;
        snap?: boolean;
        kind?: 'default' | 'recommended' | 'reference';
      }[]
    | null;
  declare startIcon: string;
  declare endIcon: string;
  declare startIconLabel: string;
  declare endIconLabel: string;
  declare mirrorIcons: boolean;
  declare axis: 'none' | 'number' | 'date' | 'time' | 'datetime';
  declare histogram: readonly number[] | null;
  declare preview:
    | readonly { label?: string; value?: number; image?: string }[]
    | {
        mode:
          | 'brightness'
          | 'contrast'
          | 'saturate'
          | 'hue'
          | 'temperature'
          | 'opacity'
          | 'custom';
        target?: HTMLElement | string | null;
        label?: string;
        cssProperty?: string;
        filter?: (rawValue: number, ratio: number) => string;
      }
    | string
    | null;
  declare previewSummary: string;
  declare endLabels: boolean;
  declare minLabel: string;
  declare maxLabel: string;
  declare readout: 'none' | 'start' | 'end' | 'top' | 'bottom';
  declare readoutTemplate: string;
  declare size: 'sm' | 'md' | 'lg';
  declare density: 'default' | 'compact' | 'comfortable' | 'spacious';
  declare variant: 'filled' | 'outlined' | 'minimal';
  declare thumbShape: 'circle' | 'square' | 'pill' | 'diamond' | 'bar';
  declare thumbTemplate:
    | string
    | ((value: number | string | Date, formatted: string) => string)
    | null;
  declare showThumbValue: boolean;
  declare labelPosition: 'top' | 'bottom' | 'start' | 'end';
  declare responsive: boolean;
  declare compactBreakpoint: number;
  declare loading: boolean;
  declare loadingLabel: string;
  declare loadingError: string;
  declare shape: 'linear' | 'arc' | 'circle';
  declare startAngle: number;
  declare endAngle: number | null;
  declare arcSize: number;
  declare trackImage: string;
  declare trackCheckerboard: boolean;
  declare print: boolean;
  declare floating: boolean;
  declare popoverOpen: boolean;
  declare popoverLabel: string;
  declare popoverPlacement: 'bottom' | 'top' | 'start' | 'end';
  declare submitAs: 'string' | 'number' | 'percentage' | 'json';
  declare required: boolean;
  declare invalid: boolean;
  declare error: string;
  declare validateOn: 'blur' | 'change' | 'input' | 'submit' | 'always';
  declare validators:
    | readonly ((
        value: number | string | Date,
        rawValue: number,
        element: HTMLElement,
      ) => unknown)[]
    | null;
  declare presets:
    | readonly {
        label: string;
        value: number | string | Date;
        description?: string;
        disabled?: boolean;
      }[]
    | null;
  declare debounce: number;
  declare commitOn: 'change' | 'release' | 'immediate';
  declare warn:
    | boolean
    | number
    | { min?: number; max?: number }
    | ((
        value: number | string | Date,
        rawValue: number,
      ) => boolean | string | null | undefined)
    | null;
  declare warnMessage: string;
  declare warnSuggestion: string;
  declare warnConfirmable: boolean;
  declare link: string;
  declare total: number | null;
  declare linkLocked: boolean;
  declare busy: boolean;
  declare onSubmit:
    | ((
        value: number | string | Date,
        rawValue: number,
        element: HTMLElement,
      ) => unknown)
    | null;
  declare persistKey: string;
  declare persistStorage: 'local' | 'session' | 'none';
  declare persistTtl: number | null;
  declare persistVersion: number;
  declare media: HTMLMediaElement | string | null;
  declare volumeCurve: 'linear' | 'perceptual' | 'logarithmic';
  declare muted: boolean;
  declare muteButton: boolean;
  declare seek: boolean;
  declare buffered: number | readonly { start: number; end: number }[] | null;
  declare chapters:
    | readonly { time: number; label: string; thumbnail?: string }[]
    | null;
  declare liveStream: boolean;
  declare resetButton: boolean;
  declare zoom:
    | boolean
    | {
        fitValue?: number;
        defaultValue?: number;
        snapLevels?: readonly number[];
        snapRadius?: number;
        showFit?: boolean;
        showReset?: boolean;
      }
    | null;
  declare throttle: number;
  declare lockWhileDragging: boolean;
  declare pending: boolean;
  declare confirm:
    | boolean
    | ((
        value: number | string | Date,
        rawValue: number,
        element: HTMLElement,
      ) => boolean | Promise<boolean>)
    | null;
  declare schedule:
    | {
        value?: number | string | Date;
        durationMs?: number;
        returnTo?: number | string | Date;
        startAt?: string | number | Date;
        endAt?: string | number | Date;
        timeZone?: string;
        label?: string;
        autoStart?: boolean;
      }
    | readonly {
        value: number | string | Date;
        durationMs?: number;
        returnTo?: number | string | Date;
        startAt?: string | number | Date;
        endAt?: string | number | Date;
        timeZone?: string;
        label?: string;
      }[]
    | null;
  declare compareImages:
    | boolean
    | {
        beforeSrc?: string;
        afterSrc?: string;
        beforeAlt?: string;
        afterAlt?: string;
        beforeLabel?: string;
        afterLabel?: string;
        aspectRatio?: string;
      }
    | null;
  declare rating:
    | boolean
    | readonly { value: number; label: string; emoji?: string }[]
    | null;
  declare neutralStart: boolean;
  declare speed:
    | boolean
    | {
        presets?: readonly { label: string; value: number }[];
        defaultSpeed?: number;
        allowPause?: boolean;
        respectReducedMotion?: boolean;
      }
    | null;
  declare ssr: boolean;
  declare debug: boolean;
  declare theme: 'light' | 'dark' | 'auto' | 'high-contrast';
  declare selected: boolean;
  declare tokens: Record<string, string> | null;
  declare brand:
    | string
    | {
        color: string;
        radius?: string;
        font?: string;
        scheme?: 'light' | 'dark';
      }
    | null;
  declare palette:
    | string
    | {
        kind: 'sequential' | 'diverging' | 'categorical';
        colorBlindSafe: boolean;
        colors: readonly string[];
      }
    | null;
  declare fontScale: number | null;
  declare emptyText: string;
  declare emptyMessage: string;
  declare nonce: string;
  declare adapter: {
    name?: string;
    fromModel(model: unknown): number | string | Date | null | undefined;
    toModel(value: number | string | Date, previousModel?: unknown): unknown;
    extractStops?(
      model: unknown,
    ): readonly (string | number | Record<string, unknown>)[] | null;
    extractBounds?(
      model: unknown,
    ): { min?: number; max?: number; step?: number } | null;
  } | null;
  declare model: unknown;
  declare container: HTMLElement | string | null;
  declare tagPrefix: string;
  declare perf: boolean;
  declare renderBudget: number;
  declare maxPoints: number;
  declare sampling: 'auto' | 'uniform' | 'aggregate' | 'min-max' | 'none';
  declare windowing: boolean;
  declare animateChanges: boolean;
  declare paused: boolean;
  declare lazyParts: boolean;
  declare sharedObservers: boolean;
  declare lazy: boolean;
  declare lazyLoader:
    | ((feature: 'zoom' | 'export' | 'editor' | 'diagnostics') => Promise<unknown>)
    | null;
  declare errorState: boolean;
  declare resizeMode: 'auto' | 'compact' | 'minimal' | 'full';
  declare minSize: number;
  declare testHooks: boolean;
  declare clock: {
    now(): number;
    setTimeout?(callback: () => void, ms: number): unknown;
    clearTimeout?(id: unknown): void;
    setInterval?(callback: () => void, ms: number): unknown;
    clearInterval?(id: unknown): void;
  } | null;
  declare fixedLocale: string;
  declare referenceStates: readonly {
    readonly id: string;
    readonly label: string;
    readonly attrs: Readonly<Record<string, string | boolean | number>>;
    readonly theme?: 'light' | 'dark' | 'high-contrast';
  }[];
  declare diagnosticsPanel: boolean;
  declare private isDragging: boolean;
  declare private isHovering: boolean;
  declare private isPressed: boolean;
  declare private isFocused: boolean;
  declare private isJumping: boolean;
  declare private isHolding: boolean;
  declare private activeStepMode: 'normal' | 'fine' | 'coarse';
  declare private trackWidth: number;
  declare private containerWidth: number;
  declare private stamp: number;
  declare private isSubmitting: boolean;
  declare private isDebouncing: boolean;
  declare private isValidating: boolean;
  declare private isValidationShown: boolean;
  declare private isWarningConfirmed: boolean;
  declare private submitStatus: 'idle' | 'pending' | 'success' | 'error';
  declare private submitMessage: string;
  declare private linkMessage: string;
  declare private isInternalPending: boolean;
  declare private pendingTargetRaw: number | null;
  declare private confirmedRaw: number | null;
  declare private deviceErrorText: string;
  declare private isScheduleActive: boolean;
  declare private scheduleRemainingMs: number;
  declare private scheduleTotalMs: number;
  declare private scheduleLabel: string;
  declare private scheduleReturnExternal: number | string | Date | null;
  declare private scrubHoverRaw: number | null;
  declare private isSpeedPaused: boolean;
  declare private isReducedMotion: boolean;
  declare private isHydrated: boolean;
  declare private mediaBuffered: readonly WarSliderBufferedRange[] | null;
  declare private isTooltipDismissed: boolean;
  declare private isTooltipPinnedByKey: boolean;
  declare private isHoveringTooltip: boolean;
  declare private isForcedColorsMedia: boolean;
  declare private isSlottedLabel: boolean;
  declare private slottedLabelText: string;
  declare private isSlottedHeader: boolean;
  declare private slottedHeaderText: string;
  declare private isSlottedTooltip: boolean;
  declare private isSlottedEmpty: boolean;
  declare private isFocusVisible: boolean;
  declare private isVisibleInViewport: boolean;
  declare private lazyFeatureLoading: WarSliderLazyFeature | null;
  declare private lazyFeatureStatusStamp: number;
  declare private boundaryErrorState: WarSliderBoundaryError | null;
  declare private diagnosticsNonce: number;
  declare private sizeTier: 'full' | 'compact' | 'minimal';
  declare private invalidDataHint: string;

  readonly internals: ElementInternals | undefined =
    typeof this.attachInternals === 'function'
      ? this.attachInternals()
      : undefined;

  private readonly live = new LiveRegionController(this, { debounce: 0 });
  private unwatchLocale: (() => void) | undefined;
  private unwatchConfig: (() => void) | undefined;
  private loadedLocale: string | undefined;

  private internalRaw = 0;
  private valueKind: ValueKind = 'number';
  private hasExplicitValue = false;
  private isDirty = false;
  private activePointerId: number | null = null;
  private dragStartRaw = 0;
  private dragStartExternal: number | string | Date = 0;
  private dragStartClientX = 0;
  private dragStartClientY = 0;
  private dragOffsetPx = 0;
  private dragCause: WarSliderInteractionCause = 'pointer';
  private isDragChanged = false;
  private precisionAnchorRaw: number | null = null;
  private precisionAnchorPos = 0;
  private touchPending: {
    pointerId: number;
    startX: number;
    startY: number;
    track: HTMLElement;
    cause: WarSliderInteractionCause;
  } | null = null;
  private jumpTimer: number | null = null;
  private wheelDeltaAcc = 0;
  private wheelResetTimer: number | null = null;
  private isKeyRepeating = false;
  private keyRepeatStartRaw = 0;
  private keyRepeatStartExternal: number | string | Date = 0;
  private isKeyRepeatChanged = false;
  private repeatDelayTimer: number | null = null;
  private repeatIntervalTimer: number | null = null;
  private buttonActiveDir: -1 | 1 | null = null;
  private buttonStartRaw = 0;
  private buttonStartExternal: number | string | Date = 0;
  private isButtonChanged = false;
  private isButtonPointerHandled = false;
  private holdTimer: number | null = null;
  private holdStartedAt = 0;
  private holdStartRaw = 0;
  private holdStartExternal: number | string | Date = 0;
  private holdSource: 'pointer' | 'keyboard' | null = null;
  private holdPointerId: number | null = null;
  private holdLastMilestone = 0;
  private lastFeedbackAt = 0;
  private audioCtx: AudioContext | null = null;
  private isSyncing = false;
  private linkedEl: HTMLElement | null = null;
  private resizeObserver: ResizeObserver | null = null;
  private lastActiveZone: NormalizedSliderZone | null = null;
  private readonly uid = Math.random().toString(36).slice(2, 9);
  private readonly labelId = `war-slider-label-${this.uid}`;
  private readonly reasonId = `war-slider-reason-${this.uid}`;
  private readonly readoutId = `war-slider-readout-${this.uid}`;
  private readonly previewSummaryId = `war-slider-preview-${this.uid}`;
  private readonly endLabelsId = `war-slider-ends-${this.uid}`;
  private readonly loadingId = `war-slider-loading-${this.uid}`;
  private readonly popoverId = `war-slider-popover-${this.uid}`;
  private readonly errorId = `war-slider-error-${this.uid}`;
  private readonly warningId = `war-slider-warning-${this.uid}`;
  private readonly linkStatusId = `war-slider-link-${this.uid}`;
  private isPopoverOutsideBound = false;
  private portalHostEl: HTMLDivElement | null = null;
  private portalShadowRoot: ShadowRoot | null = null;
  private portalCleanupTheme: (() => void) | null = null;
  private portalTargetContainer: HTMLElement | null = null;
  private lastPortalPopoverTemplate: TemplateResult | typeof nothing = nothing;
  private isTouched = false;
  private customValidityMessage = '';
  private validationErrorList: string[] = [];
  private validationWarningList: string[] = [];
  private validationToken = 0;
  private debounceTimer: number | null = null;
  private pendingDebouncedDetail: WarSliderEventDetail | null = null;
  private isKeyReleasePending = false;
  private keyReleaseStartRaw = 0;
  private keyReleaseStartExternal: number | string | Date = 0;
  private registeredLinkGroup = '';
  private registeredLinkRoot: Node | null = null;
  private isRebalancing = false;
  private submitToken = 0;
  private restoredPersistKey = '';
  private isLastWarnActive = false;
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
  private readonly pendingStatusId = `war-slider-pending-${this.uid}`;
  private readonly scheduleStatusId = `war-slider-schedule-${this.uid}`;
  private readonly descriptionId = `war-slider-desc-${this.uid}`;
  private readonly textAlternativeId = `war-slider-alt-${this.uid}`;
  private readonly tooltipId = `war-slider-tooltip-${this.uid}`;
  private readonly keymapId = `war-slider-keymap-${this.uid}`;
  private readonly headerId = `war-slider-header-${this.uid}`;
  private readonly emptyId = `war-slider-empty-${this.uid}`;
  private isThemeApplied = false;
  private hostAppliedVars = new Set<string>();
  private brandContrastCache: readonly WarSliderContrastCheck[] | null = null;
  private lastResolvedLocale: string | undefined;
  private lastResolvedDirection: 'ltr' | 'rtl' | undefined;
  private pendingShadowStyles: {
    trackTouchAction: string;
    compareRatio: string;
    arcSizePx: number;
    thumbStyle: Record<string, string>;
    arcThumbStyle: Record<string, string>;
    fillStyle: Record<string, string>;
    railMediaImage: string;
    bufferedStyles: Record<string, string>[];
    zoneStyles: Record<string, string>[];
    chapterLefts: string[];
    markStyles: Record<string, string>[];
    markerStyles: Record<string, string>[];
    pendingMarkerLeft: string;
    tickLefts: string[];
    zoneLabelLefts: string[];
    stopLefts: string[];
    compareClip: string;
    compareDividerLeft: string;
    effectFilter: string;
    effectOpacity: string;
    speedDur: string;
  } | null = null;
  private readonly handleHostPointerEnter = (): void => handleHostPointerEnter(getSliderHost(this));
  private readonly handleHostPointerLeave = (): void => handleHostPointerLeave(getSliderHost(this));
  private readonly handleHostFocusIn = (e: FocusEvent): void => handleHostFocusIn(getSliderHost(this), e);
  private readonly handleHostFocusOut = (e: FocusEvent): void => handleHostFocusOut(getSliderHost(this), e);
  private isMissingLabelWarned = false;
  private hasShadowFocusBeforeUpdate = false;
  private announceQueue: WarSliderAnnouncementEntry[] = [];
  private announceBurstTimer: number | null = null;
  private changeBaselineRaw = 0;
  private changeUpdateCount = 0;
  private isChangeInitialized = false;
  private dragTrackRect: DOMRect | null = null;
  private unobserveSharedResize: (() => void) | null = null;
  private intersectionObserver: IntersectionObserver | null = null;
  private unobserveSharedIntersection: (() => void) | null = null;
  private lastObservedTrackHeight = 0;
  private lastObservedBaseHeight = 0;
  private skippedHiddenResizes = 0;
  private perfRenderCount = 0;
  private perfBatchedCount = 0;
  private perfPendingRequestsInCycle = 0;
  private perfTotalRenderMs = 0;
  private perfLastRenderMs = 0;
  private perfMaxRenderMs = 0;
  private perfBudgetExceededCount = 0;
  private perfLayoutReadCount = 0;
  private perfYieldedToInputCount = 0;
  private renderMeasureStartMs = 0;
  private lastGoodRawValue = 0;
  private lastGoodExternalValue: number | string | Date = 0;
  private lastGoodFormatted = '';
  private lastFailedSource: 'renderer' | 'adapter' | 'formatter' | 'handler' | null =
    null;
  private partialDataNotice = '';
  private latestDataSummary: WarSliderDataSummary = {
    totalPoints: 0,
    renderedPoints: 0,
    hiddenPoints: 0,
    method: 'auto',
    windowed: false,
    windowStart: 0,
    windowEnd: 0,
    accuracyNote: '',
  };
  private pendingIncrementalPatch: WarSliderIncrementalPatch | null = null;
  private incrementalUpdateCount = 0;
  private skippedNoopUpdates = 0;
  private lazyFeatureStatuses: Record<WarSliderLazyFeature, WarSliderLazyFeatureStatus> = {
    zoom: 'idle',
    export: 'idle',
    editor: 'idle',
    diagnostics: 'idle',
  };
  private lazyFeaturePromises = new Map<
    WarSliderLazyFeature,
    Promise<WarSliderLazyFeatureStatus>
  >();
  private lazyFeatureModules = new Map<WarSliderLazyFeature, unknown>();
  private eventLogEntries: WarSliderEventLogEntry[] = [];
  private eventLogSeq = 0;
  private diagnosticWarnings: string[] = [];
  private lastDiagnosticsSeed = 'default-seed';
  private lastSeedReplay: WarSliderSeedReplayResult | null = null;
  private previousFocusTarget: HTMLElement | null = null;
  private isHostListenersAttached = false;
  private isDestroyed = false;
  private isVisibilityListenerBound = false;
  private readonly handleDocumentVisibilityChange = (): void => handleDocumentVisibilityChange(getSliderHost(this));
  private readonly dataSummaryId = `war-slider-data-summary-${this.uid}`;
  private readonly diagnosticsId = `war-slider-diagnostics-${this.uid}`;
  private reducedMotionMq: MediaQueryList | null = null;
  private forcedColorsMq: MediaQueryList | null = null;
  private readonly handleReducedMotionChange = (e: MediaQueryListEvent): void => handleReducedMotionChange(getSliderHost(this), e);
  private readonly handleForcedColorsChange = (e: MediaQueryListEvent): void => handleForcedColorsChange(getSliderHost(this), e);
  private stats: WarSliderStats = {
    interactions: 0,
    changes: 0,
    drags: 0,
    keyPresses: 0,
    wheelSteps: 0,
    buttonClicks: 0,
    presetSelections: 0,
    resets: 0,
    minValue: null,
    maxValue: null,
    lastValue: null,
    lastInteractionAt: null,
  };


  constructor() {
    super();
    this.value = null;
    this.defaultValue = null;
    this.min = null;
    this.max = null;
    this.step = null;
    this.precision = null;
    this.type = 'number';
    this.format = null;
    this.timeZone = '';
    this.stops = null;
    this.labelField = 'label';
    this.valueField = 'value';
    this.disabled = false;
    this.readOnly = false;
    this.disabledReason = '';
    this.readOnlyReason = '';
    this.controlled = false;
    this.displayAs = 'value';
    this.relativeBase = null;
    this.reverse = false;
    this.orientation = 'horizontal';
    this.syncWith = null;
    this.showValue = false;
    this.name = '';
    this.label = '';
    this.ariaLabel = null;
    this.ariaLabelledby = null;
    this.ariaDescribedby = null;
    this.ariaPosinset = null;
    this.ariaSetsize = null;
    this.locale = '';
    this.numberFormat = null;
    this.dateFormat = null;
    this.calendar = '';
    this.bidi = 'auto';
    this.isolate = true;
    this.numberingSystem = '';
    this.messageFormat = null;
    this.pluralRules = null;
    this.messages = null;
    this.unitSystem = 'auto';
    this.collator = null;
    this.abbreviate = false;
    this.pseudoLocale = false;
    this.writingMode = 'horizontal-tb';
    this.lineHeight = null;
    this.maxLabelLength = null;
    this.announceChange = false;
    this.announceLevel = 'normal';
    this.textAlternative = 'sr-only';
    this.showKeymap = false;
    this.keyboardAlternatives = false;
    this.pointerDisabled = false;
    this.showOnFocus = true;
    this.forcedColors = 'auto';
    this.motion = 'auto';
    this.touchTargets = 'auto';
    this.trackClick = true;
    this.animateTrackClick = true;
    this.keymap = null;
    this.wheel = false;
    this.wheelModifier = 'shift';
    this.fineStep = null;
    this.coarseStep = null;
    this.showStepHint = false;
    this.marks = null;
    this.magnet = false;
    this.magnetRadius = null;
    this.touchAction = 'auto';
    this.haptics = false;
    this.sound = false;
    this.buttons = false;
    this.repeat = true;
    this.repeatDelay = 400;
    this.repeatInterval = 80;
    this.valueBubble = 'auto';
    this.holdToFill = false;
    this.holdDuration = 1500;
    this.holdResetOnRelease = true;
    this.ticks = null;
    this.minorTicks = 0;
    this.tickPosition = 'below';
    this.tickFormat = null;
    this.tooltip = null;
    this.tooltipFormat = null;
    this.unit = '';
    this.currency = '';
    this.notation = 'standard';
    this.scale = 'linear';
    this.scaleExponent = 2;
    this.scaleFn = null;
    this.fill = 'start';
    this.fillOrigin = null;
    this.gradient = 'none';
    this.zones = null;
    this.markers = null;
    this.startIcon = '';
    this.endIcon = '';
    this.startIconLabel = '';
    this.endIconLabel = '';
    this.mirrorIcons = true;
    this.axis = 'none';
    this.histogram = null;
    this.preview = null;
    this.previewSummary = '';
    this.endLabels = false;
    this.minLabel = '';
    this.maxLabel = '';
    this.readout = 'none';
    this.readoutTemplate = '';
    this.size = 'md';
    this.density = 'default';
    this.variant = 'filled';
    this.thumbShape = 'circle';
    this.thumbTemplate = null;
    this.showThumbValue = false;
    this.labelPosition = 'top';
    this.responsive = false;
    this.compactBreakpoint = 280;
    this.loading = false;
    this.loadingLabel = '';
    this.loadingError = '';
    this.shape = 'linear';
    this.startAngle = -135;
    this.endAngle = null;
    this.arcSize = 160;
    this.trackImage = '';
    this.trackCheckerboard = false;
    this.print = false;
    this.floating = false;
    this.popoverOpen = false;
    this.popoverLabel = '';
    this.popoverPlacement = 'bottom';
    this.isDragging = false;
    this.isHovering = false;
    this.isPressed = false;
    this.isFocused = false;
    this.isJumping = false;
    this.isHolding = false;
    this.activeStepMode = 'normal';
    this.trackWidth = 0;
    this.containerWidth = 0;
    this.stamp = 0;
    this.submitAs = 'string';
    this.required = false;
    this.invalid = false;
    this.error = '';
    this.validateOn = 'blur';
    this.validators = null;
    this.presets = null;
    this.debounce = 0;
    this.commitOn = 'change';
    this.warn = false;
    this.warnMessage = '';
    this.warnSuggestion = '';
    this.warnConfirmable = false;
    this.link = '';
    this.total = null;
    this.linkLocked = false;
    this.busy = false;
    this.onSubmit = null;
    this.persistKey = '';
    this.persistStorage = 'local';
    this.persistTtl = null;
    this.persistVersion = 1;
    this.isSubmitting = false;
    this.isDebouncing = false;
    this.isValidating = false;
    this.isValidationShown = false;
    this.isWarningConfirmed = false;
    this.submitStatus = 'idle';
    this.submitMessage = '';
    this.linkMessage = '';
    this.media = null;
    this.volumeCurve = 'perceptual';
    this.muted = false;
    this.muteButton = false;
    this.seek = false;
    this.buffered = null;
    this.chapters = null;
    this.liveStream = false;
    this.resetButton = false;
    this.zoom = false;
    this.throttle = 0;
    this.lockWhileDragging = true;
    this.pending = false;
    this.confirm = false;
    this.schedule = null;
    this.compareImages = false;
    this.rating = false;
    this.neutralStart = false;
    this.speed = false;
    this.ssr = false;
    this.debug = false;
    this.theme = 'auto';
    this.selected = false;
    this.tokens = null;
    this.brand = null;
    this.palette = null;
    this.fontScale = null;
    this.emptyText = '';
    this.emptyMessage = '';
    this.nonce = '';
    this.adapter = null;
    this.model = undefined;
    this.container = null;
    this.tagPrefix = '';
    this.perf = false;
    this.renderBudget = DEFAULT_SLIDER_RENDER_BUDGET_MS;
    this.maxPoints = 200;
    this.sampling = 'auto';
    this.windowing = false;
    this.animateChanges = true;
    this.paused = false;
    this.lazyParts = false;
    this.sharedObservers = true;
    this.lazy = false;
    this.lazyLoader = null;
    this.errorState = false;
    this.resizeMode = 'auto';
    this.minSize = 160;
    this.testHooks = true;
    this.clock = null;
    this.fixedLocale = '';
    this.referenceStates = SLIDER_REFERENCE_STATES;
    this.diagnosticsPanel = false;
    this.isInternalPending = false;
    this.pendingTargetRaw = null;
    this.confirmedRaw = null;
    this.deviceErrorText = '';
    this.isScheduleActive = false;
    this.scheduleRemainingMs = 0;
    this.scheduleTotalMs = 0;
    this.scheduleLabel = '';
    this.scheduleReturnExternal = null;
    this.scrubHoverRaw = null;
    this.isSpeedPaused = false;
    this.isReducedMotion = false;
    this.isHydrated = false;
    this.mediaBuffered = null;
    this.isTooltipDismissed = false;
    this.isTooltipPinnedByKey = false;
    this.isHoveringTooltip = false;
    this.isForcedColorsMedia = false;
    this.isSlottedLabel = false;
    this.slottedLabelText = '';
    this.isSlottedHeader = false;
    this.slottedHeaderText = '';
    this.isSlottedTooltip = false;
    this.isSlottedEmpty = false;
    this.isFocusVisible = false;
    this.isVisibleInViewport = true;
    this.lazyFeatureLoading = null;
    this.lazyFeatureStatusStamp = 0;
    this.boundaryErrorState = null;
    this.diagnosticsNonce = 0;
    this.sizeTier = 'full';
    this.invalidDataHint = '';
  }

  /** @private Compatibility alias for `emptyMessage` without colliding with `slot="empty"` in Blazor wrappers. */
  get emptyContent(): string { return getEmptyContent(getSliderHost(this)); }

  /** @private */
  set emptyContent(value: string) { setEmptyContent(getSliderHost(this), value); }

  private getNow(): number { return getCurrentTime(getSliderHost(this)); }

  private setScheduledTimeout(cb: () => void, ms: number): number { return createScheduledTimeout(getSliderHost(this), cb, ms); }

  private closeScheduledTimeout(id: number | null): void { handleClearScheduledTimeout(getSliderHost(this), id); }

  private setScheduledInterval(cb: () => void, ms: number): number { return createScheduledInterval(getSliderHost(this), cb, ms); }

  private closeScheduledInterval(id: number | null): void { handleClearScheduledInterval(getSliderHost(this), id); }

  /** True after the value has changed away from its initial/default state. */
  get dirty(): boolean { return isDirtyState(getSliderHost(this)); }

  /** True after the control has been focused and blurred (or explicitly marked touched). */
  get touched(): boolean { return isTouchedState(getSliderHost(this)); }

  /** True when the value has not been modified from its initial/default state. */
  get pristine(): boolean { return isPristineState(getSliderHost(this)); }

  /** True when the control has not yet been visited/blurred. */
  get untouched(): boolean { return isUntouchedState(getSliderHost(this)); }

  /** Associated `<form>` element via `ElementInternals`, `form` attribute, or DOM ancestry. */
  get form(): HTMLFormElement | null { return getAssociatedForm(getSliderHost(this)); }

  /** Constraint validation state exposed via `ElementInternals`. */
  get validity(): ValidityState | undefined { return getValidityState(getSliderHost(this)); }

  /** Active constraint validation message. */
  get validationMessage(): string { return getValidationMessage(getSliderHost(this)); }

  /** Whether this control participates in constraint validation. */
  get willValidate(): boolean { return canValidate(getSliderHost(this)); }

  /** Current list of validation error messages (from required, custom error, and validators). */
  get validationErrors(): readonly string[] { return getValidationErrors(getSliderHost(this)); }

  /** Current list of non-blocking warning messages. */
  get validationWarnings(): readonly string[] { return getValidationWarnings(getSliderHost(this)); }

  /** True when saving, loading, debouncing, or explicitly marked busy. */
  get isBusy(): boolean { return isBusyState(getSliderHost(this)); }

  /** Current interaction states (`hover`, `pressed`, `focused`, `dragging`). */
  get states(): WarSliderInteractionStates { return getInteractionStates(getSliderHost(this)); }

  /** Active BCP 47 locale for formatting and localized messages. */
  get resolvedLocale(): string { return getResolvedLocale(getSliderHost(this)); }

  /** Effective writing direction (`ltr` or `rtl`). */
  get resolvedDirection(): 'ltr' | 'rtl' { return getResolvedDirection(getSliderHost(this)); }

  private get effectiveWritingMode(): WarSliderWritingMode { return getEffectiveWritingMode(getSliderHost(this)); }

  private get effectiveBidi(): WarSliderBidiMode { return getEffectiveBidi(getSliderHost(this)); }

  private get effectiveAxis(): 'none' | 'number' | 'date' | 'time' | 'datetime' { return getEffectiveAxis(getSliderHost(this)); }

  private get effectiveType(): 'number' | 'date' | 'time' | 'duration' { return getEffectiveType(getSliderHost(this)); }

  private get effectiveScale(): 'linear' | 'log' | 'power' | 'custom' { return getEffectiveScale(getSliderHost(this)); }

  private get effectiveNotation(): | 'standard' | 'compact' | 'scientific' | 'engineering' { return getEffectiveNotation(getSliderHost(this)); }

  private get effectiveFill(): 'start' | 'origin' | 'none' { return getEffectiveFill(getSliderHost(this)); }

  private get effectiveGradient(): | 'none' | 'temperature' | 'spectrum' | 'semantic' | 'accent' { return getEffectiveGradient(getSliderHost(this)); }

  private get effectiveTooltipMode(): 'auto' | 'always' | 'never' { return getEffectiveTooltipMode(getSliderHost(this)); }

  private get normalizedStops(): NormalizedSliderStop[] { return getNormalizedStops(getSliderHost(this)); }

  private get effectivePresets(): WarSliderPreset[] { return getEffectivePresets(getSliderHost(this)); }

  private get effectiveVolumeCurve(): WarSliderVolumeCurve { return getEffectiveVolumeCurve(getSliderHost(this)); }

  private get effectiveSpeedConfig(): { enabled: boolean; presets: readonly WarSliderSpeedPreset[]; defaultSpeed: number; allowPause: boolean; respectReducedMotion: boolean; } { return getEffectiveSpeedConfig(getSliderHost(this)); }

  private get normalizedRatingStops(): WarSliderRatingStop[] { return getNormalizedRatingStops(getSliderHost(this)); }

  private get isNeutralUntouched(): boolean { return isNeutralUntouchedState(getSliderHost(this)); }

  private get effectivePreviewEffect(): WarSliderPreviewEffect | null { return getEffectivePreviewEffect(getSliderHost(this)); }

  private get normalizedBuffered(): WarSliderBufferedRange[] { return getNormalizedBuffered(getSliderHost(this)); }

  private get normalizedChapters(): WarSliderChapter[] { return getNormalizedChapters(getSliderHost(this)); }

  private get isPendingState(): boolean { return isPendingStatus(getSliderHost(this)); }

  private get bounds() { return getBounds(getSliderHost(this)); }

  private get normalizedMarks(): NormalizedSliderMark[] { return getNormalizedMarks(getSliderHost(this)); }

  private get normalizedZones(): NormalizedSliderZone[] { return getNormalizedZones(getSliderHost(this)); }

  private get normalizedMarkers(): NormalizedSliderMarker[] { return getNormalizedMarkers(getSliderHost(this)); }

  private get activeZone(): NormalizedSliderZone | null { return getActiveZone(getSliderHost(this)); }

  private get computedTicks(): WarSliderTick[] { return getComputedTicks(getSliderHost(this)); }

  private get effectiveStep(): number { return getEffectiveStep(getSliderHost(this)); }

  private get effectiveFineStep(): number { return getEffectiveFineStep(getSliderHost(this)); }

  private get effectiveCoarseStep(): number { return getEffectiveCoarseStep(getSliderHost(this)); }

  private get effectivePrecision(): number { return getEffectivePrecision(getSliderHost(this)); }

  private get effectiveOrientation(): 'horizontal' | 'vertical' { return getEffectiveOrientation(getSliderHost(this)); }

  private get effectiveSize(): 'sm' | 'md' | 'lg' { return getEffectiveSize(getSliderHost(this)); }

  private get effectiveDensity(): | 'default' | 'compact' | 'comfortable' | 'spacious' { return getEffectiveDensity(getSliderHost(this)); }

  private get effectiveVariant(): 'filled' | 'outlined' | 'minimal' { return getEffectiveVariant(getSliderHost(this)); }

  private get effectiveThumbShape(): | 'circle' | 'square' | 'pill' | 'diamond' | 'bar' { return getEffectiveThumbShape(getSliderHost(this)); }

  private get effectiveLabelPosition(): 'top' | 'bottom' | 'start' | 'end' { return getEffectiveLabelPosition(getSliderHost(this)); }

  private get effectiveShape(): 'linear' | 'arc' | 'circle' { return getEffectiveShape(getSliderHost(this)); }

  private get effectivePopoverPlacement(): 'bottom' | 'top' | 'start' | 'end' { return getEffectivePopoverPlacement(getSliderHost(this)); }

  private get isInteractionLocked(): boolean { return isInteractionLockedState(getSliderHost(this)); }

  private get effectiveSubmitAs(): 'string' | 'number' | 'percentage' | 'json' { return getEffectiveSubmitAs(getSliderHost(this)); }

  private get effectiveValidateOn(): | 'blur' | 'change' | 'input' | 'submit' | 'always' { return getEffectiveValidateOn(getSliderHost(this)); }

  private get effectiveCommitOn(): 'change' | 'release' | 'immediate' { return getEffectiveCommitOn(getSliderHost(this)); }

  private get isValueMissing(): boolean { return isValueMissingState(getSliderHost(this)); }

  private get activeErrorMessages(): string[] { return getActiveErrorMessages(getSliderHost(this)); }

  private get activeWarningMessages(): string[] { return getActiveWarningMessages(getSliderHost(this)); }

  private get shouldShowValidationErrors(): boolean { return canShowValidationErrors(getSliderHost(this)); }

  private get isCurrentlyInvalid(): boolean { return isCurrentlyInvalidState(getSliderHost(this)); }

  private get effectiveResizeMode(): WarSliderResizeMode { return getEffectiveResizeMode(getSliderHost(this)); }

  private get effectiveSizeTier(): 'full' | 'compact' | 'minimal' { return getEffectiveSizeTier(getSliderHost(this)); }

  private get isResponsiveCompact(): boolean { return isResponsiveCompactState(getSliderHost(this)); }

  private get effectiveDisplayAs(): 'value' | 'percentage' | 'relative' { return getEffectiveDisplayAs(getSliderHost(this)); }

  private get effectiveTouchAction(): 'pan-y' | 'pan-x' | 'none' { return getEffectiveTouchAction(getSliderHost(this)); }

  private get effectiveWheelModifier(): | 'none' | 'shift' | 'alt' | 'ctrl' | 'meta' { return getEffectiveWheelModifier(getSliderHost(this)); }

  /** True when horizontal visual progression goes from right to left. */
  private get isVisuallyReversed(): boolean { return isVisuallyReversedState(getSliderHost(this)); }

  /** Registers custom messages globally for a locale on WarSlider. */
  static setMessages(
    locale: string,
    messages: Readonly<Record<string, unknown>>,
  ): Record<string, string[]> {
    return catalog.register(locale, messages);
  }

  /** Sets per-instance messages or registers messages for a specific locale, validating templates. */
  setMessages(messages: Readonly<Record<string, unknown>> | null, locale?: string,): Record<string, string[]> { return setMessages(getSliderHost(this), messages, locale); }

  /** Returns the resolved locale, direction, calendar, numbering system, unit system, and week start. */
  getLocaleInfo(): WarSliderLocaleInfo { return getLocaleInfo(getSliderHost(this)); }

  /** Returns the active unit conversion details when `unitSystem` converts `unit`. */
  getUnitConversionHint(): WarSliderUnitConversion { return getUnitConversionHint(getSliderHost(this)); }

  private hasTranslatedMessage(key: string): boolean { return hasTranslatedMessage(getSliderHost(this), key); }

  private isPseudoActive(): boolean { return isPseudoActive(getSliderHost(this)); }

  private formatVisualText(text: string, options: { translated?: boolean; abbreviate?: boolean } = {},): string { return formatVisualText(getSliderHost(this), text, options); }

  private getVisualMessage(key: string, values: Readonly<Record<string, string | number>> = {},): string { return formatVisualMessage(getSliderHost(this), key, values); }

  private renderBidi(rawText: string, displayText = rawText) { return renderBidi(getSliderHost(this), rawText, displayText); }

  private getMessage(key: string, values: Readonly<Record<string, string | number>> = {},): string { return formatSliderCatalogMessage(getSliderHost(this), key, values); }

  private syncCatalog(): void { syncCatalog(getSliderHost(this)); }

  /** Resolves an external input (number, string, Date, or stop key) to a numeric model value. */
  private parseExternalInput(input: number | string | Date | null | undefined,): { raw: number; kind: ValueKind } | null { return parseExternalInput(getSliderHost(this), input); }

  /** Converts an internal numeric value back to the caller's preserved external type. */
  private resolveExternalValue(raw: number): number | string | Date { return formatExternalValue(getSliderHost(this), raw); }

  /** Computes the clamped, snapped default numeric value. */
  private resolveDefaultRaw(): number { return resolveDefaultRaw(getSliderHost(this)); }

  /** Current external value (number, stop key, Date, or time string). */
  getValue(): number | string | Date { return getValue(getSliderHost(this)); }

  /** Current numeric model value. */
  getRawValue(): number { return getRawValue(getSliderHost(this)); }

  /** Resolved default value in the slider's external representation. */
  getDefaultValue(): number | string | Date { return getDefaultValue(getSliderHost(this)); }

  private formatRawValue(rawValue: number, spoken = false): string { return formatRawValue(getSliderHost(this), rawValue, spoken); }

  private formatTemplateVars(spoken = false) { return formatTemplateVars(getSliderHost(this), spoken); }

  /** Locale-formatted display string for the current value. */
  getFormattedValue(spoken = false): string { return getFormattedValue(getSliderHost(this), spoken); }

  private getTooltipText(): string { return getTooltipText(getSliderHost(this)); }

  /** Programmatically sets the slider value; ignores invalid values safely. */
  setValue(next: number | string | Date, options?: { silent?: boolean },): boolean { return setValue(getSliderHost(this), next, options); }

  /** Increments the value by `steps` step increments (marked as programmatic). */
  stepUp(steps = 1): boolean { return applyStepUp(getSliderHost(this), steps); }

  /** Decrements the value by `steps` step increments (marked as programmatic). */
  stepDown(steps = 1): boolean { return applyStepDown(getSliderHost(this), steps); }

  /** Restores the slider to its default value, clearing dirty/touched/validation/persisted state and emitting one change event. */
  reset(): boolean { return applyReset(getSliderHost(this)); }

  private get activeRenderRoot(): ShadowRoot | null { return getActiveRenderRoot(getSliderHost(this)); }

  /** Returns the resolved portal container element when `floating`, `popoverOpen`, and `container` are active. */
  getPortalContainer(): HTMLElement | null { return getPortalContainer(getSliderHost(this)); }

  /** Returns the scoped ShadowRoot of the active portal host, or `null` when not portalled. */
  getPortalRoot(): ShadowRoot | null { return getPortalRoot(getSliderHost(this)); }

  private applyPredefinedProperties(): void { syncUpgradePredefinedProperties(getSliderHost(this)); }

  private createResizeObserver(): void { createResizeObserver(getSliderHost(this)); }

  private closeResizeObservers(): void { closeResizeObservers(getSliderHost(this)); }

  private createIntersectionObserver(): void { createIntersectionObserver(getSliderHost(this)); }

  private closeIntersectionObservers(): void { closeIntersectionObservers(getSliderHost(this)); }

  override focus(options?: FocusOptions): void {
    if (this.disabled || this.print || !this.isConnected) return;
    const thumb = this.activeRenderRoot?.querySelector<HTMLElement>('.thumb');
    if (thumb) {
      thumb.focus(options);
    } else {
      super.focus(options);
      void this.updateComplete.then(() => {
        if (!this.disabled && !this.print && this.isConnected) {
          this.activeRenderRoot?.querySelector<HTMLElement>('.thumb')?.focus(options);
        }
      });
    }
  }

  private getShadowActiveElement(): Element | null { return getShadowActiveElement(getSliderHost(this)); }

  override blur(): void {
    if (!this.isConnected) return;
    const thumb = this.activeRenderRoot?.querySelector<HTMLElement>('.thumb');
    if (thumb && this.getShadowActiveElement() === thumb) {
      thumb.blur();
    } else {
      super.blur();
    }
  }

  formResetCallback(): void { handleFormReset(getSliderHost(this)); }

  formDisabledCallback(disabled: boolean): void { handleFormDisabled(getSliderHost(this), disabled); }

  formStateRestoreCallback(state: string | File | FormData | null): void { handleFormStateRestore(getSliderHost(this), state); }

  override attributeChangedCallback(
    name: string,
    oldVal: string | null,
    newVal: string | null,
  ): void {
    super.attributeChangedCallback(name, oldVal, newVal);
    if (name === 'dir' && oldVal !== newVal) {
      this.requestUpdate();
    } else if (name === 'empty-content' && oldVal !== newVal) {
      this.emptyMessage = newVal ?? '';
    }
  }

  override requestUpdate(
    name?: PropertyKey,
    oldValue?: unknown,
    options?: unknown,
  ): void {
    if (this.perf) {
      if (this.perfPendingRequestsInCycle > 0) {
        this.perfBatchedCount += 1;
      }
      this.perfPendingRequestsInCycle += 1;
    }
    super.requestUpdate(name, oldValue, options as never);
  }

  override connectedCallback(): void {
    this.isDestroyed = false;
    this.applyPredefinedProperties();
    super.connectedCallback();
    handleConnected(getSliderHost(this));
  }

  override disconnectedCallback(): void { handleDisconnected(getSliderHost(this), () => super.disconnectedCallback()); }

  /** Releases all listeners, timers, observers, audio contexts, and caches explicitly. */
  destroy(): void { handleDestroy(getSliderHost(this)); }

  /** Returns counts of currently retained listeners, timers, observers, and caches for leak checks. */
  getResourceCounts(): WarSliderResourceCounts { return getResourceCounts(getSliderHost(this)); }

  protected override firstUpdated(): void { handleFirstUpdated(getSliderHost(this)); }

  protected override updated(changed: PropertyValues): void { super.updated(changed); handleUpdated(getSliderHost(this), changed); }

  protected override willUpdate(changed: PropertyValues): void { handleWillUpdate(getSliderHost(this), changed); }

  private syncModel(emitClamp: boolean): void { syncReconcileModel(getSliderHost(this), emitClamp); }

  private syncFromRaw(raw: number, emitClamp: boolean): void { syncReconcileFromRaw(getSliderHost(this), raw, emitClamp); }

  private applyRawChange(candidateRaw: number, options: { programmatic: boolean; source: WarSliderChangeSource; cause: WarSliderInteractionCause; emitInput: boolean; emitChange: boolean; stepOverride?: number; skipSnap?: boolean; feedback?: boolean; },): boolean { return applyRawChange(getSliderHost(this), candidateRaw, options); }

  private emitSliderEvent(name: | 'war-slider-input-start' | 'war-slider-input' | 'war-slider-input-end' | 'war-slider-change', detail: WarSliderEventDetail,): boolean { return emitSliderEvent(getSliderHost(this), name, detail); }

  private emitHoldEvent(name: 'war-slider-hold-complete' | 'war-slider-hold-cancel', detail: WarSliderHoldDetail,): void { emitHoldEvent(getSliderHost(this), name, detail); }

  private emitZoneChange(zone: NormalizedSliderZone | null, previousZone: NormalizedSliderZone | null, value: number | string | Date, rawValue: number,): void { emitZoneChange(getSliderHost(this), zone, previousZone, value, rawValue); }

  private handleCheckZoneTransition(rawValue: number, externalValue: number | string | Date, userTriggered: boolean,): void { handleZoneTransition(getSliderHost(this), rawValue, externalValue, userTriggered); }

  private emitClamp(attemptedValue: number, clampedValue: number, min: number, max: number, bound: 'min' | 'max',): void { emitClamp(getSliderHost(this), attemptedValue, clampedValue, min, max, bound); }

  /** Returns the serialized form submission value based on `submitAs` (or `null` when disabled or rating untouched). */
  getFormValue(): string | null { return getFormValue(getSliderHost(this)); }

  private syncFormValue(): void { syncFormValue(getSliderHost(this)); }

  private syncHostAttrs(): void { syncHostAttrs(getSliderHost(this)); }

  private get isEmptyState(): boolean { return isEmptyStateCheck(getSliderHost(this)); }

  /** Active visual/interaction states reflected on `:state()` and `data-state`. */
  get activeStates(): readonly WarSliderState[] { return getActiveStates(getSliderHost(this)); }

  /** Resolved theme (`light`, `dark`, or `high-contrast`), following ancestor regions and system mode when `theme="auto"`. */
  get resolvedTheme(): WarSliderResolvedTheme { return getResolvedTheme(getSliderHost(this)); }

  /** Reflects `activeStates` onto `:host` as `data-state` and `:state()` via `ElementInternals`. */
  private syncStates(): void { syncStates(getSliderHost(this)); }

  /** Mirrors explicit `theme` and effective `density` onto the host for pure-CSS styling. */
  private syncTheme(): void { syncTheme(getSliderHost(this)); }

  private resolveActiveBrandInput(): WarSliderBrandInput | null { return resolveActiveBrandInput(getSliderHost(this)); }

  /** Returns contrast audit rows for the active `brand` prop, or `null` when unset/invalid. */
  getBrandContrast(): readonly WarSliderContrastCheck[] | null { return getBrandContrast(getSliderHost(this)); }

  /** Returns the resolved colour scale for the active `palette` prop. */
  getPaletteColors(count = 5): string[] { return getPaletteColors(getSliderHost(this), count); }

  /** Exports all base and `--war-slider-*` tokens (including active overrides & contrast audit) as CSS text. */
  exportTokens(options: WarSliderExportOptions = {}): string { return formatExportedTokens(getSliderHost(this), options); }

  /** Propagates the active scoped theme and custom tokens to a portalled element outside this subtree. */
  inheritThemeTo(target: HTMLElement): () => void { return applyInheritThemeTo(getSliderHost(this), target); }

  /** Applies `fontScale`, `brand`, `palette`, and `tokens` via CSSOM without inline style templates. */
  private syncCustomVars(): void { syncCustomVars(getSliderHost(this)); }

  private syncInitialLightDomSlots(): void { syncInitialLightDomSlots(getSliderHost(this)); }

  private handleSlotChange(event: Event): void { handleSlotChange(getSliderHost(this), event); }

  private applyCssomMap(el: HTMLElement | null | undefined, props: Record<string, string>, clearKeys: readonly string[],): void { applyCssomMap(getSliderHost(this), el, props, clearKeys); }

  /** Applies dynamic positions/custom properties inside shadow DOM via CSSOM instead of inline `style` attributes. */
  private syncShadowStyles(): void { syncShadowStyles(getSliderHost(this)); }

  /** Forwards `nonce` to any fallback `<style>` elements in legacy shadow DOM environments. */
  private syncNonce(): void { syncNonce(getSliderHost(this)); }

  private get effectiveDebounce(): number { return getEffectiveDebounce(getSliderHost(this)); }

  private handleScheduledChange(detail: WarSliderEventDetail): boolean { return emitOrScheduleChange(getSliderHost(this), detail); }

  private handleChangeCommitted(detail: WarSliderEventDetail): void { handleChangeCommitted(getSliderHost(this), detail); }

  private resolveCauseToInteractionType(cause?: WarSliderInteractionCause,): WarSliderInteractionDetail['type'] { return resolveInteractionType(getSliderHost(this), cause); }

  /** Cancels any pending debounced `war-slider-change` commit and clears the busy indicator. */
  cancelDebounce(): void { handleCancelDebounce(getSliderHost(this)); }

  /** Immediately flushes any pending debounced `war-slider-change` commit. */
  flushDebounce(): boolean { return handleFlushDebounce(getSliderHost(this)); }

  /** Marks the slider as touched (visited) without modifying its value. */
  markTouched(): void { setTouchedState(getSliderHost(this)); }

  /** Resets dirty and touched flags back to pristine/untouched without changing the value. */
  markPristine(): void { setPristineState(getSliderHost(this)); }

  /** Sets a custom constraint validation message (empty string clears it). */
  setCustomValidity(message: string): void { setCustomValidity(getSliderHost(this), message); }

  private syncValidity(): void { syncValidity(getSliderHost(this)); }

  /** Synchronously checks constraint validity and emits `war-slider-invalid` when invalid. */
  checkValidity(): boolean { return isValidityValid(getSliderHost(this)); }

  /** Checks validity, reveals validation messages, and focuses the thumb if invalid. */
  reportValidity(): boolean { return handleReportValidity(getSliderHost(this)); }

  /** Runs required + sync/async custom `validators`, updating errors, warnings, and `ElementInternals`. */
  async validate(options?: { show?: boolean; silent?: boolean }): Promise<boolean> { return computeValidation(getSliderHost(this), options); }

  private emitInvalidEvent(): void { emitInvalidEvent(getSliderHost(this)); }

  /** Applies a preset by index, label, or `WarSliderPreset` object. */
  applyPreset(target: number | string | WarSliderPreset): boolean { return applyPreset(getSliderHost(this), target); }

  /** Confirms/acknowledges the active soft-limit warning until the value changes again. */
  confirmWarning(): void { handleConfirmWarning(getSliderHost(this)); }

  private handleCheckWarnTransition(): void { handleWarnTransition(getSliderHost(this)); }

  private setLinkGroup(): void { syncRegisterLinkGroup(getSliderHost(this)); }

  private closeLinkGroup(): void { syncUnregisterLinkGroup(getSliderHost(this)); }

  private getLinkedPeers(): WarSlider[] { return getLinkedPeers(getSliderHost(this) as never) as never; }

  private computeLinkedRebalance(desiredRaw: number): { activeValue: number; peerUpdates: Array<{ peer: WarSlider; value: number }>; constrained: boolean; } | null { return computeLinkedRebalance(getSliderHost(this), desiredRaw as never) as never; }

  private applyLinkedPeerUpdates(updates: Array<{ peer: WarSlider; value: number }>,): void { applyLinkedPeerUpdates(getSliderHost(this), updates as never) as never; }

  /** Runs validation and submits the current value through `onSubmit` with busy locking and retry support. */
  async submit(): Promise<boolean> { return handleSubmit(getSliderHost(this)); }

  /** Cancels any in-flight `submit()` operation and unlocks the slider. */
  cancelSubmit(): void { handleCancelSubmit(getSliderHost(this)); }

  private getPersistStorageArea(): Storage | null { return getPersistStorageArea(getSliderHost(this)); }

  private setCurrentValue(): void { syncPersistedValue(getSliderHost(this)); }

  /** Restores a previously persisted value under `persistKey`, clamping to current bounds. */
  restorePersistedValue(): boolean { return loadPersistedValue(getSliderHost(this)); }

  /** Removes the persisted value stored under `persistKey`. */
  clearPersistedValue(): void { handleClearPersistedValue(getSliderHost(this)); }

  private updateInteraction(type: WarSliderInteractionDetail['type'], value: number | string | Date, rawValue: number, previousValue: number | string | Date, delta: number,): void { updateInteractionStats(getSliderHost(this), type, value, rawValue, previousValue, delta); }

  /** Returns a plain clone of local in-memory interaction statistics (nothing is sent anywhere). */
  getStats(): WarSliderStats { return getStats(getSliderHost(this)); }

  /** Resets all local in-memory interaction statistics back to zero. */
  resetStats(): void { handleResetStats(getSliderHost(this)); }

  private handleFeedbackTrigger(value: number, min: number, max: number): void { handleTriggerFeedback(getSliderHost(this), value, min, max); }

  private emitFeedbackTone(kind: 'step' | 'limit'): void { emitFeedbackTone(getSliderHost(this), kind); }

  private resolveLinkedTarget(): HTMLElement | null { return resolveLinkedTarget(getSliderHost(this)); }

  private applyLinkedElement(): void { syncAttachLinkedElement(getSliderHost(this)); }

  private closeLinkedElement(): void { closeLinkedElement(getSliderHost(this)); }

  private syncToLinked(): void { syncToLinked(getSliderHost(this)); }

  private readonly handleLinkedInput = (event: Event): void => handleLinkedInput(getSliderHost(this), event);

  private readonly handleLinkedChange = (event: Event): void => handleLinkedChange(getSliderHost(this), event);

  private handleLinkedEvent(event: Event, commit: boolean): void { handleLinkedEvent(getSliderHost(this), event, commit); }

  private applyPointerMagnet(raw: number): number { return applyPointerMagnet(getSliderHost(this), raw); }

  private getRawFromPointer(clientX: number, clientY: number, offsetPx = 0,): number | null { return computeRawFromPointer(getSliderHost(this), clientX, clientY, offsetPx); }

  private handleTriggerJumpAnimation(): void { handleTriggerJumpAnimation(getSliderHost(this)); }

  private closeJumpAnimation(): void { handleClearJumpAnimation(getSliderHost(this)); }

  private handleTrackPointerDown(event: PointerEvent): void { handleTrackPointerDown(getSliderHost(this), event); }

  private handleBeginPointerDrag(pointerId: number, clientX: number, clientY: number, track: HTMLElement, offsetPx: number, cause: WarSliderInteractionCause, jumpToPointer: boolean,): void { handleBeginPointerDrag(getSliderHost(this), pointerId, clientX, clientY, track, offsetPx, cause, jumpToPointer); }

  private handleTrackPointerMove(event: PointerEvent): void { handleTrackPointerMove(getSliderHost(this), event); }

  private handleTrackPointerUp(event: PointerEvent): void { handleTrackPointerUp(getSliderHost(this), event); }

  private handleTrackLostPointerCapture(event: PointerEvent): void { handleTrackLostPointerCapture(getSliderHost(this), event); }

  private handleFinishPointerDrag(track: HTMLElement, pointerId: number): void { handleFinishPointerDrag(getSliderHost(this), track, pointerId); }

  private closeDrag(): void { handleCancelDrag(getSliderHost(this)); }

  private isEventInsideBase(event: Event): boolean { return isEventInsideBase(getSliderHost(this), event); }

  private readonly handleHostWheel = (event: WheelEvent): void => handleHostWheel(getSliderHost(this), event);

  private syncKeyboardStepMode(event: KeyboardEvent): void { syncKeyboardStepMode(getSliderHost(this), event); }

  private handleThumbKeyDown(event: KeyboardEvent): void { handleThumbKeyDown(getSliderHost(this), event); }

  private emitPendingKeyRelease(): void { handleFlushPendingKeyRelease(getSliderHost(this)); }

  private handleThumbKeyUp(event: KeyboardEvent): void { handleThumbKeyUp(getSliderHost(this), event); }

  private handleFinishKeyRepeat(): void { handleFinishKeyRepeat(getSliderHost(this)); }

  private handleStepByButton(dir: -1 | 1): boolean { return applyStepByButton(getSliderHost(this), dir); }

  private handleStepButtonPointerDown(dir: -1 | 1, event: PointerEvent): void { handleStepButtonPointerDown(getSliderHost(this), dir, event); }

  private handleStepButtonPointerUp(): void { handleStepButtonPointerUp(getSliderHost(this)); }

  private handleStepButtonClick(dir: -1 | 1): void { handleStepButtonClick(getSliderHost(this), dir); }

  private closeRepeatTimers(): void { handleClearRepeatTimers(getSliderHost(this)); }

  private handleFinishButtonRepeat(): void { handleFinishButtonRepeat(getSliderHost(this)); }

  private handleStartHold(source: 'pointer' | 'keyboard', pointerId?: number, captureEl?: HTMLElement,): void { handleStartHold(getSliderHost(this), source, pointerId, captureEl); }

  private handleCompleteHold(maxRaw: number, elapsed: number): void { handleCompleteHold(getSliderHost(this), maxRaw, elapsed); }

  private closeHold(announce: boolean): void { handleCancelHold(getSliderHost(this), announce); }

  private closeHoldTimer(): void { handleClearHoldTimer(getSliderHost(this)); }

  private closeAllInteractions(): void { handleCancelAllInteractions(getSliderHost(this)); }

  /** Dispatches `war-slider-retry` and recovers from a submission or boundary error. */
  retry(): void { handleRetry(getSliderHost(this)); }

  /** Opens the floating popover panel (when `floating` is enabled). */
  openPopover(): void { openPopover(getSliderHost(this)); }

  /** Closes the floating popover panel and optionally restores focus to the trigger button. */
  closePopover(restoreFocus = true): void { closePopover(getSliderHost(this), restoreFocus); }

  private togglePopoverPanel(): void { togglePopoverPanel(getSliderHost(this)); }

  private handlePopoverApply(): void { handlePopoverApply(getSliderHost(this)); }

  private handlePopoverKeyDown(event: KeyboardEvent): void { handlePopoverKeyDown(getSliderHost(this), event); }

  private readonly handleDocumentPointerDown = (event: PointerEvent): void => handleDocumentPointerDown(getSliderHost(this), event);

  private applyPopoverOutside(): void { syncBindPopoverOutside(getSliderHost(this)); }

  private closePopoverOutside(): void { closePopoverOutside(getSliderHost(this)); }

  private handleThumbFocus(): void { handleThumbFocus(getSliderHost(this)); }

  private handleThumbBlur(): void { handleThumbBlur(getSliderHost(this)); }

  private resolveMediaTarget(): HTMLMediaElement | null { return resolveMediaTarget(getSliderHost(this)); }

  private applyMediaElement(): void { syncAttachMediaElement(getSliderHost(this)); }

  private closeMediaElement(): void { closeMediaElement(getSliderHost(this)); }

  private readonly handleMediaVolumeChange = (): void => handleMediaVolumeChange(getSliderHost(this));

  private readonly handleMediaTimeUpdate = (): void => handleMediaTimeUpdate(getSliderHost(this));

  private readonly handleMediaProgress = (): void => handleMediaProgress(getSliderHost(this));

  private readonly handleMediaDurationChange = (): void => handleMediaDurationChange(getSliderHost(this));

  private syncFromMediaVolume(): void { syncFromMediaVolume(getSliderHost(this)); }

  private syncToMediaVolume(): void { syncToMediaVolume(getSliderHost(this)); }

  private syncMutedToMedia(): void { syncMutedToMedia(getSliderHost(this)); }

  private syncFromMediaPlayback(): void { syncFromMediaPlayback(getSliderHost(this)); }

  private applyMediaSeek(targetSeconds: number): void { handleCommitMediaSeek(getSliderHost(this), targetSeconds); }

  /** Programmatically seeks to `timeSeconds` when in seek mode. */
  seekTo(timeSeconds: number): boolean { return applySeekTo(getSliderHost(this), timeSeconds); }

  /** Toggles audio mute state and synchronizes any attached `media` element. */
  toggleMute(): boolean { return toggleMute(getSliderHost(this)); }

  /** Sets audio mute state explicitly and dispatches `war-slider-mute-change`. */
  setMuted(nextMuted: boolean, announce = true): boolean { return setMuted(getSliderHost(this), nextMuted, announce); }

  private getMediaIconName(pct: number): 'volume-mute' | 'volume-low' | 'volume-high' { return getMediaIconName(getSliderHost(this), pct); }

  private syncPreviewEffectTarget(): void { syncPreviewEffectTarget(getSliderHost(this)); }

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

  private applyStreamRaw(raw: number): boolean { return applyStreamRaw(getSliderHost(this), raw); }

  private handleTriggerDeviceConfirmation(detail: WarSliderEventDetail): void { handleTriggerDeviceConfirmation(getSliderHost(this), detail); }

  /** Confirms a pending smart-device update and clears the local pending marker. */
  confirmPending(confirmedValue?: number | string | Date): boolean { return handleConfirmPending(getSliderHost(this), confirmedValue); }

  /** Rejects a pending smart-device update, reverting to the last confirmed value. */
  rejectPending(errorMessage?: string): boolean { return handleRejectPending(getSliderHost(this), errorMessage); }

  private resolveScheduleRule(ruleOrIndex?: WarSliderScheduleRule | number,): WarSliderScheduleRule | null { return resolveScheduleRule(getSliderHost(this), ruleOrIndex); }

  private handleScheduleAutoStart(): void { handleAutoStartSchedule(getSliderHost(this)); }

  /** Activates a time-limited schedule rule and starts the automatic return timer. */
  startSchedule(ruleOrIndex?: WarSliderScheduleRule | number): boolean { return handleStartSchedule(getSliderHost(this), ruleOrIndex); }

  private handleCompleteSchedule(): void { handleCompleteSchedule(getSliderHost(this)); }

  /** Cancels the active schedule timer and optionally reverts to the saved return value. */
  cancelSchedule(revert = true): boolean { return handleCancelSchedule(getSliderHost(this), revert); }

  /** Restarts the active or configured schedule from full duration. */
  restartSchedule(): boolean { return handleRestartSchedule(getSliderHost(this)); }

  /** Returns the current schedule timer state. */
  getScheduleState(): WarSliderScheduleState { return getScheduleState(getSliderHost(this)); }

  private closeScheduleTimers(): void { handleClearScheduleTimers(getSliderHost(this)); }

  /** Returns the rating as a number once touched/selected, or `null` when `neutralStart` is untouched. */
  getRatingValue(): number | null { return getRatingValue(getSliderHost(this)); }

  /** Clears a selected rating back to the untouched neutral starting state. */
  clearRating(): void { handleClearRating(getSliderHost(this)); }

  private setRatingStop(val: number): void { handleSelectRatingStop(getSliderHost(this), val); }

  private get effectiveReducedMotion(): boolean { return getEffectiveReducedMotion(getSliderHost(this)); }

  private get effectiveForcedColors(): boolean { return getEffectiveForcedColors(getSliderHost(this)); }

  private get isTooltipVisible(): boolean { return isTooltipVisibleState(getSliderHost(this)); }

  private closeTooltip(announce = false): void { closeTooltip(getSliderHost(this), announce); }

  private toggleTooltipByKey(): void { toggleTooltipByKey(getSliderHost(this)); }

  private syncReducedMotionPreference(): void { syncReducedMotionPreference(getSliderHost(this)); }

  private syncForcedColorsPreference(): void { syncForcedColorsPreference(getSliderHost(this)); }

  private closeMediaQueryListeners(): void { closeMediaQueryListeners(getSliderHost(this)); }

  /** Toggles pause/resume when `speed` mode is active. */
  togglePause(): boolean { return togglePause(getSliderHost(this)); }

  /** Resets playback speed back to the configured default speed (typically `1x`). */
  resetSpeed(): boolean { return applyResetSpeed(getSliderHost(this)); }

  private emitSpeedChange(): void { emitSpeedChange(getSliderHost(this)); }

  /** Returns server-safe static HTML markup for SSR pre-rendering. */
  getSsrMarkup(): string { return getSsrMarkup(getSliderHost(this)); }

  /** Public alias for `hydrateFromSsr(emitEvent)` to finalize client hydration. */
  hydrate(emitEvent = true): boolean { return applyHydrate(getSliderHost(this), emitEvent); }

  /** Hydrates SSR-rendered attributes/fallbacks smoothly without value jump. */
  hydrateFromSsr(emitEvent = true): boolean { return applyHydrateFromSsr(getSliderHost(this), emitEvent); }

  private applyModelWithAdapter(model: unknown, syncModelProp: boolean,): number | string | Date | null { return applyModelWithAdapter(getSliderHost(this), model, syncModelProp); }

  /** Converts an external domain/API model into the slider value via `adapter` and applies it. */
  fromModel<TModel = unknown>(model: TModel): number | string | Date | null { return parseFromModel<TModel>(getSliderHost(this), model); }

  /** Converts the current slider value back into the external domain/API shape via `adapter`. */
  toModel<TModel = unknown>(previousModel?: TModel): TModel { return formatToModel<TModel>(getSliderHost(this), previousModel); }

  /** Returns the current slider value converted through `adapter` (or raw external value if no adapter). */
  getModel<TModel = unknown>(): TModel { return getModel<TModel>(getSliderHost(this)); }

  private resolvePortalContainer(): HTMLElement | null { return resolvePortalContainer(getSliderHost(this)); }

  private static collectPortalCssText(): string {
    const out: string[] = [];
    const walk = (styles: unknown): void => {
      if (!styles) return;
      if (Array.isArray(styles)) {
        for (const item of styles) walk(item);
      } else if (typeof styles === 'object' && 'cssText' in styles) {
        out.push(String((styles as { cssText: string }).cssText));
      }
    };
    walk(WarSlider.styles);
    return out.join('\n');
  }

  private syncPortal(): void { syncPortal(getSliderHost(this)); }

  private closePortal(): void { closePortal(getSliderHost(this)); }

  private emitHydrateEvent(matched: boolean): void { emitHydrateEvent(getSliderHost(this), matched); }

  /** Returns a plain JSON-serializable snapshot of the slider's full model, bounds, and interaction state. */
  getState(): WarSliderDebugState { return getState(getSliderHost(this)); }

  private get effectiveAnimate(): boolean { return getEffectiveAnimate(getSliderHost(this)); }

  private get effectiveTestHooks(): boolean { return getEffectiveTestHooks(getSliderHost(this)); }

  private get effectiveSamplingMethod(): WarSliderSamplingMethod { return getEffectiveSamplingMethod(getSliderHost(this)); }

  private getTestId(partName: string): string | typeof nothing { return getTestId(getSliderHost(this), partName); }

  override dispatchEvent(event: Event): boolean {
    if (
      this.effectiveTestHooks &&
      typeof event.type === 'string' &&
      event.type.startsWith('war-slider-')
    ) {
      const detail: unknown =
        event instanceof CustomEvent ? event.detail : undefined;
      this.eventLogSeq += 1;
      this.eventLogEntries.push({
        seq: this.eventLogSeq,
        name: event.type,
        detail,
        timestamp: this.getNow(),
      });
      if (this.eventLogEntries.length > 100) {
        this.eventLogEntries.shift();
      }
    }
    return super.dispatchEvent(event);
  }

  /** Returns the capped local log of emitted `war-slider-*` events (empty when test hooks are disabled). */
  get eventLog(): readonly WarSliderEventLogEntry[] { return getEventLog(getSliderHost(this)); }

  /** Clears the in-memory `eventLog` buffer. */
  clearEventLog(): void { handleClearEventLog(getSliderHost(this)); }

  private updateDiagnosticWarning(warning: string): void { updateDiagnosticWarning(getSliderHost(this), warning); }

  private setBoundaryError(source: 'renderer' | 'adapter' | 'formatter' | 'handler', err: unknown,): void { handleCaptureBoundaryError(getSliderHost(this), source, err); }

  private closeBoundaryError(): void { handleClearBoundaryError(getSliderHost(this)); }

  /** Applies incremental data updates, reusing existing DOM elements and queuing when paused or hidden. */
  applyIncrementalUpdate(patch: WarSliderIncrementalPatch | number | string | Date,): boolean { return applyIncrementalUpdate(getSliderHost(this), patch); }

  /** Pauses or resumes incremental updates without tearing down element state. */
  pause(paused = true): boolean { return setPausedState(getSliderHost(this), paused); }

  /** Resumes paused incremental and stream updates and flushes pending data. */
  resume(): boolean { return handleResume(getSliderHost(this)); }

  /** Lazily loads an optional feature module on demand with placeholder status and fallback handling. */
  async loadFeature(feature: WarSliderLazyFeature,): Promise<WarSliderLazyFeatureStatus> { return loadFeature(getSliderHost(this), feature); }

  /** Returns documented frame-budget and render performance metrics for this instance. */
  getPerfMetrics(): WarSliderPerfMetrics { return getPerfMetrics(getSliderHost(this)); }

  /** Returns a summary of large-dataset sampling/windowing and accuracy rules. */
  getDataSummary(): WarSliderDataSummary { return getDataSummary(getSliderHost(this)); }

  /** Deterministically replays a seeded adjustment sequence for regression diagnosis. */
  replaySeed(seed: number | string = this.lastDiagnosticsSeed): WarSliderSeedReplayResult { return computeReplaySeed(getSliderHost(this), seed); }

  /** Returns a local-only diagnostics report (never transmits data externally; off by default in production). */
  diagnostics(options?: { seed?: number | string }): WarSliderDiagnosticsReport { return getDiagnosticsReport(getSliderHost(this), options); }

  private get effectiveAnnounceLevel(): WarSliderAnnounceLevel { return getEffectiveAnnounceLevel(getSliderHost(this)); }

  private closeAnnouncementTimers(): void { handleClearAnnouncementTimers(getSliderHost(this)); }

  private emitValueChangeAnnouncement(): void { emitValueChangeAnnouncement(getSliderHost(this)); }

  private handleAnnouncementEnqueue(category: WarSliderAnnouncementCategory, text: string,): void { handleEnqueueAnnouncement(getSliderHost(this), category, text); }

  private emitAnnouncementBurst(): void { emitAnnouncementBurst(getSliderHost(this)); }

  /** Announces a custom message or the current slider state through the single polite live region. */
  announce(message?: string): string { return emitAnnouncement(getSliderHost(this), message); }

  private resolveExternalAriaText(ids: string | null | undefined): string { return resolveExternalAriaText(getSliderHost(this), ids); }

  /** Returns the computed accessible name for the slider thumb. */
  getAccessibleName(): string { return getAccessibleName(getSliderHost(this)); }

  /** Returns the readable text alternative summarizing value, bounds, marks, and tooltip. */
  describe(): string { return formatDescription(getSliderHost(this)); }

  /** Returns the full linked accessible description string attached via `aria-describedby`. */
  getAccessibleDescription(): string { return getAccessibleDescription(getSliderHost(this)); }

  /** Returns documented keyboard shortcut entries for help panels and `aria-keyshortcuts`. */
  getKeymapEntries(): WarSliderKeymapEntry[] { return getKeymapEntries(getSliderHost(this)); }

  /** Returns a readable plain-text summary of all keyboard shortcuts. */
  getKeymapHelpText(): string { return getKeymapHelpText(getSliderHost(this)); }

  /** Returns an identifier for the currently focused sub-element inside the slider, or `null`. */
  getFocusedTarget(): string | null { return getFocusedTarget(getSliderHost(this)); }

  /** Exposes item-level semantic metadata (name, value, position, size, state) in logical order. */
  getItemSemantics(): WarSliderItemSemantics[] { return getItemSemantics(getSliderHost(this)); }

  private createChangeSummaryData(): { summary: string; delta: number; from: number | string | Date; to: number | string | Date; updates: number; } { return computeChangeSummaryData(getSliderHost(this)); }

  /** Concise summary of value changes since the initial or last acknowledged state. */
  get changeSummary(): string { return getChangeSummary(getSliderHost(this)); }

  /** Summarises what changed since the last baseline in words and optionally speaks it via the polite live region. */
  describeChanges(announce = true, resetBaseline = false): string { return formatChangeSummary(getSliderHost(this), announce, resetBaseline); }

  private renderThumbInner(formatted: string) { return renderThumbInner(getSliderHost(this), formatted); }

  private renderEndIcon(icon: string, label: string, partName: 'start-icon' | 'end-icon',) { return renderEndIcon(getSliderHost(this), icon, label, partName); }

  override render() { return renderSlider(getSliderHost(this)); }


  /** Scoped custom-element registration helper supporting custom tag names, prefixes, and registries. */
  static registerAs = registerWarSliderAs;
}

const REGISTERED_SLIDER_TAGS = new WeakMap<
  CustomElementRegistry,
  Map<string, CustomElementConstructor>
>();

/** Element type of `<war-slider>`. */
export type WarSliderElement = WarSlider;

defineWarElement('slider', WarSlider);

/**
 * Registers `WarSlider` under a scoped tag name or prefix (idempotent across duplicate calls
 * and isolated across custom element registries / micro-frontends).
 */
export function registerWarSliderAs(
  tagNameOrPrefix = 'war-slider',
  options: { registry?: CustomElementRegistry; asPrefix?: boolean } = {},
): string {
  const clean = tagNameOrPrefix.trim() || 'war-slider';
  const tagName = options.asPrefix
    ? `${clean.replace(/-+$/, '')}-slider`
    : clean.includes('-')
      ? clean
      : `${clean}-slider`;
  const registry = options.registry ?? globalThis.customElements;
  if (!registry) return tagName;
  if (registry.get(tagName)) return tagName;
  let map = REGISTERED_SLIDER_TAGS.get(registry);
  if (!map) {
    map = new Map();
    REGISTERED_SLIDER_TAGS.set(registry, map);
  }
  const existingCtor = map.get(tagName);
  if (existingCtor) return tagName;
  const ScopedWarSlider = class extends WarSlider {};
  map.set(tagName, ScopedWarSlider);
  registry.define(tagName, ScopedWarSlider);
  return tagName;
}

/** Registers `<war-slider>` under a custom tag name (idempotent). */
export function registerWarSlider(tagName = 'war-slider'): string {
  return registerWarSliderAs(tagName);
}
