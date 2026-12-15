import { css, html, nothing, render, type PropertyValues, type TemplateResult } from 'lit';
import {
  detectDirection,
  resolveDirection,
  resolveLocale,
} from '@warlockcode/warui-core/i18n/locale';
import { formatMessage, Messages } from '@warlockcode/warui-core';
import { devWarn, isDevMode, WarUITestMode } from '../../base/dev-warn.js';
import { closestAttribute, watchLocale } from '../../base/locale-watch.js';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import { WarUIConfig } from '../../base/war-ui-config.js';
import { LiveRegionController } from '../../controllers/live-region.js';
import {
  abbreviateSliderLabel,
  compareSliderLabels,
  convertSliderUnit,
  formatSliderMessage,
  getSliderWeekStart,
  pseudoLocalizeText,
  resolveUnitSystem,
  SLIDER_LOCALE_LOADERS,
  truncateBidiMiddle,
  validateSliderMessage,
  type WarSliderBidiMode,
  type WarSliderDateFormat,
  type WarSliderLocaleInfo,
  type WarSliderMessage,
  type WarSliderNumberFormat,
  type WarSliderUnitConversion,
  type WarSliderWritingMode,
} from './slider-i18n.js';
import {
  applyMagnetSnap,
  applyValueTemplate,
  bufferedConverter,
  buildSliderKeymapEntries,
  buildSliderTextAlternative,
  compareImagesConverter,
  computeTicks,
  confirmConverter,
  DEFAULT_RATING_EMOJI,
  DEFAULT_SPEED_PRESETS,
  defaultTrueConverter,
  describeArcPath,
  evaluateWarnCondition,
  extractSliderSsrState,
  findActiveChapter,
  findActiveZone,
  formatMediaTime,
  formatRemainingDuration,
  formatSliderValue,
  formatSpeedValue,
  groupAnnouncementMessages,
  isPreviewEffectMode,
  matchesWheelModifier,
  normalizeBufferedRanges,
  normalizeChapters,
  normalizeHistogram,
  normalizeMarkers,
  normalizeMarks,
  normalizeStops,
  normalizeWheelDelta,
  normalizeZones,
  parseLocaleNumber,
  parseTrackImage,
  parseTypedValue,
  pointerToArcRatio,
  polarToCartesian,
  previewConverter,
  ratingConverter,
  ratioToValue,
  rebalanceLinkedValues,
  renderSliderSsrMarkup,
  resolveArcAngles,
  resolveBounds,
  resolveCoarseStep,
  resolveFineStep,
  resolveKeyAction,
  resolvePrecision,
  resolvePreviewEffectCss,
  resolveStep,
  resolveZoomConfig,
  scaledValueToPercent,
  sliderRatioToVolume,
  snapAndClamp,
  speedConverter,
  ticksConverter,
  valueToRatio,
  volumeToSliderRatio,
  warnConverter,
  zoomConverter,
  type LinkedPeerSpec,
  type NormalizedSliderMark,
  type NormalizedSliderMarker,
  type NormalizedSliderStop,
  type NormalizedSliderZone,
  type WarSliderAnnounceLevel,
  type WarSliderAnnouncementCategory,
  type WarSliderAnnouncementEntry,
  type WarSliderBufferedRange,
  type WarSliderChapter,
  type WarSliderCompareConfig,
  type WarSliderDebugState,
  type WarSliderItemSemantics,
  type WarSliderKeymapEntry,
  type WarSliderPreset,
  type WarSliderPreviewEffect,
  type WarSliderRatingStop,
  type WarSliderScheduleRule,
  type WarSliderScheduleState,
  type WarSliderSpeedPreset,
  type WarSliderStats,
  type WarSliderTick,
  type WarSliderValidationResult,
  type WarSliderVolumeCurve,
} from './slider-model.js';
import {
  buildSliderThemeStyles,
  createSliderTheme,
  exportSliderTokens,
  inheritedSliderDensity,
  isValidSliderTokenName,
  isValidSliderTokenValue,
  pickReadableOnColor,
  resolveSliderTheme,
  SLIDER_DENSITIES,
  SLIDER_STATES,
  SLIDER_THEMES,
  sliderColorScale,
  sliderFontScale,
  sliderTokens,
  type WarSliderBrandInput,
  type WarSliderColorPalette,
  type WarSliderContrastCheck,
  type WarSliderExportOptions,
  type WarSliderResolvedTheme,
  type WarSliderState,
} from './slider-theme.js';
import {
  DEFAULT_SLIDER_RENDER_BUDGET_MS,
  SLIDER_REFERENCE_STATES,
  loadSliderFeatureModule,
  observeSharedIntersection,
  observeSharedResize,
  getSliderSharedObserverStats,
  replaySliderSeed,
  sampleSliderItems,
  sampleSliderSeries,
  sanitizeSliderSeries,
  type WarSliderBoundaryError,
  type WarSliderDataSummary,
  type WarSliderDiagnosticsReport,
  type WarSliderEventLogEntry,
  type WarSliderIncrementalPatch,
  type WarSliderLazyFeature,
  type WarSliderLazyFeatureStatus,
  type WarSliderPerfMetrics,
  type WarSliderResizeMode,
  type WarSliderResourceCounts,
  type WarSliderSamplingMethod,
  type WarSliderSeedReplayResult,
  type WarSliderSharedObserverStats,
} from './slider-reliability.js';
import { en as sliderEnglish } from '@warlockcode/warui-core/i18n/messages/slider';
import { registerMessages } from '../../base/messages.js';

registerMessages('slider', 'en', sliderEnglish);

export type WarSliderChangeSource = 'user' | 'programmatic' | 'reset' | 'sync';

export type WarSliderInteractionCause =
  | 'pointer'
  | 'track'
  | 'keyboard'
  | 'wheel'
  | 'button'
  | 'hold'
  | 'preset'
  | 'sync'
  | 'programmatic'
  | 'reset';

/** Detail of `war-slider-input-start`, `war-slider-input`, `war-slider-input-end`, and `war-slider-change` events. */
export interface WarSliderEventDetail {
  value: number | string | Date;
  rawValue: number;
  previousValue: number | string | Date;
  programmatic: boolean;
  source: WarSliderChangeSource;
  cause?: WarSliderInteractionCause;
}

/** Detail of `war-slider-hold-complete` and `war-slider-hold-cancel` events. */
export interface WarSliderHoldDetail {
  value: number | string | Date;
  rawValue: number;
  previousValue: number | string | Date;
  duration: number;
}

/** Current visual/pointer/keyboard interaction states exposed by `WarSlider.states`. */
export interface WarSliderInteractionStates {
  hover: boolean;
  pressed: boolean;
  focused: boolean;
  dragging: boolean;
}

/** Detail of the `war-slider-clamp` event when an out-of-range value is attempted. */
export interface WarSliderClampDetail {
  attemptedValue: number;
  clampedValue: number;
  min: number;
  max: number;
  bound: 'min' | 'max';
}

/** Detail of the `war-slider-sync-error` event when a linked input cannot be parsed. */
export interface WarSliderSyncErrorDetail {
  rawInput: string;
  message: string;
}

/** Detail of the `war-slider-zone-change` event when the thumb enters or leaves a zone. */
export interface WarSliderZoneChangeDetail {
  zone: NormalizedSliderZone | null;
  previousZone: NormalizedSliderZone | null;
  value: number | string | Date;
  rawValue: number;
}

/** Detail of the `war-slider-retry` event when the user retries a failed async save. */
export interface WarSliderRetryDetail {
  value: number | string | Date;
  rawValue: number;
}

/** Detail of `war-slider-popover-open`, `war-slider-popover-close`, and `war-slider-popover-apply` events. */
export interface WarSliderPopoverDetail {
  open: boolean;
  value: number | string | Date;
  rawValue: number;
}

/** Detail of `war-slider-focus` and `war-slider-blur` events. */
export interface WarSliderFocusDetail {
  value: number | string | Date;
  rawValue: number;
}

/** Detail of the `war-slider-invalid` event when validation fails. */
export interface WarSliderInvalidDetail {
  value: number | string | Date;
  rawValue: number;
  errors: readonly string[];
  message: string;
}

/** Detail of the `war-slider-preset-select` event when a quick preset is activated. */
export interface WarSliderPresetDetail {
  preset: WarSliderPreset;
  index: number;
  value: number | string | Date;
  rawValue: number;
}

/** Detail of the `war-slider-warning-confirm` event when the user confirms a soft-limit warning. */
export interface WarSliderWarningConfirmDetail {
  value: number | string | Date;
  rawValue: number;
  message: string;
}

/** Detail of the `war-slider-link-update` event when linked sliders rebalance to maintain a total. */
export interface WarSliderLinkUpdateDetail {
  link: string;
  total: number;
  values: readonly number[];
  constrained: boolean;
}

/** Detail of `war-slider-submit`, `war-slider-submit-success`, `war-slider-submit-error`, and `war-slider-submit-cancel` events. */
export interface WarSliderSubmitDetail {
  value: number | string | Date;
  rawValue: number;
  status: 'pending' | 'success' | 'error' | 'canceled';
  message?: string;
  error?: unknown;
}

/** Detail of the `war-slider-restore` event when a persisted value is restored from storage. */
export interface WarSliderRestoreDetail {
  key: string;
  value: number | string | Date;
  rawValue: number;
  savedAt: number;
}

/** Analytics-free local interaction hook payload emitted by `war-slider-interaction`. */
export interface WarSliderInteractionDetail {
  type:
    | 'drag'
    | 'keyboard'
    | 'wheel'
    | 'button'
    | 'track'
    | 'preset'
    | 'hold'
    | 'reset'
    | 'submit';
  value: number | string | Date;
  rawValue: number;
  previousValue: number | string | Date;
  delta: number;
  timestamp: number;
}

/** Sync or async custom validation function for `WarSlider.validators`. */
export type WarSliderValidator = (
  value: number | string | Date,
  rawValue: number,
  element: WarSlider,
) =>
  | boolean
  | string
  | WarSliderValidationResult
  | null
  | undefined
  | Promise<
      boolean | string | WarSliderValidationResult | null | undefined
    >;

/** Sync or async submit handler for `WarSlider.onSubmit`. */
export type WarSliderSubmitHandler = (
  value: number | string | Date,
  rawValue: number,
  element: WarSlider,
) => unknown;

/** Detail of `war-slider-mute-change` when audio mute state changes. */
export interface WarSliderMuteDetail {
  muted: boolean;
  volume: number;
  value: number | string | Date;
  rawValue: number;
}

/** Detail of `war-slider-seek` when a seek position is committed. */
export interface WarSliderSeekDetail {
  time: number;
  value: number | string | Date;
  rawValue: number;
  buffered: readonly WarSliderBufferedRange[];
  chapter: WarSliderChapter | null;
}

/** Detail of `war-slider-zoom-fit` and `war-slider-zoom-reset`. */
export interface WarSliderZoomDetail {
  action: 'fit' | 'reset';
  value: number | string | Date;
  rawValue: number;
}

/** Detail of `war-slider-stream-update` when a batched stream update applies. */
export interface WarSliderStreamDetail {
  value: number | string | Date;
  rawValue: number;
  batchedCount: number;
  droppedWhileDragging: number;
}

/** Detail of `war-slider-device-confirm` when a pending device update is confirmed. */
export interface WarSliderDeviceConfirmDetail {
  value: number | string | Date;
  rawValue: number;
  confirmedValue: number;
}

/** Detail of `war-slider-device-error` when a device update fails and reverts. */
export interface WarSliderDeviceErrorDetail {
  value: number | string | Date;
  rawValue: number;
  revertedTo: number;
  error: string;
}

/** Detail of `war-slider-schedule-start`, `war-slider-schedule-end`, and `war-slider-schedule-cancel`. */
export interface WarSliderScheduleDetail {
  active: boolean;
  value: number | string | Date;
  rawValue: number;
  returnTo: number | string | Date | null;
  remainingMs: number;
  label: string;
}

/** Detail of `war-slider-speed-change` when playback speed or pause state changes. */
export interface WarSliderSpeedDetail {
  speed: number;
  paused: boolean;
  label: string;
  reducedMotion: boolean;
}

/** Detail of `war-slider-hydrate` when an SSR slider hydrates on the client. */
export interface WarSliderHydrateDetail {
  value: number | string | Date;
  rawValue: number;
  min: number;
  max: number;
  matched: boolean;
}

/** Detail of `war-slider-announce` when a grouped polite announcement is emitted. */
export interface WarSliderAnnounceDetail {
  message: string;
  level: WarSliderAnnounceLevel;
  grouped: boolean;
  count: number;
}

/** Detail of `war-slider-change-summary` when a change summary is requested. */
export interface WarSliderChangeSummaryDetail {
  summary: string;
  delta: number;
  from: number | string | Date;
  to: number | string | Date;
  updates: number;
}

/** Detail of `war-slider-keymap-action` when a mapped key triggers a slider action. */
export interface WarSliderKeymapActionDetail {
  key: string;
  action: string;
}

/** Detail of `war-slider-locale-change` when resolved locale or direction changes at runtime. */
export interface WarSliderLocaleChangeDetail {
  locale: string;
  previousLocale: string;
  direction: 'ltr' | 'rtl';
  previousDirection: 'ltr' | 'rtl';
}

/** Detail of `war-slider-error` when an error boundary catches a renderer, adapter, formatter, or handler failure. */
export interface WarSliderErrorDetail {
  source: 'renderer' | 'adapter' | 'formatter' | 'handler';
  message: string;
  error: unknown;
  value: number | string | Date;
  rawValue: number;
  attempts: number;
  recoverable: boolean;
}

/** Detail of `war-slider-feature-load` and `war-slider-feature-error` when lazy feature modules load or fall back. */
export interface WarSliderFeatureDetail {
  feature: WarSliderLazyFeature;
  status: WarSliderLazyFeatureStatus;
  cached: boolean;
  error?: unknown;
}

/** Detail of `war-slider-pause-change` when incremental updates are paused or resumed. */
export interface WarSliderPauseDetail {
  paused: boolean;
  pendingCount: number;
}

/** Strongly typed event map for `<war-slider>` custom events. */
export interface WarSliderEventMap {
  'war-slider-input-start': CustomEvent<WarSliderEventDetail>;
  'war-slider-input': CustomEvent<WarSliderEventDetail>;
  'war-slider-input-end': CustomEvent<WarSliderEventDetail>;
  'war-slider-change': CustomEvent<WarSliderEventDetail>;
  'war-slider-clamp': CustomEvent<WarSliderClampDetail>;
  'war-slider-sync-error': CustomEvent<WarSliderSyncErrorDetail>;
  'war-slider-hold-complete': CustomEvent<WarSliderHoldDetail>;
  'war-slider-hold-cancel': CustomEvent<WarSliderHoldDetail>;
  'war-slider-zone-change': CustomEvent<WarSliderZoneChangeDetail>;
  'war-slider-retry': CustomEvent<WarSliderRetryDetail>;
  'war-slider-popover-open': CustomEvent<WarSliderPopoverDetail>;
  'war-slider-popover-close': CustomEvent<WarSliderPopoverDetail>;
  'war-slider-popover-apply': CustomEvent<WarSliderPopoverDetail>;
  'war-slider-focus': CustomEvent<WarSliderFocusDetail>;
  'war-slider-blur': CustomEvent<WarSliderFocusDetail>;
  'war-slider-invalid': CustomEvent<WarSliderInvalidDetail>;
  'war-slider-preset-select': CustomEvent<WarSliderPresetDetail>;
  'war-slider-warning-confirm': CustomEvent<WarSliderWarningConfirmDetail>;
  'war-slider-link-update': CustomEvent<WarSliderLinkUpdateDetail>;
  'war-slider-submit': CustomEvent<WarSliderSubmitDetail>;
  'war-slider-submit-success': CustomEvent<WarSliderSubmitDetail>;
  'war-slider-submit-error': CustomEvent<WarSliderSubmitDetail>;
  'war-slider-submit-cancel': CustomEvent<WarSliderSubmitDetail>;
  'war-slider-restore': CustomEvent<WarSliderRestoreDetail>;
  'war-slider-interaction': CustomEvent<WarSliderInteractionDetail>;
  'war-slider-mute-change': CustomEvent<WarSliderMuteDetail>;
  'war-slider-seek': CustomEvent<WarSliderSeekDetail>;
  'war-slider-zoom-fit': CustomEvent<WarSliderZoomDetail>;
  'war-slider-zoom-reset': CustomEvent<WarSliderZoomDetail>;
  'war-slider-stream-update': CustomEvent<WarSliderStreamDetail>;
  'war-slider-device-confirm': CustomEvent<WarSliderDeviceConfirmDetail>;
  'war-slider-device-error': CustomEvent<WarSliderDeviceErrorDetail>;
  'war-slider-schedule-start': CustomEvent<WarSliderScheduleDetail>;
  'war-slider-schedule-end': CustomEvent<WarSliderScheduleDetail>;
  'war-slider-schedule-cancel': CustomEvent<WarSliderScheduleDetail>;
  'war-slider-speed-change': CustomEvent<WarSliderSpeedDetail>;
  'war-slider-hydrate': CustomEvent<WarSliderHydrateDetail>;
  'war-slider-announce': CustomEvent<WarSliderAnnounceDetail>;
  'war-slider-change-summary': CustomEvent<WarSliderChangeSummaryDetail>;
  'war-slider-keymap-action': CustomEvent<WarSliderKeymapActionDetail>;
  'war-slider-locale-change': CustomEvent<WarSliderLocaleChangeDetail>;
  'war-slider-error': CustomEvent<WarSliderErrorDetail>;
  'war-slider-feature-load': CustomEvent<WarSliderFeatureDetail>;
  'war-slider-feature-error': CustomEvent<WarSliderFeatureDetail>;
  'war-slider-pause-change': CustomEvent<WarSliderPauseDetail>;
}

declare global {
  // eslint-disable-next-line @typescript-eslint/no-empty-object-type
  interface HTMLElementEventMap extends WarSliderEventMap {}
}

/** Scoped registry of linked slider groups per root node (prevents cross-shadow/test leaks). */
const LINKED_SLIDER_GROUPS = new WeakMap<Node, Map<string, Set<WarSlider>>>();

const catalog = new Messages();

const BUILTIN_ICON_PATHS: Readonly<Record<string, string>> = {
  'volume-mute':
    'M3 9v6h4l5 4V5L7 9H3zm13.5 3 2.5-2.5 1.4 1.4L17.9 13.4l2.5 2.5-1.4 1.4-2.5-2.5-2.5 2.5-1.4-1.4 2.5-2.5-2.5-2.5 1.4-1.4 2.5 2.5z',
  'volume-low':
    'M3 9v6h4l5 4V5L7 9H3zm13.5 3a3.5 3.5 0 0 0-2-3.16v6.32A3.5 3.5 0 0 0 16.5 12z',
  'volume-high':
    'M3 9v6h4l5 4V5L7 9H3zm13.5 3a3.5 3.5 0 0 0-2-3.16v6.32A3.5 3.5 0 0 0 16.5 12zm2.5 0c0 2.77-1.5 5.19-3.75 6.48v-1.78A5.75 5.75 0 0 0 17.5 12a5.75 5.75 0 0 0-2.25-4.7V5.52C17.5 6.81 19 9.23 19 12z',
  'brightness-low':
    'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zm0-5v2m0 14v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M3 12h2m14 0h2M4.93 19.07l1.41-1.41m11.32-11.32 1.41-1.41',
  'brightness-high':
    'M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10zm0-5v3m0 14v3M4.22 4.22l2.12 2.12m11.32 11.32 2.12 2.12M2 12h3m14 0h3M4.22 19.78l2.12-2.12m11.32-11.32 2.12-2.12',
  cold: 'M12 2v20M4.93 6.93l14.14 10.14M19.07 6.93 4.93 17.07',
  hot: 'M12 2c2.5 3 5 6.2 5 10a5 5 0 0 1-10 0c0-2.2 1.1-4.3 2.5-6.2.2 1.7 1.2 2.8 2.5 3.2-.6-2.5-.4-4.7 0-7z',
  slow: 'M12 6v6l4 2m6-2a10 10 0 1 1-20 0 10 10 0 0 1 20 0z',
  fast: 'M13 2 3 14h7l-1 8 10-12h-7l1-8z',
  'zoom-out': 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zm5.2 12.2L21 21M8 11h6',
  'zoom-in': 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zm5.2 12.2L21 21M8 11h6M11 8v6',
};

const STROKE_ICONS = new Set([
  'brightness-low',
  'brightness-high',
  'cold',
  'slow',
  'zoom-out',
  'zoom-in',
]);

type ValueKind = 'number' | 'date-object' | 'date-iso' | 'time-string' | 'stop';

function formatTimeString(seconds: number): string {
  const total = Math.max(0, Math.round(seconds));
  const h = Math.floor(total / 3600) % 24;
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  const hh = String(h).padStart(2, '0');
  const mm = String(m).padStart(2, '0');
  return s > 0 ? `${hh}:${mm}:${String(s).padStart(2, '0')}` : `${hh}:${mm}`;
}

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
    dragging: { state: true },
    hovering: { state: true },
    pressed: { state: true },
    focused: { state: true },
    jumping: { state: true },
    holding: { state: true },
    activeStepMode: { state: true },
    trackWidth: { state: true },
    containerWidth: { state: true },
    stamp: { state: true },
    submitting: { state: true },
    debouncing: { state: true },
    validating: { state: true },
    validationShown: { state: true },
    warningConfirmed: { state: true },
    submitStatus: { state: true },
    submitMessage: { state: true },
    linkMessage: { state: true },
    internalPending: { state: true },
    pendingTargetRaw: { state: true },
    confirmedRaw: { state: true },
    deviceErrorText: { state: true },
    scheduleActive: { state: true },
    scheduleRemainingMs: { state: true },
    scheduleTotalMs: { state: true },
    scheduleLabel: { state: true },
    scheduleReturnExternal: { state: true },
    scrubHoverRaw: { state: true },
    speedPaused: { state: true },
    reducedMotion: { state: true },
    hydrated: { state: true },
    mediaBuffered: { state: true },
    tooltipDismissed: { state: true },
    tooltipPinnedByKey: { state: true },
    hoveringTooltip: { state: true },
    forcedColorsMedia: { state: true },
    slottedLabel: { state: true },
    slottedLabelText: { state: true },
    slottedHeader: { state: true },
    slottedHeaderText: { state: true },
    slottedTooltip: { state: true },
    slottedEmpty: { state: true },
    focusVisible: { state: true },
    visibleInViewport: { state: true },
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
    css`
      :host {
        display: block;
        inline-size: 100%;
        font-family: var(
          --war-slider-font-family,
          var(--war-font-family, system-ui, sans-serif)
        );
        color: var(
          --war-slider-label-color,
          var(--war-color-text, var(--war-color-on-surface, var(--_theme-text, currentColor)))
        );
        --_track-size: var(--war-slider-track-size, 6px);
        --_thumb-size: var(--war-slider-thumb-size, 20px);
        --_track-bg: var(
          --war-slider-track-color,
          var(--war-color-border, var(--_theme-border))
        );
        --_fill-bg: var(
          --war-slider-fill-color,
          var(--war-color-primary, var(--_theme-primary))
        );
        --_thumb-bg: var(
          --war-slider-thumb-color,
          var(--war-color-surface, var(--_theme-surface))
        );
        --_thumb-border: var(
          --war-slider-thumb-border,
          var(--war-color-primary, var(--_theme-primary))
        );
        --_focus-ring: var(
          --war-slider-focus-ring,
          var(--war-color-focus-ring, var(--war-color-focus, var(--war-color-primary, var(--_theme-focus-ring))))
        );
        --_hover-ring: var(
          --war-slider-hover-ring,
          color-mix(in srgb, var(--_focus-ring) 20%, transparent)
        );
        --_bubble-bg: var(
          --war-slider-bubble-bg,
          var(--war-color-surface-elevated, var(--war-color-surface, var(--_theme-surface)))
        );
        --_bubble-text: var(
          --war-slider-bubble-text,
          var(--war-color-text, var(--war-color-on-surface, var(--_theme-text, currentColor)))
        );
        --_bubble-border: var(
          --war-slider-bubble-border,
          var(--war-color-border, var(--_theme-border))
        );
        --_mark-color: var(
          --war-slider-mark-color,
          var(--war-color-text-muted, var(--war-color-neutral, var(--_theme-text-muted, currentColor)))
        );
      }
      :host([hidden]) {
        display: none;
      }
      :host([orientation='vertical']) {
        display: inline-block;
        inline-size: auto;
        block-size: var(--war-slider-vertical-size, 180px);
      }
      :host([data-war-test-mode]) * {
        transition-duration: 0ms !important;
      }
      :host([data-focus-visible]) {
        outline: var(--war-focus-ring-width, var(--war-focus-width, 2px)) solid
          var(--_focus-ring);
        outline-offset: var(--war-focus-ring-offset, 2px);
        border-radius: var(--war-radius-sm, 4px);
      }
      .base {
        display: flex;
        flex-direction: column;
        gap: var(
          --war-slider-gap,
          var(--war-slider-density-gap, var(--war-space-xs, 4px))
        );
        padding-inline: var(--war-slider-padding-inline, 0);
        inline-size: 100%;
        block-size: 100%;
        line-height: var(--war-slider-line-height, 1.4);
      }
      .bidi-isolate {
        unicode-bidi: isolate;
      }
      .base[data-bidi='plaintext'] .bidi-isolate {
        unicode-bidi: plaintext;
      }
      .base[data-bidi='off'] .bidi-isolate {
        unicode-bidi: normal;
      }
      .base[data-has-line-height] .label,
      .base[data-has-line-height] .value,
      .base[data-has-line-height] .readout,
      .base[data-has-line-height] .tick-label,
      .base[data-has-line-height] .min-label,
      .base[data-has-line-height] .max-label,
      .base[data-has-line-height] .zone-label,
      .base[data-has-line-height] .marker-label,
      .base[data-has-line-height] .stop,
      .base[data-has-line-height] .preset-btn {
        line-height: var(--war-slider-line-height, 1.6);
        overflow: visible;
        padding-block: 2px;
      }
      .base[data-writing-mode='vertical-rl'] .label,
      .base[data-writing-mode='vertical-rl'] .value,
      .base[data-writing-mode='vertical-rl'] .readout,
      .base[data-writing-mode='vertical-rl'] .tick-label,
      .base[data-writing-mode='vertical-rl'] .min-label,
      .base[data-writing-mode='vertical-rl'] .max-label,
      .base[data-writing-mode='vertical-rl'] .zone-label,
      .base[data-writing-mode='vertical-rl'] .marker-label,
      .base[data-writing-mode='vertical-rl'] .stop,
      .base[data-writing-mode='vertical-rl'] .preset-btn {
        writing-mode: vertical-rl;
        text-orientation: mixed;
        overflow: visible;
        max-inline-size: none;
        padding-block: 4px;
      }
      .base[data-writing-mode='vertical-lr'] .label,
      .base[data-writing-mode='vertical-lr'] .value,
      .base[data-writing-mode='vertical-lr'] .readout,
      .base[data-writing-mode='vertical-lr'] .tick-label,
      .base[data-writing-mode='vertical-lr'] .min-label,
      .base[data-writing-mode='vertical-lr'] .max-label,
      .base[data-writing-mode='vertical-lr'] .zone-label,
      .base[data-writing-mode='vertical-lr'] .marker-label,
      .base[data-writing-mode='vertical-lr'] .stop,
      .base[data-writing-mode='vertical-lr'] .preset-btn {
        writing-mode: vertical-lr;
        text-orientation: mixed;
        overflow: visible;
        max-inline-size: none;
        padding-block: 4px;
      }
      .base[data-writing-mode='sideways-rl'] .label,
      .base[data-writing-mode='sideways-rl'] .value,
      .base[data-writing-mode='sideways-rl'] .readout,
      .base[data-writing-mode='sideways-rl'] .tick-label,
      .base[data-writing-mode='sideways-rl'] .min-label,
      .base[data-writing-mode='sideways-rl'] .max-label,
      .base[data-writing-mode='sideways-rl'] .zone-label,
      .base[data-writing-mode='sideways-rl'] .marker-label,
      .base[data-writing-mode='sideways-rl'] .stop,
      .base[data-writing-mode='sideways-rl'] .preset-btn {
        writing-mode: sideways-rl;
        overflow: visible;
        max-inline-size: none;
        padding-block: 4px;
      }
      .base[data-writing-mode='sideways-lr'] .label,
      .base[data-writing-mode='sideways-lr'] .value,
      .base[data-writing-mode='sideways-lr'] .readout,
      .base[data-writing-mode='sideways-lr'] .tick-label,
      .base[data-writing-mode='sideways-lr'] .min-label,
      .base[data-writing-mode='sideways-lr'] .max-label,
      .base[data-writing-mode='sideways-lr'] .zone-label,
      .base[data-writing-mode='sideways-lr'] .marker-label,
      .base[data-writing-mode='sideways-lr'] .stop,
      .base[data-writing-mode='sideways-lr'] .preset-btn {
        writing-mode: sideways-lr;
        overflow: visible;
        max-inline-size: none;
        padding-block: 4px;
      }
      .base:not([data-writing-mode='horizontal-tb']) .ticks,
      .base:not([data-writing-mode='horizontal-tb']) .zone-labels,
      .base:not([data-writing-mode='horizontal-tb']) .end-labels,
      .base:not([data-writing-mode='horizontal-tb']) .stops {
        min-block-size: max-content;
        overflow: visible;
      }
      .header {
        display: flex;
        align-items: baseline;
        justify-content: space-between;
        gap: var(--war-space-sm, 8px);
        font-size: var(
          --war-slider-font-size,
          var(--war-slider-density-font, var(--war-font-size-sm, 0.875rem))
        );
      }
      .header-meta {
        display: inline-flex;
        align-items: center;
        flex-wrap: wrap;
        gap: var(--war-space-xs, 6px);
        min-inline-size: 0;
      }
      .label {
        font-weight: var(
          --war-slider-label-font-weight,
          var(--war-font-weight-semibold, 600)
        );
        color: var(
          --war-slider-label-color,
          var(--war-color-text, var(--war-color-on-surface, var(--_theme-text, currentColor)))
        );
        min-inline-size: 0;
        overflow-wrap: anywhere;
      }
      .value {
        font-size: var(
          --war-slider-value-font-size,
          var(--war-slider-font-size, var(--war-font-size-sm, 0.875rem))
        );
        font-variant-numeric: var(--war-slider-numeric, tabular-nums);
        color: var(
          --war-slider-value-color,
          var(--war-color-text-muted, var(--war-color-secondary, var(--_theme-text-muted, currentColor)))
        );
      }
      .step-hint {
        display: inline-flex;
        align-items: center;
        padding: 1px 6px;
        border-radius: var(--war-radius-sm, 4px);
        border: 1px solid var(--war-color-border);
        background: var(--_bubble-bg);
        color: var(--war-color-text, currentColor);
        font-size: var(--war-font-size-xs, 0.75rem);
        font-variant-numeric: tabular-nums;
      }
      .control-row {
        display: flex;
        align-items: center;
        gap: var(--war-space-xs, 6px);
        inline-size: 100%;
      }
      .base[data-orientation='vertical'] .control-row {
        flex-direction: column-reverse;
        inline-size: auto;
        block-size: 100%;
      }
      .base[data-orientation='vertical'][data-reverse] .control-row {
        flex-direction: column;
      }
      .step-btn {
        flex: 0 0 auto;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        inline-size: max(var(--_thumb-size), 28px);
        block-size: max(var(--_thumb-size), 28px);
        padding: 0;
        border-radius: var(--war-radius-full, 9999px);
        border: 1px solid var(--war-color-border);
        background: var(--war-color-surface);
        color: var(--war-color-text, currentColor);
        font: inherit;
        font-weight: 600;
        line-height: 1;
        cursor: pointer;
        user-select: none;
        -webkit-user-select: none;
        touch-action: manipulation;
        transition:
          background-color 120ms ease,
          border-color 120ms ease,
          transform 100ms ease;
      }
      .step-btn:hover:not(:disabled) {
        border-color: var(--_thumb-border);
        background: var(--war-color-surface-subtle, var(--war-color-surface));
      }
      .step-btn:active:not(:disabled) {
        transform: scale(0.95);
      }
      .step-btn:disabled {
        opacity: 0.45;
        cursor: not-allowed;
      }
      .track {
        position: relative;
        flex: 1 1 auto;
        display: flex;
        align-items: center;
        inline-size: 100%;
        block-size: max(var(--_thumb-size), 32px);
        cursor: pointer;
        user-select: none;
        -webkit-user-select: none;
      }
      .base[data-orientation='vertical'] .track {
        justify-content: center;
        inline-size: max(var(--_thumb-size), 32px);
        block-size: 100%;
        min-block-size: 120px;
      }
      @media (pointer: coarse) {
        .track {
          block-size: max(var(--_thumb-size), 44px);
        }
        .base[data-orientation='vertical'] .track {
          inline-size: max(var(--_thumb-size), 44px);
        }
        .step-btn {
          inline-size: max(var(--_thumb-size), 40px);
          block-size: max(var(--_thumb-size), 40px);
        }
        .thumb::before {
          content: '';
          position: absolute;
          inset: -12px;
        }
      }
      .rail {
        position: relative;
        inline-size: 100%;
        block-size: var(--_track-size);
        border-radius: var(--war-slider-track-radius, var(--war-radius-full, 9999px));
        border: var(--war-slider-track-border, none);
        box-sizing: border-box;
        background: var(--_track-bg);
        overflow: hidden;
        transition: background-color 120ms ease;
      }
      .base[data-hover]:not([data-disabled]):not([data-loading]) .rail {
        background: var(--war-slider-track-hover-color, var(--_track-bg));
      }
      .base[data-orientation='vertical'] .rail {
        inline-size: var(--_track-size);
        block-size: 100%;
      }
      .fill {
        position: absolute;
        inset-block: 0;
        background: var(--war-slider-fill-gradient, var(--_fill-bg));
        border-radius: inherit;
        transition: background-color 120ms ease;
      }
      .base[data-hover]:not([data-disabled]):not([data-loading]) .fill {
        background: var(
          --war-slider-fill-hover-color,
          var(--war-slider-fill-gradient, var(--_fill-bg))
        );
      }
      .base[data-dragging] .fill,
      .base[data-pressed]:not([data-disabled]):not([data-loading]) .fill {
        background: var(
          --war-slider-fill-active-color,
          var(--war-slider-fill-gradient, var(--_fill-bg))
        );
      }
      .base[data-orientation='vertical'] .fill {
        inset-block: auto;
        inset-inline: 0;
      }
      .base[data-jumping]:not([data-dragging]) .fill {
        transition:
          width 150ms ease,
          height 150ms ease;
      }
      .base[data-jumping]:not([data-dragging]) .thumb {
        transition:
          left 150ms ease,
          top 150ms ease,
          bottom 150ms ease,
          box-shadow 120ms ease,
          transform 120ms ease;
      }
      .marks {
        position: absolute;
        inset: 0;
        pointer-events: none;
      }
      .mark {
        position: absolute;
        top: 50%;
        inline-size: 2px;
        block-size: calc(var(--_track-size) + 4px);
        transform: translate(-50%, -50%);
        background: var(--_mark-color);
        border-radius: var(--war-radius-full, 9999px);
        opacity: 0.7;
      }
      .base[data-orientation='vertical'] .mark {
        left: 50%;
        top: auto;
        inline-size: calc(var(--_track-size) + 4px);
        block-size: 2px;
        transform: translate(-50%, 50%);
      }
      .thumb {
        position: absolute;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        inline-size: var(--_thumb-size);
        block-size: var(--_thumb-size);
        min-inline-size: var(--_thumb-size);
        min-block-size: var(--_thumb-size);
        border-radius: var(--war-slider-thumb-radius, var(--war-radius-full, 9999px));
        background: var(--_thumb-bg);
        border: var(--war-slider-thumb-border-width, 2px) solid var(--_thumb-border);
        box-shadow: var(--war-slider-thumb-shadow, none);
        box-sizing: border-box;
        transform: translate(-50%, -50%);
        top: 50%;
        cursor: grab;
        transition:
          box-shadow 120ms ease,
          transform 120ms ease;
      }
      .thumb::before {
        content: '';
        position: absolute;
        inset: -4px;
      }
      .thumb[data-has-content] {
        inline-size: auto;
        padding-inline: 6px;
        font-size: var(--war-font-size-xs, 0.75rem);
        font-weight: 600;
        line-height: 1;
        color: var(--war-color-text, currentColor);
        white-space: nowrap;
      }
      .thumb-content {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 2px;
        pointer-events: none;
        font-variant-numeric: tabular-nums;
      }
      .thumb-content svg {
        inline-size: 12px;
        block-size: 12px;
        display: block;
      }
      .thumb[data-shape='square'] {
        border-radius: var(--war-radius-sm, 4px);
      }
      .thumb[data-shape='pill'] {
        border-radius: var(--war-radius-full, 9999px);
        inline-size: auto;
        min-inline-size: calc(var(--_thumb-size) * 1.5);
        padding-inline: 8px;
      }
      .thumb[data-shape='diamond'] {
        border-radius: var(--war-radius-xs, 2px);
        transform: translate(-50%, -50%) rotate(45deg);
      }
      .thumb[data-shape='diamond'] .thumb-content {
        transform: rotate(-45deg);
      }
      .thumb[data-shape='bar'] {
        inline-size: max(8px, calc(var(--_thumb-size) * 0.45));
        min-inline-size: max(8px, calc(var(--_thumb-size) * 0.45));
        block-size: calc(var(--_thumb-size) * 1.25);
        border-radius: var(--war-radius-sm, 4px);
      }
      .base[data-orientation='vertical'] .thumb[data-shape='bar'] {
        inline-size: calc(var(--_thumb-size) * 1.25);
        min-inline-size: calc(var(--_thumb-size) * 1.25);
        block-size: max(8px, calc(var(--_thumb-size) * 0.45));
        min-block-size: max(8px, calc(var(--_thumb-size) * 0.45));
      }
      .base[data-orientation='vertical'] .thumb {
        left: 50%;
        top: auto;
        transform: translate(-50%, 50%);
      }
      .base[data-hover]:not([data-disabled]) .thumb {
        box-shadow: 0 0 0 4px var(--_hover-ring);
        transform: translate(-50%, -50%) scale(1.05);
      }
      .base[data-orientation='vertical'][data-hover]:not([data-disabled]) .thumb {
        transform: translate(-50%, 50%) scale(1.05);
      }
      .base[data-pressed]:not([data-disabled]) .thumb {
        box-shadow: 0 0 0 6px var(--_hover-ring);
        transform: translate(-50%, -50%) scale(1.1);
      }
      .base[data-orientation='vertical'][data-pressed]:not([data-disabled]) .thumb {
        transform: translate(-50%, 50%) scale(1.1);
      }
      .base[data-dragging] .thumb {
        cursor: grabbing;
        box-shadow: 0 0 0 6px var(--_hover-ring);
        transform: translate(-50%, -50%) scale(1.12);
      }
      .base[data-orientation='vertical'][data-dragging] .thumb {
        transform: translate(-50%, 50%) scale(1.12);
      }
      .thumb::after {
        content: '';
        position: absolute;
        inset: 50%;
        transform: translate(-50%, -50%);
        min-inline-size: max(24px, var(--_hit-size, 24px));
        min-block-size: max(24px, var(--_hit-size, 24px));
      }
      .thumb:focus-visible,
      .base[data-focused] .thumb:focus {
        outline: var(--war-focus-ring-width, var(--war-focus-width, 2px)) solid
          var(--_focus-ring);
        outline-offset: 2px;
      }
      .thumb:focus:not(:focus-visible) {
        outline: none;
      }
      .bubble {
        position: absolute;
        bottom: calc(100% + 8px);
        left: 50%;
        transform: translateX(-50%);
        padding: 2px 6px;
        border-radius: var(--war-slider-bubble-radius, var(--war-radius-sm, 4px));
        border: var(--war-slider-border-width, var(--war-border-width, 1px))
          solid var(--_bubble-border);
        background: var(--_bubble-bg);
        color: var(--_bubble-text);
        font-size: var(--war-font-size-xs, 0.75rem);
        font-variant-numeric: var(--war-slider-numeric, tabular-nums);
        inline-size: max-content;
        max-inline-size: min(18rem, 80vw);
        white-space: normal;
        overflow-wrap: anywhere;
        text-align: center;
        pointer-events: auto;
        box-shadow: var(--war-slider-bubble-shadow, var(--war-elevation-sm, var(--war-shadow-sm, none)));
        z-index: 3;
      }
      .bubble[data-edge='start'] {
        left: 0;
        transform: translateX(0);
      }
      .bubble[data-edge='end'] {
        left: auto;
        right: 0;
        transform: translateX(0);
      }
      .base[data-orientation='vertical'] .bubble {
        bottom: auto;
        top: 50%;
        left: calc(100% + 8px);
        right: auto;
        transform: translateY(-50%);
      }
      .base[data-orientation='vertical'] .bubble[data-edge='start'] {
        top: 0;
        transform: translateY(0);
      }
      .base[data-orientation='vertical'] .bubble[data-edge='end'] {
        top: auto;
        bottom: 0;
        transform: translateY(0);
      }
      .sr-only {
        position: absolute;
        inline-size: 1px;
        block-size: 1px;
        padding: 0;
        margin: -1px;
        overflow: hidden;
        clip: rect(0, 0, 0, 0);
        white-space: nowrap;
        border: 0;
      }
      .timezone {
        display: inline-flex;
        align-items: center;
        padding: 1px 6px;
        border-radius: var(--war-radius-sm, 4px);
        border: 1px solid var(--war-color-border);
        background: var(--war-color-surface-subtle, var(--war-color-surface));
        color: var(--war-color-text-muted, var(--war-color-text, currentColor));
        font-size: var(--war-font-size-xs, 0.75rem);
        font-variant-numeric: tabular-nums;
      }
      .readout {
        display: inline-flex;
        align-items: center;
        font-size: var(--war-font-size-sm, 0.875rem);
        font-variant-numeric: tabular-nums;
        color: var(--war-color-text, currentColor);
        white-space: nowrap;
      }
      .readout[data-position='top'],
      .readout[data-position='bottom'] {
        display: block;
      }
      .end-icon {
        flex: 0 0 auto;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        min-inline-size: 20px;
        min-block-size: 20px;
        color: var(--war-color-text-muted, var(--war-color-text, currentColor));
        font-size: var(--war-font-size-sm, 0.875rem);
        line-height: 1;
        user-select: none;
      }
      .end-icon svg {
        inline-size: 18px;
        block-size: 18px;
        display: block;
      }
      .base[data-dir='rtl'] .end-icon[data-mirror] svg {
        transform: scaleX(-1);
      }
      .track-column {
        flex: 1 1 auto;
        display: flex;
        flex-direction: column;
        gap: 2px;
        min-inline-size: 0;
        inline-size: 100%;
      }
      .base[data-orientation='vertical'] .track-column {
        inline-size: auto;
        block-size: 100%;
        align-items: center;
      }
      .zones {
        position: absolute;
        inset: 0;
        pointer-events: none;
      }
      .zone {
        position: absolute;
        inset-block: 0;
        background: color-mix(in srgb, var(--war-color-border) 50%, transparent);
      }
      .base[data-orientation='vertical'] .zone {
        inset-block: auto;
        inset-inline: 0;
      }
      .zone[data-tone='info'] {
        background: color-mix(in srgb, var(--war-color-info) 38%, transparent);
      }
      .zone[data-tone='success'] {
        background: color-mix(in srgb, var(--war-color-success) 38%, transparent);
      }
      .zone[data-tone='warning'] {
        background: color-mix(in srgb, var(--war-color-warning) 42%, transparent);
      }
      .zone[data-tone='danger'] {
        background: color-mix(in srgb, var(--war-color-danger) 42%, transparent);
      }
      .zone-labels {
        position: relative;
        display: block;
        inline-size: 100%;
        min-block-size: 1.25em;
        font-size: var(--war-font-size-xs, 0.75rem);
        color: var(--war-color-text-muted, var(--war-color-text, currentColor));
      }
      .zone-label {
        position: absolute;
        top: 0;
        transform: translateX(-50%);
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        max-inline-size: 8rem;
      }
      .zone-label[data-active] {
        color: var(--war-color-text, currentColor);
        font-weight: 600;
      }
      .markers {
        position: absolute;
        inset: 0;
        pointer-events: none;
      }
      .marker {
        position: absolute;
        top: 50%;
        transform: translate(-50%, -50%);
        display: flex;
        flex-direction: column;
        align-items: center;
      }
      .base[data-orientation='vertical'] .marker {
        left: 50%;
        top: auto;
        transform: translate(-50%, 50%);
      }
      .marker-pin {
        inline-size: 8px;
        block-size: 8px;
        transform: rotate(45deg);
        background: var(--war-color-surface);
        border: 2px solid var(--war-color-primary);
        box-sizing: border-box;
      }
      .marker[data-kind='recommended'] .marker-pin {
        border-color: var(--war-color-success);
      }
      .marker[data-kind='default'] .marker-pin {
        border-color: var(--war-color-text-muted, var(--war-color-border));
      }
      .marker-label {
        position: absolute;
        top: calc(100% + 6px);
        font-size: var(--war-font-size-xs, 0.75rem);
        color: var(--war-color-text-muted, var(--war-color-text, currentColor));
        white-space: nowrap;
      }
      .ticks {
        position: relative;
        display: block;
        inline-size: 100%;
        min-block-size: calc(var(--war-font-size-xs, 0.75rem) * 1.6 + 8px);
        pointer-events: none;
        user-select: none;
      }
      .tick {
        position: absolute;
        top: 0;
        transform: translateX(-50%);
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 2px;
      }
      .ticks[data-position='above'] .tick {
        flex-direction: column-reverse;
        top: auto;
        bottom: 0;
      }
      .tick-line {
        inline-size: 1px;
        block-size: 6px;
        background: var(--_mark-color);
      }
      .tick[data-minor] .tick-line {
        block-size: 3px;
        opacity: 0.55;
      }
      .tick-label {
        font-size: var(--war-font-size-xs, 0.75rem);
        font-variant-numeric: tabular-nums;
        color: var(--war-color-text-muted, var(--war-color-text, currentColor));
        white-space: nowrap;
      }
      .end-labels {
        display: flex;
        align-items: baseline;
        justify-content: space-between;
        gap: var(--war-space-sm, 8px);
        inline-size: 100%;
        font-size: var(--war-font-size-xs, 0.75rem);
        font-variant-numeric: tabular-nums;
        color: var(--war-color-text-muted, var(--war-color-text, currentColor));
      }
      .min-label,
      .max-label {
        min-inline-size: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .histogram {
        inline-size: 100%;
        block-size: 36px;
        pointer-events: none;
      }
      .histogram-svg {
        display: block;
        inline-size: 100%;
        block-size: 100%;
      }
      .histogram-bar {
        fill: var(--war-color-border);
        opacity: 0.55;
      }
      .histogram-bar[data-active] {
        fill: var(--war-color-primary);
        opacity: 0.85;
      }
      .preview {
        display: flex;
        align-items: stretch;
        gap: 2px;
        inline-size: 100%;
        block-size: 36px;
        border-radius: var(--war-radius-sm, 4px);
        overflow: hidden;
        border: 1px solid var(--war-color-border);
        background: var(--war-color-surface-subtle, var(--war-color-surface));
        pointer-events: none;
      }
      .preview-item {
        flex: 1 1 0;
        min-inline-size: 0;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: var(--war-font-size-xs, 0.75rem);
        color: var(--war-color-text-muted, var(--war-color-text, currentColor));
        border-inline-end: 1px solid var(--war-color-border);
        overflow: hidden;
        position: relative;
      }
      .preview-item:last-child {
        border-inline-end: none;
      }
      .preview-item[data-active] {
        background: color-mix(in srgb, var(--war-color-primary) 18%, transparent);
        color: var(--war-color-text, currentColor);
        font-weight: 600;
      }
      .preview-img {
        inline-size: 100%;
        block-size: 100%;
        object-fit: cover;
        display: block;
      }
      .preview-text {
        padding: 0 4px;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .fill[data-gradient='temperature'] {
        background: linear-gradient(
          to right,
          var(--war-color-info),
          var(--war-color-success),
          var(--war-color-warning),
          var(--war-color-danger)
        );
      }
      .fill[data-gradient='semantic'] {
        background: linear-gradient(
          to right,
          var(--war-color-success),
          var(--war-color-warning),
          var(--war-color-danger)
        );
      }
      .fill[data-gradient='spectrum'] {
        background: linear-gradient(
          to right,
          var(--war-color-primary),
          var(--war-color-info),
          var(--war-color-success),
          var(--war-color-warning),
          var(--war-color-danger)
        );
      }
      .fill[data-gradient='accent'] {
        background: linear-gradient(
          to right,
          var(--war-color-surface-subtle, var(--war-color-border)),
          var(--war-color-primary)
        );
      }
      .base[data-orientation='vertical'] .fill[data-gradient='temperature'] {
        background: linear-gradient(
          to top,
          var(--war-color-info),
          var(--war-color-success),
          var(--war-color-warning),
          var(--war-color-danger)
        );
      }
      .base[data-orientation='vertical'] .fill[data-gradient='semantic'] {
        background: linear-gradient(
          to top,
          var(--war-color-success),
          var(--war-color-warning),
          var(--war-color-danger)
        );
      }
      .base[data-orientation='vertical'] .fill[data-gradient='spectrum'] {
        background: linear-gradient(
          to top,
          var(--war-color-primary),
          var(--war-color-info),
          var(--war-color-success),
          var(--war-color-warning),
          var(--war-color-danger)
        );
      }
      .base[data-orientation='vertical'] .fill[data-gradient='accent'] {
        background: linear-gradient(
          to top,
          var(--war-color-surface-subtle, var(--war-color-border)),
          var(--war-color-primary)
        );
      }
      .base[data-dir='rtl']:not([data-orientation='vertical']) .fill[data-gradient='temperature'] {
        background: linear-gradient(
          to left,
          var(--war-color-info),
          var(--war-color-success),
          var(--war-color-warning),
          var(--war-color-danger)
        );
      }
      .base[data-dir='rtl']:not([data-orientation='vertical']) .fill[data-gradient='semantic'] {
        background: linear-gradient(
          to left,
          var(--war-color-success),
          var(--war-color-warning),
          var(--war-color-danger)
        );
      }
      .base[data-dir='rtl']:not([data-orientation='vertical']) .fill[data-gradient='spectrum'] {
        background: linear-gradient(
          to left,
          var(--war-color-primary),
          var(--war-color-info),
          var(--war-color-success),
          var(--war-color-warning),
          var(--war-color-danger)
        );
      }
      .base[data-dir='rtl']:not([data-orientation='vertical']) .fill[data-gradient='accent'] {
        background: linear-gradient(
          to left,
          var(--war-color-surface-subtle, var(--war-color-border)),
          var(--war-color-primary)
        );
      }
      @media print {
        .fill {
          border: 1px solid currentColor;
        }
        .zone {
          border-inline-end: 1px dashed currentColor;
        }
      }
      .base[data-disabled] {
        opacity: 0.5;
      }
      .base[data-disabled] .track,
      .base[data-disabled] .thumb {
        cursor: not-allowed;
      }
      .base[data-readonly] .track,
      .base[data-readonly] .thumb {
        cursor: default;
      }
      .base[data-readonly] .fill {
        background: var(--war-color-text-muted, var(--_track-bg));
      }
      .base[data-readonly] .thumb {
        border-color: var(--war-color-text-muted, var(--_track-bg));
        border-style: dashed;
      }
      .stops {
        position: relative;
        display: block;
        inline-size: 100%;
        min-block-size: 1.5em;
        font-size: var(--war-font-size-xs, 0.75rem);
        color: var(--war-color-text-muted, var(--war-color-text, currentColor));
      }
      .stop {
        position: absolute;
        top: 0;
        transform: translateX(-50%);
        max-inline-size: 7rem;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        text-align: center;
      }
      .stop[data-active] {
        color: var(--war-color-text, currentColor);
        font-weight: 600;
      }
      .reason {
        margin: 0;
        font-size: var(--war-font-size-xs, 0.75rem);
        color: var(--war-color-text-muted, var(--war-color-text, currentColor));
      }
      /* SLID-A04-F02 / SLID-A08-F04: Sizes and densities */
      :host([size='sm']) {
        --_track-size: var(--war-slider-track-size, 4px);
        --_thumb-size: var(--war-slider-thumb-size, 16px);
        --war-slider-density-font: var(--war-font-size-xs, 0.75rem);
      }
      :host([size='lg']) {
        --_track-size: var(--war-slider-track-size, 10px);
        --_thumb-size: var(--war-slider-thumb-size, 26px);
        --war-slider-density-font: var(--war-font-size-md, 1rem);
      }
      :host([density='compact']) .base,
      :host([data-density='compact']) .base,
      .base[data-compact] {
        --war-slider-density-gap: var(--war-space-2xs, 2px);
        --war-slider-density-font: var(--war-font-size-xs, 0.75rem);
      }
      :host([density='compact']) .track,
      :host([data-density='compact']) .track,
      .base[data-compact] .track {
        min-block-size: max(var(--_thumb-size), 24px);
        block-size: max(var(--_thumb-size), 24px);
      }
      :host([density='compact']) .header,
      :host([data-density='compact']) .header,
      .base[data-compact] .header {
        font-size: var(--war-slider-font-size, var(--war-font-size-xs, 0.75rem));
      }
      :host([density='comfortable']) .base,
      :host([data-density='comfortable']) .base {
        --war-slider-density-gap: var(--war-space-sm, 8px);
      }
      :host([density='comfortable']) .track,
      :host([data-density='comfortable']) .track {
        min-block-size: max(var(--_thumb-size), 40px);
        block-size: max(var(--_thumb-size), 40px);
      }
      :host([density='spacious']) .base,
      :host([data-density='spacious']) .base {
        --war-slider-density-gap: var(--war-space-md, 12px);
        --war-slider-density-font: var(--war-font-size-md, 1rem);
      }
      :host([density='spacious']) .track,
      :host([data-density='spacious']) .track {
        min-block-size: max(var(--_thumb-size), 48px);
        block-size: max(var(--_thumb-size), 48px);
      }

      /* SLID-A08-F03: High-contrast theme (independent of system mode) */
      :host([data-war-theme='high-contrast']),
      :host([data-theme='high-contrast']),
      .base[data-theme='high-contrast'] {
        --war-slider-border-width: calc(var(--war-border-width, 1px) * 2);
        --war-slider-thumb-border-width: calc(var(--war-border-width, 1px) * 3);
        --war-slider-track-border: calc(var(--war-border-width, 1px) * 2) solid
          var(--war-color-border, var(--_theme-border));
        --war-focus-ring-width: calc(var(--war-focus-width, 2px) * 2);
      }
      :host([data-war-theme='high-contrast']) .fill,
      :host([data-theme='high-contrast']) .fill,
      .base[data-theme='high-contrast'] .fill {
        box-shadow: inset 0 0 0 1px var(--war-color-border, var(--_theme-border));
      }
      :host([data-war-theme='high-contrast']) .zone,
      :host([data-theme='high-contrast']) .zone,
      .base[data-theme='high-contrast'] .zone {
        border-inline: 2px solid var(--war-color-border, var(--_theme-border));
      }
      :host([data-war-theme='high-contrast']) .zone[data-tone='warning'],
      :host([data-theme='high-contrast']) .zone[data-tone='warning'],
      .base[data-theme='high-contrast'] .zone[data-tone='warning'] {
        background-image: repeating-linear-gradient(
          45deg,
          transparent 0 4px,
          var(--war-color-warning, var(--_theme-warning)) 4px 6px
        );
      }
      :host([data-war-theme='high-contrast']) .zone[data-tone='danger'],
      :host([data-theme='high-contrast']) .zone[data-tone='danger'],
      .base[data-theme='high-contrast'] .zone[data-tone='danger'] {
        background-image: repeating-linear-gradient(
          -45deg,
          transparent 0 3px,
          var(--war-color-danger, var(--_theme-danger)) 3px 6px
        );
      }
      :host([data-war-theme='high-contrast']) .zone[data-tone='success'],
      :host([data-theme='high-contrast']) .zone[data-tone='success'],
      .base[data-theme='high-contrast'] .zone[data-tone='success'] {
        background-image: repeating-linear-gradient(
          90deg,
          transparent 0 5px,
          var(--war-color-success, var(--_theme-success)) 5px 7px
        );
      }
      :host([data-war-theme='high-contrast']) .base[data-disabled],
      :host([data-theme='high-contrast']) .base[data-disabled],
      .base[data-theme='high-contrast'][data-disabled] {
        opacity: 1;
      }
      :host([data-war-theme='high-contrast']) .base[data-disabled] .thumb,
      :host([data-theme='high-contrast']) .base[data-disabled] .thumb,
      .base[data-theme='high-contrast'][data-disabled] .thumb {
        border-style: dashed;
        border-color: var(--war-color-on-disabled, var(--_theme-on-disabled));
        background: var(--war-color-disabled, var(--_theme-disabled));
      }

      /* SLID-A08-F06: Host data-state styling hooks */
      :host([data-state~='selected']) .thumb {
        box-shadow: 0 0 0 3px var(--_hover-ring);
      }
      :host([data-state~='hovered']:not([data-state~='disabled'])) .thumb {
        box-shadow: 0 0 0 4px var(--_hover-ring);
      }
      :host([data-state~='loading']) .track,
      :host([data-state~='loading']) .thumb {
        cursor: progress;
      }
      :host([data-state~='empty']) .fill {
        opacity: 0.45;
      }
      .empty-state {
        display: block;
        font-size: var(--war-font-size-xs, 0.75rem);
        color: var(
          --war-color-text-muted,
          var(--war-color-secondary, var(--_theme-text-muted, currentColor))
        );
      }
      .empty-state[hidden] {
        display: none;
      }

      /* SLID-A04-F05: Variants (filled, outlined, minimal) */
      .base[data-variant='outlined'] .rail {
        background: transparent;
        border: 1.5px solid var(--war-color-border);
      }
      .base[data-variant='outlined'] .thumb {
        border-width: 2.5px;
        background: var(--war-color-surface);
      }
      .base[data-variant='minimal'] .rail {
        block-size: max(2px, calc(var(--_track-size) * 0.5));
        opacity: 0.7;
      }
      .base[data-variant='minimal'][data-orientation='vertical'] .rail {
        inline-size: max(2px, calc(var(--_track-size) * 0.5));
        block-size: 100%;
      }
      .base[data-variant='minimal'] .thumb {
        background: var(--_fill-bg);
        border-color: var(--_fill-bg);
      }

      /* SLID-A04-F06: Label placement */
      .base[data-label-position='start'],
      .base[data-label-position='end'] {
        flex-direction: row;
        flex-wrap: wrap;
        align-items: center;
        gap: var(--war-space-sm, 8px);
      }
      .base[data-label-position='end'] {
        flex-direction: row-reverse;
      }
      .base[data-label-position='start'] .header,
      .base[data-label-position='end'] .header {
        flex: 0 1 auto;
        min-inline-size: 0;
      }
      .base[data-label-position='start'] .track-column,
      .base[data-label-position='end'] .track-column,
      .base[data-label-position='start'] .control-row,
      .base[data-label-position='end'] .control-row {
        flex: 1 1 120px;
        min-inline-size: 0;
      }
      .base[data-responsive] {
        min-inline-size: 0;
      }
      .base[data-responsive] .track-column {
        min-inline-size: 0;
      }

      /* SLID-A04-F08: Loading and busy states */
      .base[data-loading] .track,
      .base[data-loading] .thumb {
        cursor: progress;
      }
      .base[data-loading] .fill {
        opacity: 0.7;
      }
      .loader-row {
        display: inline-flex;
        align-items: center;
        gap: var(--war-space-xs, 6px);
        font-size: var(--war-font-size-xs, 0.75rem);
        color: var(--war-color-text-muted, var(--war-color-text, currentColor));
      }
      .loader {
        display: inline-block;
        inline-size: 12px;
        block-size: 12px;
        border-radius: var(--war-radius-full, 9999px);
        border: 2px solid var(--war-color-border);
        border-top-color: var(--war-color-primary);
        animation: war-slider-spin 700ms linear infinite;
      }
      @keyframes war-slider-spin {
        to {
          transform: rotate(360deg);
        }
      }
      .error-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: var(--war-space-sm, 8px);
        font-size: var(--war-font-size-xs, 0.75rem);
        color: var(--war-color-danger, currentColor);
      }
      .retry-btn {
        padding: 2px 8px;
        border-radius: var(--war-radius-sm, 4px);
        border: 1px solid var(--war-color-danger, var(--war-color-border));
        background: var(--war-color-surface);
        color: var(--war-color-danger, currentColor);
        font: inherit;
        font-weight: 500;
        cursor: pointer;
      }
      .retry-btn:hover {
        background: var(--war-color-surface-subtle, var(--war-color-surface));
      }

      /* SLID-A04-F09: Circular and arc sliders */
      .arc-wrap {
        position: relative;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        inline-size: var(--_arc-size, var(--war-slider-arc-size, 160px));
        block-size: var(--_arc-size, var(--war-slider-arc-size, 160px));
        cursor: pointer;
        user-select: none;
        -webkit-user-select: none;
      }
      .arc-svg {
        inline-size: 100%;
        block-size: 100%;
        overflow: visible;
      }
      .arc-rail {
        fill: none;
        stroke: var(--_track-bg);
        stroke-linecap: round;
      }
      .arc-fill {
        fill: none;
        stroke: var(--_fill-bg);
        stroke-linecap: round;
      }
      .arc-readout {
        position: absolute;
        inset: 0;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        pointer-events: none;
        text-align: center;
        padding: 16px;
      }
      .arc-value {
        font-size: var(--war-font-size-lg, 1.125rem);
        font-weight: 600;
        font-variant-numeric: tabular-nums;
        color: var(--war-color-text, currentColor);
      }
      .arc-label {
        font-size: var(--war-font-size-xs, 0.75rem);
        color: var(--war-color-text-muted, var(--war-color-text, currentColor));
      }

      /* SLID-A04-F10: Track image, hue, opacity, and checkerboard */
      .rail[data-checkerboard] {
        background-image: repeating-conic-gradient(
          var(--war-color-border) 0% 25%,
          var(--war-color-surface) 0% 50%
        );
        background-size: 10px 10px;
      }
      .rail-media {
        position: absolute;
        inset: 0;
        border-radius: inherit;
        pointer-events: none;
      }
      .rail-media[data-kind='hue'] {
        background: linear-gradient(
          to right,
          var(--war-color-danger),
          var(--war-color-warning),
          var(--war-color-success),
          var(--war-color-info),
          var(--war-color-primary),
          var(--war-color-danger)
        );
      }
      .base[data-orientation='vertical'] .rail-media[data-kind='hue'] {
        background: linear-gradient(
          to top,
          var(--war-color-danger),
          var(--war-color-warning),
          var(--war-color-success),
          var(--war-color-info),
          var(--war-color-primary),
          var(--war-color-danger)
        );
      }
      .rail-media[data-kind='opacity'] {
        background: linear-gradient(
          to right,
          transparent,
          var(--war-slider-track-tint, var(--war-color-primary))
        );
      }
      .base[data-orientation='vertical'] .rail-media[data-kind='opacity'] {
        background: linear-gradient(
          to top,
          transparent,
          var(--war-slider-track-tint, var(--war-color-primary))
        );
      }
      .rail-media[data-kind='url'] {
        background-size: cover;
        background-position: center;
      }

      /* SLID-A04-F11: Print and static rendering */
      .print-summary {
        display: none;
        margin: 0;
        font-size: var(--war-font-size-xs, 0.75rem);
        color: var(--war-color-text, currentColor);
        font-variant-numeric: tabular-nums;
      }
      .base[data-print] .print-summary {
        display: block;
      }
      .base[data-print] .bubble,
      .base[data-print] .step-btn,
      .base[data-print] .loader-row {
        display: none;
      }
      .base[data-print] .track,
      .base[data-print] .thumb {
        cursor: default;
        pointer-events: none;
      }
      .base[data-print] .fill {
        border: 1px solid currentColor;
      }
      .base[data-dir='rtl']:not([data-orientation='vertical']) .fill[data-gradient='temperature'] {
        background: linear-gradient(
          to left,
          var(--war-color-info),
          var(--war-color-success),
          var(--war-color-warning),
          var(--war-color-danger)
        );
      }
      .base[data-dir='rtl']:not([data-orientation='vertical']) .fill[data-gradient='semantic'] {
        background: linear-gradient(
          to left,
          var(--war-color-success),
          var(--war-color-warning),
          var(--war-color-danger)
        );
      }
      .base[data-dir='rtl']:not([data-orientation='vertical']) .fill[data-gradient='spectrum'] {
        background: linear-gradient(
          to left,
          var(--war-color-primary),
          var(--war-color-info),
          var(--war-color-success),
          var(--war-color-warning),
          var(--war-color-danger)
        );
      }
      .base[data-dir='rtl']:not([data-orientation='vertical']) .fill[data-gradient='accent'] {
        background: linear-gradient(
          to left,
          var(--war-color-surface-subtle, var(--war-color-border)),
          var(--war-color-primary)
        );
      }
      @media print {
        .print-summary {
          display: block;
        }
        .bubble,
        .step-btn,
        .loader-row {
          display: none !important;
        }
      }

      /* SLID-A04-F12: Floating and popover slider */
      .popover-root {
        position: relative;
        display: inline-block;
      }
      .popover-trigger {
        display: inline-flex;
        align-items: center;
        gap: var(--war-space-xs, 6px);
        padding: 6px 12px;
        border-radius: var(--war-radius-md, 6px);
        border: 1px solid var(--war-color-border);
        background: var(--war-color-surface);
        color: var(--war-color-text, currentColor);
        font: inherit;
        font-size: var(--war-font-size-sm, 0.875rem);
        cursor: pointer;
      }
      .popover-trigger:hover:not(:disabled) {
        border-color: var(--war-color-primary);
      }
      .popover-trigger:focus-visible {
        outline: 2px solid var(--_focus-ring);
        outline-offset: 2px;
      }
      .popover-trigger:disabled {
        opacity: 0.5;
        cursor: not-allowed;
      }
      .popover-panel {
        position: absolute;
        top: calc(100% + 6px);
        inset-inline-start: 0;
        z-index: 20;
        min-inline-size: 220px;
        padding: var(--war-space-sm, 10px);
        border-radius: var(--war-radius-md, 8px);
        border: 1px solid var(--war-color-border);
        background: var(--war-color-surface-elevated, var(--war-color-surface));
        box-shadow: var(
          --war-slider-popover-shadow,
          var(--war-elevation-md, var(--war-shadow-md, none))
        );
      }
      .popover-panel[data-placement='top'] {
        top: auto;
        bottom: calc(100% + 6px);
      }
      .popover-panel[data-placement='start'] {
        top: 0;
        inset-inline-start: auto;
        inset-inline-end: calc(100% + 6px);
      }
      .popover-panel[data-placement='end'] {
        top: 0;
        inset-inline-start: calc(100% + 6px);
      }
      .popover-panel[data-portal] {
        position: relative;
        top: auto;
        bottom: auto;
        inset-inline-start: auto;
        inset-inline-end: auto;
        display: inline-block;
      }
      .popover-actions {
        display: flex;
        justify-content: flex-end;
        gap: var(--war-space-xs, 6px);
        margin-block-start: var(--war-space-sm, 8px);
      }
      .popover-btn {
        padding: 4px 10px;
        border-radius: var(--war-radius-sm, 4px);
        border: 1px solid var(--war-color-border);
        background: var(--war-color-surface);
        color: var(--war-color-text, currentColor);
        font: inherit;
        font-size: var(--war-font-size-xs, 0.75rem);
        cursor: pointer;
      }
      .popover-btn[data-primary] {
        background: var(--war-color-primary);
        border-color: var(--war-color-primary);
        color: var(--war-color-on-primary, var(--war-color-surface));
      }

      /* --- Area 05: Validation, warnings, presets, submit & link status --- */
      :host([data-invalid]) .fill {
        background: var(--war-color-danger);
      }
      :host([data-invalid]) .thumb {
        border-color: var(--war-color-danger);
      }
      :host([data-warning]:not([data-invalid])) .fill {
        background: var(--war-color-warning);
      }
      :host([data-warning]:not([data-invalid])) .thumb {
        border-color: var(--war-color-warning);
      }
      .presets {
        display: flex;
        flex-wrap: wrap;
        gap: var(--war-space-xs, 0.25rem);
        margin-block-start: var(--war-space-xs, 0.25rem);
      }
      .preset-btn {
        font: inherit;
        font-size: var(--war-font-size-xs, 0.75rem);
        line-height: 1.25;
        padding: 0.2rem 0.55rem;
        border-radius: var(--war-radius-sm, 0.25rem);
        border: 1px solid var(--war-color-border);
        background: var(--war-color-surface);
        color: var(--war-color-text, currentColor);
        cursor: pointer;
      }
      .preset-btn:hover:not(:disabled) {
        background: var(--war-color-surface-subtle, var(--war-color-surface));
        border-color: var(--war-color-primary);
      }
      .preset-btn[data-active] {
        background: var(--war-color-primary);
        border-color: var(--war-color-primary);
        color: var(--war-color-primary-contrast, var(--war-color-surface));
        font-weight: 600;
      }
      .preset-btn:focus-visible {
        outline: 2px solid var(--_focus-ring);
        outline-offset: 2px;
      }
      .preset-btn:disabled {
        opacity: 0.5;
        cursor: not-allowed;
      }
      .validation-error {
        display: flex;
        flex-direction: column;
        gap: 0.125rem;
        margin: 0;
        font-size: var(--war-font-size-xs, 0.75rem);
        color: var(--war-color-danger);
      }
      .warning-row {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: var(--war-space-xs, 0.375rem);
        padding: 0.3rem 0.5rem;
        border-radius: var(--war-radius-sm, 0.25rem);
        border: 1px solid var(--war-color-warning);
        background: color-mix(
          in srgb,
          var(--war-color-warning) 14%,
          var(--war-color-surface)
        );
        font-size: var(--war-font-size-xs, 0.75rem);
        color: var(--war-color-text, currentColor);
      }
      .warning-suggestion {
        color: var(--war-color-text-muted, var(--war-color-text, currentColor));
      }
      .warning-confirm {
        font: inherit;
        font-size: inherit;
        padding: 0.125rem 0.45rem;
        border-radius: var(--war-radius-sm, 0.25rem);
        border: 1px solid var(--war-color-warning);
        background: var(--war-color-surface);
        color: var(--war-color-text, currentColor);
        cursor: pointer;
      }
      .warning-confirm:focus-visible {
        outline: 2px solid var(--_focus-ring);
        outline-offset: 2px;
      }
      .submit-status {
        margin: 0;
        font-size: var(--war-font-size-xs, 0.75rem);
        color: var(--war-color-success);
      }
      .link-note {
        margin: 0;
        font-size: var(--war-font-size-xs, 0.75rem);
        color: var(--war-color-text-muted, var(--war-color-text, currentColor));
      }

      /* --- Area 06: Media, devices, streaming, scheduling, compare, rating, speed, debug --- */
      .icon-btn {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        inline-size: 28px;
        block-size: 28px;
        padding: 0;
        border-radius: var(--war-radius-sm, 0.25rem);
        border: 1px solid var(--war-color-border);
        background: var(--war-color-surface);
        color: var(--war-color-text, currentColor);
        cursor: pointer;
        flex: 0 0 auto;
      }
      .icon-btn svg {
        inline-size: 16px;
        block-size: 16px;
      }
      .icon-btn:hover:not(:disabled) {
        border-color: var(--war-color-primary);
      }
      .icon-btn[aria-pressed='true'] {
        background: var(--war-color-surface-subtle, var(--war-color-surface));
        color: var(--war-color-danger);
        border-color: var(--war-color-danger);
      }
      .icon-btn:focus-visible,
      .action-btn:focus-visible,
      .rating-stop:focus-visible,
      .speed-btn:focus-visible {
        outline: 2px solid var(--_focus-ring);
        outline-offset: 2px;
      }
      .base[data-muted] .fill {
        background: var(--war-color-text-muted, var(--war-color-border));
      }
      .buffered-ranges {
        position: absolute;
        inset: 0;
        pointer-events: none;
        overflow: hidden;
        border-radius: inherit;
      }
      .buffered-range {
        position: absolute;
        inset-block: 0;
        background: color-mix(in srgb, currentColor 22%, transparent);
      }
      .base[data-orientation='vertical'] .buffered-range {
        inset-block: auto;
        inset-inline: 0;
      }
      .chapters {
        position: absolute;
        inset: 0;
        pointer-events: none;
      }
      .chapter {
        position: absolute;
        inset-block: -2px;
        inline-size: 2px;
        background: var(--war-color-surface);
        transform: translateX(-50%);
      }
      .scrub-thumb {
        display: block;
        inline-size: 96px;
        block-size: 54px;
        object-fit: cover;
        border-radius: var(--war-radius-sm, 4px);
        margin-block-end: 4px;
      }
      .effect-preview {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: var(--war-space-sm, 0.5rem);
        padding: var(--war-space-sm, 0.5rem);
        border-radius: var(--war-radius-md, 0.5rem);
        border: 1px solid var(--war-color-border);
        background: linear-gradient(
          135deg,
          var(--war-color-primary) 0%,
          var(--war-color-surface-elevated, var(--war-color-surface)) 65%
        );
        color: var(--war-color-text, currentColor);
        font-size: var(--war-font-size-xs, 0.75rem);
      }
      .zoom-controls,
      .speed-controls,
      .rating-stops,
      .utility-row {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: var(--war-space-xs, 0.25rem);
      }
      .action-btn,
      .rating-stop,
      .speed-btn {
        font: inherit;
        font-size: var(--war-font-size-xs, 0.75rem);
        line-height: 1.25;
        padding: 0.2rem 0.5rem;
        border-radius: var(--war-radius-sm, 0.25rem);
        border: 1px solid var(--war-color-border);
        background: var(--war-color-surface);
        color: var(--war-color-text, currentColor);
        cursor: pointer;
      }
      .action-btn:hover:not(:disabled),
      .rating-stop:hover:not(:disabled),
      .speed-btn:hover:not(:disabled) {
        border-color: var(--war-color-primary);
      }
      .rating-stop[data-active],
      .speed-btn[data-active] {
        background: var(--war-color-primary);
        border-color: var(--war-color-primary);
        color: var(--war-color-primary-contrast, var(--war-color-surface));
        font-weight: 600;
      }
      .action-btn:disabled,
      .rating-stop:disabled,
      .speed-btn:disabled {
        opacity: 0.5;
        cursor: not-allowed;
      }
      .pending-marker {
        position: absolute;
        inset-block-start: 50%;
        inline-size: 8px;
        block-size: 8px;
        border-radius: var(--war-radius-full, 9999px);
        background: var(--war-color-warning);
        border: 1px solid var(--war-color-surface);
        transform: translate(-50%, -50%);
        pointer-events: none;
        z-index: 2;
      }
      .pending-status,
      .schedule-row {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: var(--war-space-xs, 0.375rem);
        font-size: var(--war-font-size-xs, 0.75rem);
        color: var(--war-color-text-muted, var(--war-color-text, currentColor));
      }
      .schedule-row {
        padding: 0.25rem 0.5rem;
        border-radius: var(--war-radius-sm, 0.25rem);
        border: 1px solid var(--war-color-border);
        background: var(--war-color-surface-subtle, var(--war-color-surface));
      }
      .compare-stage {
        position: relative;
        inline-size: 100%;
        min-block-size: 160px;
        aspect-ratio: var(--_compare-ratio, 16 / 9);
        overflow: hidden;
        border-radius: var(--war-radius-md, 0.5rem);
        border: 1px solid var(--war-color-border);
        background: var(--war-color-surface-subtle, var(--war-color-surface));
        cursor: ew-resize;
        user-select: none;
      }
      .compare-layer {
        position: absolute;
        inset: 0;
        overflow: hidden;
      }
      .compare-layer img,
      .compare-layer ::slotted(*) {
        display: block;
        inline-size: 100%;
        block-size: 100%;
        object-fit: cover;
      }
      .compare-label {
        position: absolute;
        inset-block-start: var(--war-space-xs, 0.375rem);
        padding: 0.15rem 0.45rem;
        border-radius: var(--war-radius-sm, 0.25rem);
        background: color-mix(in srgb, var(--war-color-surface) 82%, transparent);
        color: var(--war-color-text, currentColor);
        font-size: var(--war-font-size-xs, 0.75rem);
        pointer-events: none;
      }
      .compare-label[data-side='before'] {
        inset-inline-start: var(--war-space-xs, 0.375rem);
      }
      .compare-label[data-side='after'] {
        inset-inline-end: var(--war-space-xs, 0.375rem);
      }
      .compare-divider {
        position: absolute;
        inset-block: 0;
        inline-size: 2px;
        background: var(--war-color-surface);
        box-shadow: 0 0 0 1px var(--war-color-border);
        transform: translateX(-50%);
        pointer-events: none;
      }
      .compare-divider .thumb {
        pointer-events: auto;
        inset-block-start: 50%;
        inset-inline-start: 50%;
      }
      .base[data-untouched] .thumb {
        border-style: dashed;
        border-color: var(--war-color-text-muted, var(--war-color-border));
      }
      .speed-preview {
        display: inline-flex;
        align-items: center;
        gap: 0.35rem;
        font-size: var(--war-font-size-xs, 0.75rem);
      }
      .speed-dot {
        display: inline-block;
        inline-size: 8px;
        block-size: 8px;
        border-radius: var(--war-radius-full, 9999px);
        background: var(--war-color-primary);
        animation: war-slider-pulse var(--_speed-dur, 1s) ease-in-out infinite;
      }
      .speed-preview[data-paused] .speed-dot,
      .speed-preview[data-reduced-motion] .speed-dot {
        animation: none;
        opacity: 0.6;
      }
      @keyframes war-slider-pulse {
        0%,
        100% {
          transform: scale(0.8);
          opacity: 0.55;
        }
        50% {
          transform: scale(1.25);
          opacity: 1;
        }
      }
      .debug-panel {
        margin: 0;
        padding: var(--war-space-xs, 0.4rem);
        border-radius: var(--war-radius-sm, 0.25rem);
        border: 1px solid var(--war-color-border);
        background: var(--war-color-surface-subtle, var(--war-color-surface));
        color: var(--war-color-text, currentColor);
        font-family: var(--war-font-mono, ui-monospace, monospace);
        font-size: 0.7rem;
        line-height: 1.35;
        overflow-x: auto;
        white-space: pre-wrap;
      }
      .base[data-animate='false'] .fill,
      .base[data-animate='false'] .thumb,
      .base[data-animate='false'] .histogram-bar,
      .base[data-animate='false'] .speed-dot {
        transition: none !important;
        animation: none !important;
      }
      .base[data-size-tier='minimal'] .ticks,
      .base[data-size-tier='minimal'] .zone-labels,
      .base[data-size-tier='minimal'] .end-labels,
      .base[data-size-tier='minimal'] .histogram,
      .base[data-size-tier='minimal'] .preview,
      .base[data-size-tier='minimal'] .marks {
        display: none;
      }
      .data-summary,
      .partial-status,
      .lazy-placeholder,
      .empty-hint {
        margin: 0;
        font-size: var(--war-font-size-xs, 0.75rem);
        color: var(--war-color-text-muted, var(--war-color-text, currentColor));
      }
      .diagnostics-panel {
        margin: 0;
        padding: var(--war-space-xs, 0.4rem) var(--war-space-sm, 0.6rem);
        border-radius: var(--war-radius-sm, 0.25rem);
        border: 1px solid var(--war-color-border);
        background: var(--war-color-surface-subtle, var(--war-color-surface));
        color: var(--war-color-text, currentColor);
        font-size: var(--war-font-size-xs, 0.75rem);
        display: flex;
        flex-direction: column;
        gap: var(--war-space-xs, 0.35rem);
      }
      .diagnostics-header {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: var(--war-space-xs, 0.35rem);
      }
      .diagnostics-actions {
        display: flex;
        flex-wrap: wrap;
        gap: var(--war-space-xs, 0.25rem);
      }
      .diagnostics-pre {
        margin: 0;
        font-family: var(--war-font-mono, ui-monospace, monospace);
        font-size: 0.68rem;
        line-height: 1.35;
        overflow-x: auto;
        white-space: pre-wrap;
      }
      .text-alternative {
        margin: 0;
        font-size: var(--war-font-size-xs, 0.75rem);
        color: var(--war-color-text-muted, var(--war-color-text, currentColor));
        overflow-wrap: anywhere;
      }
      .keymap-panel {
        margin: 0;
        padding: var(--war-space-xs, 0.4rem) var(--war-space-sm, 0.6rem);
        border-radius: var(--war-radius-sm, 0.25rem);
        border: 1px solid var(--war-color-border);
        background: var(--war-color-surface-subtle, var(--war-color-surface));
        font-size: var(--war-font-size-xs, 0.75rem);
      }
      .keymap-title {
        margin: 0 0 var(--war-space-xs, 0.25rem) 0;
        font-weight: 600;
      }
      .keymap-list {
        margin: 0;
        padding: 0;
        list-style: none;
        display: grid;
        gap: 2px;
      }
      .keymap-item {
        display: flex;
        flex-wrap: wrap;
        justify-content: space-between;
        gap: var(--war-space-xs, 0.35rem);
      }
      .keymap-key {
        font-family: var(--war-font-mono, ui-monospace, monospace);
        padding: 1px 4px;
        border-radius: var(--war-radius-xs, 2px);
        border: 1px solid var(--war-color-border);
        background: var(--war-color-surface);
      }
      .keyboard-alternatives {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: var(--war-space-xs, 0.35rem);
      }
      .base {
        min-inline-size: 0;
        max-inline-size: 100%;
        box-sizing: border-box;
      }
      .track-column,
      .control-row,
      .header,
      .presets,
      .rating-stops,
      .speed-controls,
      .zoom-controls,
      .end-labels {
        min-inline-size: 0;
        max-inline-size: 100%;
      }
      .header,
      .presets,
      .rating-stops,
      .speed-controls,
      .zoom-controls,
      .end-labels {
        flex-wrap: wrap;
      }
      .base[data-touch-targets='comfortable'] {
        --_hit-size: 36px;
      }
      .base[data-touch-targets='large'] {
        --_hit-size: 44px;
      }
      .base[data-touch-targets='comfortable'] .step-btn,
      .base[data-touch-targets='comfortable'] .icon-btn,
      .base[data-touch-targets='comfortable'] .action-btn,
      .base[data-touch-targets='comfortable'] .preset-btn,
      .base[data-touch-targets='comfortable'] .rating-stop,
      .base[data-touch-targets='comfortable'] .speed-btn,
      .base[data-touch-targets='comfortable'] .popover-btn,
      .base[data-touch-targets='comfortable'] .popover-trigger,
      .base[data-touch-targets='comfortable'] .retry-btn,
      .base[data-touch-targets='comfortable'] .warning-confirm {
        min-inline-size: 36px;
        min-block-size: 36px;
      }
      .base[data-touch-targets='large'] .step-btn,
      .base[data-touch-targets='large'] .icon-btn,
      .base[data-touch-targets='large'] .action-btn,
      .base[data-touch-targets='large'] .preset-btn,
      .base[data-touch-targets='large'] .rating-stop,
      .base[data-touch-targets='large'] .speed-btn,
      .base[data-touch-targets='large'] .popover-btn,
      .base[data-touch-targets='large'] .popover-trigger,
      .base[data-touch-targets='large'] .retry-btn,
      .base[data-touch-targets='large'] .warning-confirm {
        min-inline-size: 44px;
        min-block-size: 44px;
        padding-inline: var(--war-space-sm, 0.6rem);
      }
      .base[data-touch-targets='large'] .control-row,
      .base[data-touch-targets='large'] .keyboard-alternatives,
      .base[data-touch-targets='large'] .presets,
      .base[data-touch-targets='large'] .rating-stops,
      .base[data-touch-targets='large'] .speed-controls,
      .base[data-touch-targets='large'] .zoom-controls {
        gap: var(--war-space-sm, 0.5rem);
      }
      @media (pointer: coarse) {
        .base:not([data-touch-targets='comfortable']) {
          --_hit-size: 44px;
        }
        .step-btn,
        .icon-btn {
          min-inline-size: 44px;
          min-block-size: 44px;
        }
      }
      .base[data-reduced-motion] .thumb,
      .base[data-reduced-motion] .fill,
      .base[data-reduced-motion] .step-btn,
      .base[data-reduced-motion] .rail,
      .base[data-reduced-motion] .bubble,
      .base[data-reduced-motion] .compare-layer,
      .base[data-reduced-motion] .compare-divider {
        transition: none !important;
        animation: none !important;
      }
      .base[data-reduced-motion] .loader,
      .base[data-reduced-motion] .speed-dot {
        animation: none !important;
      }
      @media (prefers-reduced-motion: reduce) {
        .base:not([data-motion='full']) .thumb,
        .base:not([data-motion='full']) .fill,
        .base:not([data-motion='full']) .step-btn,
        .base:not([data-motion='full']) .rail,
        .base:not([data-motion='full']) .bubble,
        .base:not([data-motion='full']) .compare-layer,
        .base:not([data-motion='full']) .compare-divider {
          transition: none !important;
          animation: none !important;
        }
        .base:not([data-motion='full']) .loader,
        .base:not([data-motion='full']) .speed-dot {
          animation: none !important;
        }
      }
      .base[data-forced-colors] .rail {
        background: Canvas;
        border: 1px solid CanvasText;
      }
      .base[data-forced-colors] .fill {
        background: Highlight;
      }
      .base[data-forced-colors] .thumb {
        background: Canvas;
        border: 2px solid Highlight;
      }
      .base[data-forced-colors] .thumb:focus-visible,
      .base[data-forced-colors][data-focused] .thumb:focus {
        outline: 2px solid Highlight;
        outline-offset: 2px;
      }
      .base[data-forced-colors] .bubble,
      .base[data-forced-colors] .step-hint,
      .base[data-forced-colors] .keymap-panel,
      .base[data-forced-colors] .keymap-key,
      .base[data-forced-colors] .popover-panel,
      .base[data-forced-colors] .step-btn,
      .base[data-forced-colors] .icon-btn,
      .base[data-forced-colors] .action-btn,
      .base[data-forced-colors] .preset-btn,
      .base[data-forced-colors] .rating-stop,
      .base[data-forced-colors] .speed-btn,
      .base[data-forced-colors] .zone-label,
      .base[data-forced-colors] .validation-error,
      .base[data-forced-colors] .warning-row {
        background: Canvas;
        color: CanvasText;
        border: 1px solid CanvasText;
      }
      .base[data-forced-colors] .preset-btn[data-active],
      .base[data-forced-colors] .rating-stop[data-active],
      .base[data-forced-colors] .speed-btn[data-active],
      .base[data-forced-colors] .icon-btn[aria-pressed='true'],
      .base[data-forced-colors] .zone-label[data-active] {
        background: Highlight;
        color: HighlightText;
        border-color: Highlight;
      }
      .base[data-forced-colors] .zone {
        border-inline: 1px solid CanvasText;
      }
      .base[data-forced-colors] .zone[data-tone='warning'] {
        background: repeating-linear-gradient(
          45deg,
          transparent 0 4px,
          CanvasText 4px 5px
        );
      }
      .base[data-forced-colors] .zone[data-tone='danger'] {
        background: repeating-linear-gradient(
          -45deg,
          transparent 0 3px,
          CanvasText 3px 5px
        );
      }
      .base[data-forced-colors] .zone[data-tone='success'] {
        background: repeating-linear-gradient(
          90deg,
          transparent 0 5px,
          Highlight 5px 6px
        );
      }
      .base[data-forced-colors] .mark,
      .base[data-forced-colors] .marker-pin,
      .base[data-forced-colors] .tick-line {
        background: CanvasText;
        border-color: CanvasText;
      }
      .base[data-forced-colors] .marker[data-kind='recommended'] .marker-pin {
        background: Highlight;
        border-color: Highlight;
      }
      .base[data-forced-colors][data-disabled] {
        opacity: 1;
      }
      .base[data-forced-colors][data-disabled] .fill,
      .base[data-forced-colors][data-disabled] .thumb {
        border-color: GrayText;
        background: GrayText;
      }
      .base[data-forced-colors][data-disabled] .label,
      .base[data-forced-colors][data-disabled] .value,
      .base[data-forced-colors][data-disabled] .step-btn {
        color: GrayText;
        border-color: GrayText;
      }
      @media (forced-colors: active) {
        .base:not([data-forced-colors-mode='none']) .rail {
          background: Canvas;
          border: 1px solid CanvasText;
        }
        .base:not([data-forced-colors-mode='none']) .fill {
          background: Highlight;
        }
        .base:not([data-forced-colors-mode='none']) .thumb {
          background: Canvas;
          border: 2px solid Highlight;
        }
        .base:not([data-forced-colors-mode='none']) .thumb:focus-visible,
        .base:not([data-forced-colors-mode='none'])[data-focused] .thumb:focus {
          outline: 2px solid Highlight;
          outline-offset: 2px;
        }
        .base:not([data-forced-colors-mode='none']) .bubble,
        .base:not([data-forced-colors-mode='none']) .step-hint,
        .base:not([data-forced-colors-mode='none']) .keymap-panel,
        .base:not([data-forced-colors-mode='none']) .keymap-key,
        .base:not([data-forced-colors-mode='none']) .popover-panel,
        .base:not([data-forced-colors-mode='none']) .step-btn,
        .base:not([data-forced-colors-mode='none']) .icon-btn,
        .base:not([data-forced-colors-mode='none']) .action-btn,
        .base:not([data-forced-colors-mode='none']) .preset-btn,
        .base:not([data-forced-colors-mode='none']) .rating-stop,
        .base:not([data-forced-colors-mode='none']) .speed-btn,
        .base:not([data-forced-colors-mode='none']) .zone-label,
        .base:not([data-forced-colors-mode='none']) .validation-error,
        .base:not([data-forced-colors-mode='none']) .warning-row {
          background: Canvas;
          color: CanvasText;
          border: 1px solid CanvasText;
        }
        .base:not([data-forced-colors-mode='none']) .preset-btn[data-active],
        .base:not([data-forced-colors-mode='none']) .rating-stop[data-active],
        .base:not([data-forced-colors-mode='none']) .speed-btn[data-active],
        .base:not([data-forced-colors-mode='none']) .icon-btn[aria-pressed='true'],
        .base:not([data-forced-colors-mode='none']) .zone-label[data-active] {
          background: Highlight;
          color: HighlightText;
          border-color: Highlight;
        }
        .base:not([data-forced-colors-mode='none']) .zone {
          border-inline: 1px solid CanvasText;
        }
        .base:not([data-forced-colors-mode='none']) .zone[data-tone='warning'] {
          background: repeating-linear-gradient(
            45deg,
            transparent 0 4px,
            CanvasText 4px 5px
          );
        }
        .base:not([data-forced-colors-mode='none']) .zone[data-tone='danger'] {
          background: repeating-linear-gradient(
            -45deg,
            transparent 0 3px,
            CanvasText 3px 5px
          );
        }
        .base:not([data-forced-colors-mode='none']) .zone[data-tone='success'] {
          background: repeating-linear-gradient(
            90deg,
            transparent 0 5px,
            Highlight 5px 6px
          );
        }
        .base:not([data-forced-colors-mode='none']) .mark,
        .base:not([data-forced-colors-mode='none']) .marker-pin,
        .base:not([data-forced-colors-mode='none']) .tick-line {
          background: CanvasText;
          border-color: CanvasText;
        }
        .base:not([data-forced-colors-mode='none']) .marker[data-kind='recommended'] .marker-pin {
          background: Highlight;
          border-color: Highlight;
        }
        .base:not([data-forced-colors-mode='none'])[data-disabled] {
          opacity: 1;
        }
        .base:not([data-forced-colors-mode='none'])[data-disabled] .fill,
        .base:not([data-forced-colors-mode='none'])[data-disabled] .thumb {
          border-color: GrayText;
          background: GrayText;
        }
      }
    `,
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
  declare private dragging: boolean;
  declare private hovering: boolean;
  declare private pressed: boolean;
  declare private focused: boolean;
  declare private jumping: boolean;
  declare private holding: boolean;
  declare private activeStepMode: 'normal' | 'fine' | 'coarse';
  declare private trackWidth: number;
  declare private containerWidth: number;
  declare private stamp: number;
  declare private submitting: boolean;
  declare private debouncing: boolean;
  declare private validating: boolean;
  declare private validationShown: boolean;
  declare private warningConfirmed: boolean;
  declare private submitStatus: 'idle' | 'pending' | 'success' | 'error';
  declare private submitMessage: string;
  declare private linkMessage: string;
  declare private internalPending: boolean;
  declare private pendingTargetRaw: number | null;
  declare private confirmedRaw: number | null;
  declare private deviceErrorText: string;
  declare private scheduleActive: boolean;
  declare private scheduleRemainingMs: number;
  declare private scheduleTotalMs: number;
  declare private scheduleLabel: string;
  declare private scheduleReturnExternal: number | string | Date | null;
  declare private scrubHoverRaw: number | null;
  declare private speedPaused: boolean;
  declare private reducedMotion: boolean;
  declare private hydrated: boolean;
  declare private mediaBuffered: readonly WarSliderBufferedRange[] | null;
  declare private tooltipDismissed: boolean;
  declare private tooltipPinnedByKey: boolean;
  declare private hoveringTooltip: boolean;
  declare private forcedColorsMedia: boolean;
  declare private slottedLabel: boolean;
  declare private slottedLabelText: string;
  declare private slottedHeader: boolean;
  declare private slottedHeaderText: string;
  declare private slottedTooltip: boolean;
  declare private slottedEmpty: boolean;
  declare private focusVisible: boolean;
  declare private visibleInViewport: boolean;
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
  private dragChanged = false;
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
  private keyRepeating = false;
  private keyRepeatStartRaw = 0;
  private keyRepeatStartExternal: number | string | Date = 0;
  private keyRepeatChanged = false;
  private repeatDelayTimer: number | null = null;
  private repeatIntervalTimer: number | null = null;
  private buttonActiveDir: -1 | 1 | null = null;
  private buttonStartRaw = 0;
  private buttonStartExternal: number | string | Date = 0;
  private buttonChanged = false;
  private buttonPointerHandled = false;
  private holdTimer: number | null = null;
  private holdStartedAt = 0;
  private holdStartRaw = 0;
  private holdStartExternal: number | string | Date = 0;
  private holdSource: 'pointer' | 'keyboard' | null = null;
  private holdPointerId: number | null = null;
  private holdLastMilestone = 0;
  private lastFeedbackAt = 0;
  private audioCtx: AudioContext | null = null;
  private syncing = false;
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
  private popoverOutsideBound = false;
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
  private keyReleasePending = false;
  private keyReleaseStartRaw = 0;
  private keyReleaseStartExternal: number | string | Date = 0;
  private registeredLinkGroup = '';
  private registeredLinkRoot: Node | null = null;
  private rebalancing = false;
  private submitToken = 0;
  private restoredPersistKey = '';
  private lastWarnActive = false;
  private boundMediaEl: HTMLMediaElement | null = null;
  private mediaSyncing = false;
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
  private scheduleAutoStarted = false;
  private lastNonZeroSpeed = 1;
  private ssrHydrateMatched = true;
  private ssrHydrateNotified = false;
  private readonly pendingStatusId = `war-slider-pending-${this.uid}`;
  private readonly scheduleStatusId = `war-slider-schedule-${this.uid}`;
  private readonly descriptionId = `war-slider-desc-${this.uid}`;
  private readonly textAlternativeId = `war-slider-alt-${this.uid}`;
  private readonly tooltipId = `war-slider-tooltip-${this.uid}`;
  private readonly keymapId = `war-slider-keymap-${this.uid}`;
  private readonly headerId = `war-slider-header-${this.uid}`;
  private readonly emptyId = `war-slider-empty-${this.uid}`;
  private themeApplied = false;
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
  private readonly onHostPointerEnter = (): void => {
    if (!this.hovering) {
      this.hovering = true;
      this.syncHostAttrs();
    }
  };
  private readonly onHostPointerLeave = (): void => {
    if (this.hovering) {
      this.hovering = false;
      this.syncHostAttrs();
    }
  };
  private readonly onHostFocusIn = (e: FocusEvent): void => {
    const related = e.relatedTarget;
    if (
      related instanceof HTMLElement &&
      related !== this &&
      !this.contains(related)
    ) {
      this.previousFocusTarget = related;
    }
    if (!this.focused) {
      this.focused = true;
      this.syncHostAttrs();
    }
  };
  private readonly onHostFocusOut = (e: FocusEvent): void => {
    const next = e.relatedTarget as Node | null;
    if (
      next &&
      (this.contains(next) ||
        this.shadowRoot?.contains(next) ||
        this.portalHostEl?.contains(next) ||
        this.portalShadowRoot?.contains(next))
    ) {
      return;
    }
    this.focused = false;
    this.focusVisible = false;
    this.syncHostAttrs();
  };
  private missingLabelWarned = false;
  private hadShadowFocusBeforeUpdate = false;
  private announceQueue: WarSliderAnnouncementEntry[] = [];
  private announceBurstTimer: number | null = null;
  private changeBaselineRaw = 0;
  private changeUpdateCount = 0;
  private changeInitialized = false;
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
  private hostListenersAttached = false;
  private destroyed = false;
  private visibilityListenerBound = false;
  private readonly onDocumentVisibilityChange = (): void => {
    if (
      typeof document !== 'undefined' &&
      !document.hidden &&
      !this.paused &&
      this.pendingIncrementalPatch
    ) {
      const pending = this.pendingIncrementalPatch;
      this.pendingIncrementalPatch = null;
      this.applyIncrementalUpdate(pending);
    }
  };
  private readonly dataSummaryId = `war-slider-data-summary-${this.uid}`;
  private readonly diagnosticsId = `war-slider-diagnostics-${this.uid}`;
  private reducedMotionMq: MediaQueryList | null = null;
  private forcedColorsMq: MediaQueryList | null = null;
  private readonly onReducedMotionChange = (e: MediaQueryListEvent): void => {
    this.reducedMotion = e.matches;
  };
  private readonly onForcedColorsChange = (e: MediaQueryListEvent): void => {
    this.forcedColorsMedia = e.matches;
  };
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
    this.dragging = false;
    this.hovering = false;
    this.pressed = false;
    this.focused = false;
    this.jumping = false;
    this.holding = false;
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
    this.submitting = false;
    this.debouncing = false;
    this.validating = false;
    this.validationShown = false;
    this.warningConfirmed = false;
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
    this.internalPending = false;
    this.pendingTargetRaw = null;
    this.confirmedRaw = null;
    this.deviceErrorText = '';
    this.scheduleActive = false;
    this.scheduleRemainingMs = 0;
    this.scheduleTotalMs = 0;
    this.scheduleLabel = '';
    this.scheduleReturnExternal = null;
    this.scrubHoverRaw = null;
    this.speedPaused = false;
    this.reducedMotion = false;
    this.hydrated = false;
    this.mediaBuffered = null;
    this.tooltipDismissed = false;
    this.tooltipPinnedByKey = false;
    this.hoveringTooltip = false;
    this.forcedColorsMedia = false;
    this.slottedLabel = false;
    this.slottedLabelText = '';
    this.slottedHeader = false;
    this.slottedHeaderText = '';
    this.slottedTooltip = false;
    this.slottedEmpty = false;
    this.focusVisible = false;
    this.visibleInViewport = true;
    this.lazyFeatureLoading = null;
    this.lazyFeatureStatusStamp = 0;
    this.boundaryErrorState = null;
    this.diagnosticsNonce = 0;
    this.sizeTier = 'full';
    this.invalidDataHint = '';
  }

  /** @private Compatibility alias for `emptyMessage` without colliding with `slot="empty"` in Blazor wrappers. */
  get emptyContent(): string {
    return this.emptyMessage || this.emptyText;
  }

  /** @private */
  set emptyContent(value: string) {
    this.emptyMessage = typeof value === 'string' ? value : '';
  }

  private now(): number {
    if (this.clock && typeof this.clock.now === 'function') {
      try {
        const val = this.clock.now();
        if (Number.isFinite(val)) return val;
      } catch {
        // Fallback to Date.now().
      }
    }
    return Date.now();
  }

  private scheduleTimeout(cb: () => void, ms: number): number {
    if (this.clock && typeof this.clock.setTimeout === 'function') {
      return Number(this.clock.setTimeout(cb, ms));
    }
    return globalThis.setTimeout(cb, ms);
  }

  private clearScheduledTimeout(id: number | null): void {
    if (id === null) return;
    if (this.clock && typeof this.clock.clearTimeout === 'function') {
      this.clock.clearTimeout(id);
      return;
    }
    globalThis.clearTimeout(id);
  }

  private scheduleIntervalTimer(cb: () => void, ms: number): number {
    if (this.clock && typeof this.clock.setInterval === 'function') {
      return Number(this.clock.setInterval(cb, ms));
    }
    return globalThis.setInterval(cb, ms);
  }

  private clearScheduledInterval(id: number | null): void {
    if (id === null) return;
    if (this.clock && typeof this.clock.clearInterval === 'function') {
      this.clock.clearInterval(id);
      return;
    }
    globalThis.clearInterval(id);
  }

  /** True after the value has changed away from its initial/default state. */
  get dirty(): boolean {
    return this.isDirty;
  }

  /** True after the control has been focused and blurred (or explicitly marked touched). */
  get touched(): boolean {
    return this.isTouched;
  }

  /** True when the value has not been modified from its initial/default state. */
  get pristine(): boolean {
    return !this.isDirty;
  }

  /** True when the control has not yet been visited/blurred. */
  get untouched(): boolean {
    return !this.isTouched;
  }

  /** Associated `<form>` element via `ElementInternals`, `form` attribute, or DOM ancestry. */
  get form(): HTMLFormElement | null {
    if (this.internals?.form) return this.internals.form;
    const formAttr = this.getAttribute('form')?.trim();
    if (formAttr) {
      const root = this.getRootNode();
      const target =
        root instanceof ShadowRoot || root instanceof Document
          ? root.getElementById(formAttr)
          : this.ownerDocument?.getElementById(formAttr);
      if (target instanceof HTMLFormElement) return target;
    }
    return this.closest('form');
  }

  /** Constraint validation state exposed via `ElementInternals`. */
  get validity(): ValidityState | undefined {
    return this.internals?.validity;
  }

  /** Active constraint validation message. */
  get validationMessage(): string {
    return (
      this.internals?.validationMessage ||
      this.activeErrorMessages[0] ||
      ''
    );
  }

  /** Whether this control participates in constraint validation. */
  get willValidate(): boolean {
    if (this.disabled || this.readOnly) return false;
    return this.internals?.willValidate ?? true;
  }

  /** Current list of validation error messages (from required, custom error, and validators). */
  get validationErrors(): readonly string[] {
    return this.activeErrorMessages.slice();
  }

  /** Current list of non-blocking warning messages. */
  get validationWarnings(): readonly string[] {
    return this.activeWarningMessages.slice();
  }

  /** True when saving, loading, debouncing, or explicitly marked busy. */
  get isBusy(): boolean {
    return this.busy || this.loading || this.submitting || this.debouncing;
  }

  /** Current interaction states (`hover`, `pressed`, `focused`, `dragging`). */
  get states(): WarSliderInteractionStates {
    return {
      hover: this.hovering,
      pressed: this.pressed,
      focused: this.focused,
      dragging: this.dragging,
    };
  }

  /** Active BCP 47 locale for formatting and localized messages. */
  get resolvedLocale(): string {
    if (this.fixedLocale && this.fixedLocale.trim()) {
      return resolveLocale(this.fixedLocale.trim(), '', []);
    }
    return resolveLocale(this.locale, '', [
      WarUIConfig.get().locale ?? '',
      closestAttribute(this, 'lang') ?? '',
    ]);
  }

  /** Effective writing direction (`ltr` or `rtl`). */
  get resolvedDirection(): 'ltr' | 'rtl' {
    const own = this.getAttribute('dir')?.trim().toLowerCase();
    if (own === 'ltr' || own === 'rtl') return own;
    if (this.pseudoLocale === true || this.pseudoLocale === 'rtl' || this.pseudoLocale === 'bidi') {
      return 'rtl';
    }
    if (own === 'auto') {
      const fromLocale = resolveDirection(this.resolvedLocale, 'auto');
      if (this.locale?.trim() || closestAttribute(this, 'lang')) {
        return fromLocale;
      }
      const detected = detectDirection(this.label || this.slottedLabelText || '');
      return detected ?? fromLocale;
    }
    const inherited = closestAttribute(
      this,
      'dir',
      (val) => val === 'ltr' || val === 'rtl',
      false,
    );
    if (inherited === 'ltr' || inherited === 'rtl') return inherited;
    return resolveDirection(this.resolvedLocale, 'auto');
  }

  private get effectiveWritingMode(): WarSliderWritingMode {
    if (
      this.writingMode === 'vertical-rl' ||
      this.writingMode === 'vertical-lr' ||
      this.writingMode === 'sideways-rl' ||
      this.writingMode === 'sideways-lr'
    ) {
      return this.writingMode;
    }
    return 'horizontal-tb';
  }

  private get effectiveBidi(): WarSliderBidiMode {
    if (
      this.bidi === 'isolate' ||
      this.bidi === 'plaintext' ||
      this.bidi === 'off'
    ) {
      return this.bidi;
    }
    return 'auto';
  }

  private get effectiveAxis(): 'none' | 'number' | 'date' | 'time' | 'datetime' {
    if (
      this.axis === 'number' ||
      this.axis === 'date' ||
      this.axis === 'time' ||
      this.axis === 'datetime'
    ) {
      return this.axis;
    }
    return 'none';
  }

  private get effectiveType(): 'number' | 'date' | 'time' | 'duration' {
    if (
      this.type === 'date' ||
      this.type === 'time' ||
      this.type === 'duration'
    ) {
      return this.type;
    }
    if (this.effectiveAxis === 'time') return 'time';
    if (this.effectiveAxis === 'date' || this.effectiveAxis === 'datetime') {
      return 'date';
    }
    return 'number';
  }

  private get effectiveScale(): 'linear' | 'log' | 'power' | 'custom' {
    if (
      this.scale === 'log' ||
      this.scale === 'power' ||
      this.scale === 'custom'
    ) {
      return this.scale;
    }
    return 'linear';
  }

  private get effectiveNotation():
    | 'standard'
    | 'compact'
    | 'scientific'
    | 'engineering' {
    if (
      this.notation === 'compact' ||
      this.notation === 'scientific' ||
      this.notation === 'engineering'
    ) {
      return this.notation;
    }
    return 'standard';
  }

  private get effectiveFill(): 'start' | 'origin' | 'none' {
    if (this.fill === 'origin' || this.fill === 'none') return this.fill;
    return 'start';
  }

  private get effectiveGradient():
    | 'none'
    | 'temperature'
    | 'spectrum'
    | 'semantic'
    | 'accent' {
    if (
      this.gradient === 'temperature' ||
      this.gradient === 'spectrum' ||
      this.gradient === 'semantic' ||
      this.gradient === 'accent'
    ) {
      return this.gradient;
    }
    return 'none';
  }

  private get effectiveTooltipMode(): 'auto' | 'always' | 'never' {
    if (
      this.tooltip === 'auto' ||
      this.tooltip === 'always' ||
      this.tooltip === 'never'
    ) {
      return this.tooltip;
    }
    if (
      this.valueBubble === 'always' ||
      this.valueBubble === 'never' ||
      this.valueBubble === 'auto'
    ) {
      return this.valueBubble;
    }
    return 'auto';
  }

  private get normalizedStops(): NormalizedSliderStop[] {
    const base = normalizeStops(this.stops, this.labelField, this.valueField);
    if (!this.collator || base.length <= 1) return base;
    const opts = typeof this.collator === 'object' ? this.collator : undefined;
    const desc = this.collator === 'desc';
    const sorted = [...base].sort((a, b) => {
      const cmp = compareSliderLabels(a.label, b.label, this.resolvedLocale, opts);
      return desc ? -cmp : cmp;
    });
    return sorted.map((stop, index) => ({ ...stop, index }));
  }

  private get effectivePresets(): WarSliderPreset[] {
    const list = this.presets ? [...this.presets] : [];
    if (!this.collator || list.length <= 1) return list;
    const opts = typeof this.collator === 'object' ? this.collator : undefined;
    const desc = this.collator === 'desc';
    return list.sort((a, b) => {
      const cmp = compareSliderLabels(a.label, b.label, this.resolvedLocale, opts);
      return desc ? -cmp : cmp;
    });
  }

  private get effectiveVolumeCurve(): WarSliderVolumeCurve {
    if (this.volumeCurve === 'linear' || this.volumeCurve === 'logarithmic') {
      return this.volumeCurve;
    }
    return 'perceptual';
  }

  private get effectiveSpeedConfig(): {
    enabled: boolean;
    presets: readonly WarSliderSpeedPreset[];
    defaultSpeed: number;
    allowPause: boolean;
    respectReducedMotion: boolean;
  } {
    if (!this.speed) {
      return {
        enabled: false,
        presets: [],
        defaultSpeed: 1,
        allowPause: false,
        respectReducedMotion: true,
      };
    }
    const cfg =
      typeof this.speed === 'object' ? this.speed : {};
    const allowPause = cfg.allowPause !== false;
    const basePresets =
      Array.isArray(cfg.presets) && cfg.presets.length > 0
        ? cfg.presets
        : DEFAULT_SPEED_PRESETS;
    const defaultSpeed =
      typeof cfg.defaultSpeed === 'number' && Number.isFinite(cfg.defaultSpeed)
        ? cfg.defaultSpeed
        : 1;
    return {
      enabled: true,
      presets: basePresets,
      defaultSpeed,
      allowPause,
      respectReducedMotion: cfg.respectReducedMotion !== false,
    };
  }

  private get normalizedRatingStops(): WarSliderRatingStop[] {
    if (!this.rating) return [];
    if (Array.isArray(this.rating)) {
      return (this.rating as readonly WarSliderRatingStop[])
        .filter((s) => s && typeof s === 'object' && Number.isFinite(s.value))
        .map((s, idx) => ({
          value: Number(s.value),
          label: String(s.label ?? s.value),
          emoji: s.emoji ?? DEFAULT_RATING_EMOJI[idx],
        }));
    }
    const labels = [
      this.message('sliderRatingVeryDissatisfied'),
      this.message('sliderRatingDissatisfied'),
      this.message('sliderRatingNeutral'),
      this.message('sliderRatingSatisfied'),
      this.message('sliderRatingVerySatisfied'),
    ];
    return labels.map((label, idx) => ({
      value: idx + 1,
      label,
      emoji: DEFAULT_RATING_EMOJI[idx],
    }));
  }

  private get isNeutralUntouched(): boolean {
    return (
      this.neutralStart &&
      !this.hasExplicitValue &&
      (this.value === null || this.value === undefined || this.value === '')
    );
  }

  private get effectivePreviewEffect(): WarSliderPreviewEffect | null {
    if (!this.preview) return null;
    if (isPreviewEffectMode(this.preview)) {
      return { mode: this.preview };
    }
    if (
      typeof this.preview === 'object' &&
      !Array.isArray(this.preview) &&
      isPreviewEffectMode((this.preview as WarSliderPreviewEffect).mode)
    ) {
      return this.preview as WarSliderPreviewEffect;
    }
    return null;
  }

  private get normalizedBuffered(): WarSliderBufferedRange[] {
    const { min, max } = this.bounds;
    const source = this.buffered !== null ? this.buffered : this.mediaBuffered;
    return normalizeBufferedRanges(source, min, max);
  }

  private get normalizedChapters(): WarSliderChapter[] {
    const { min, max } = this.bounds;
    return normalizeChapters(this.chapters, min, max);
  }

  private get isPendingState(): boolean {
    return this.pending || this.internalPending;
  }

  private get bounds() {
    if (
      this.normalizedStops.length === 0 &&
      this.effectiveType === 'number'
    ) {
      const hasMin = this.min !== null && this.min !== undefined && this.min !== '';
      const hasMax = this.max !== null && this.max !== undefined && this.max !== '';
      if (
        this.seek &&
        this.boundMediaEl &&
        Number.isFinite(this.boundMediaEl.duration) &&
        this.boundMediaEl.duration > 0 &&
        !hasMax
      ) {
        const minVal = hasMin ? Number(this.min) : 0;
        const safeMin = Number.isFinite(minVal) ? minVal : 0;
        return {
          min: safeMin,
          max: Math.max(safeMin + 1, this.boundMediaEl.duration),
        };
      }
      if (!hasMin && !hasMax) {
        if (this.zoom) return { min: 25, max: 400 };
        if (this.rating) {
          const count = Array.isArray(this.rating) ? this.rating.length : 5;
          return { min: 1, max: Math.max(2, count) };
        }
        if (this.speed) {
          return {
            min: this.effectiveSpeedConfig.allowPause ? 0 : 0.25,
            max: 2,
          };
        }
      }
    }
    return resolveBounds(
      this.min,
      this.max,
      this.effectiveType,
      this.normalizedStops.length,
    );
  }

  private get normalizedMarks(): NormalizedSliderMark[] {
    const { min, max } = this.bounds;
    return normalizeMarks(
      this.marks,
      (input) => this.parseExternalInput(input)?.raw ?? null,
      min,
      max,
    );
  }

  private get normalizedZones(): NormalizedSliderZone[] {
    const { min, max } = this.bounds;
    return normalizeZones(
      this.zones,
      (input) => this.parseExternalInput(input)?.raw ?? null,
      min,
      max,
    );
  }

  private get normalizedMarkers(): NormalizedSliderMarker[] {
    const { min, max } = this.bounds;
    return normalizeMarkers(
      this.markers,
      (input) => this.parseExternalInput(input)?.raw ?? null,
      min,
      max,
    );
  }

  private get activeZone(): NormalizedSliderZone | null {
    return findActiveZone(this.internalRaw, this.normalizedZones);
  }

  private get computedTicks(): WarSliderTick[] {
    const { min, max } = this.bounds;
    return computeTicks({
      ticks: this.ticks,
      minorTicks: this.minorTicks,
      min,
      max,
      step: this.effectiveStep,
      scale: this.effectiveScale,
      scaleExponent: this.scaleExponent,
      scaleFn: this.scaleFn,
      axis: this.effectiveAxis,
      type: this.effectiveType,
      locale: this.resolvedLocale,
      timeZone: this.timeZone,
      trackWidth: this.trackWidth,
      formatTick: (raw) => this.formatRawValue(raw, false),
      tickFormat: this.tickFormat,
    });
  }

  private get effectiveStep(): number {
    if (this.step === null && this.normalizedStops.length === 0) {
      if (this.speed) return 0.25;
      if (this.rating) return 1;
    }
    return resolveStep(
      this.step,
      this.effectiveType,
      this.normalizedStops.length,
    );
  }

  private get effectiveFineStep(): number {
    return resolveFineStep(
      this.fineStep,
      this.effectiveStep,
      this.effectiveType,
      this.normalizedStops.length,
    );
  }

  private get effectiveCoarseStep(): number {
    const { min, max } = this.bounds;
    return resolveCoarseStep(
      this.coarseStep,
      this.effectiveStep,
      max - min,
      this.normalizedStops.length,
    );
  }

  private get effectivePrecision(): number {
    return resolvePrecision(
      this.precision,
      this.effectiveStep,
      this.bounds.min,
      this.effectiveType,
    );
  }

  private get effectiveOrientation(): 'horizontal' | 'vertical' {
    return this.orientation === 'vertical' ? 'vertical' : 'horizontal';
  }

  private get effectiveSize(): 'sm' | 'md' | 'lg' {
    return this.size === 'sm' || this.size === 'lg' ? this.size : 'md';
  }

  private get effectiveDensity():
    | 'default'
    | 'compact'
    | 'comfortable'
    | 'spacious' {
    if (
      this.density === 'compact' ||
      this.density === 'comfortable' ||
      this.density === 'spacious'
    ) {
      return this.density;
    }
    const inherited = this.isConnected ? inheritedSliderDensity(this) : undefined;
    if (inherited) return inherited;
    const configured = WarUIConfig.get().density;
    if (
      configured === 'compact' ||
      configured === 'comfortable' ||
      configured === 'spacious'
    ) {
      return configured;
    }
    return 'default';
  }

  private get effectiveVariant(): 'filled' | 'outlined' | 'minimal' {
    return this.variant === 'outlined' || this.variant === 'minimal'
      ? this.variant
      : 'filled';
  }

  private get effectiveThumbShape():
    | 'circle'
    | 'square'
    | 'pill'
    | 'diamond'
    | 'bar' {
    if (
      this.thumbShape === 'square' ||
      this.thumbShape === 'pill' ||
      this.thumbShape === 'diamond' ||
      this.thumbShape === 'bar'
    ) {
      return this.thumbShape;
    }
    return 'circle';
  }

  private get effectiveLabelPosition(): 'top' | 'bottom' | 'start' | 'end' {
    if (
      this.labelPosition === 'bottom' ||
      this.labelPosition === 'start' ||
      this.labelPosition === 'end'
    ) {
      return this.labelPosition;
    }
    return 'top';
  }

  private get effectiveShape(): 'linear' | 'arc' | 'circle' {
    if (this.shape === 'arc' || this.shape === 'circle') return this.shape;
    return 'linear';
  }

  private get effectivePopoverPlacement(): 'bottom' | 'top' | 'start' | 'end' {
    if (
      this.popoverPlacement === 'top' ||
      this.popoverPlacement === 'start' ||
      this.popoverPlacement === 'end'
    ) {
      return this.popoverPlacement;
    }
    return 'bottom';
  }

  private get isInteractionLocked(): boolean {
    return (
      this.disabled ||
      this.readOnly ||
      this.loading ||
      this.busy ||
      this.submitting ||
      this.print
    );
  }

  private get effectiveSubmitAs(): 'string' | 'number' | 'percentage' | 'json' {
    if (
      this.submitAs === 'number' ||
      this.submitAs === 'percentage' ||
      this.submitAs === 'json'
    ) {
      return this.submitAs;
    }
    return 'string';
  }

  private get effectiveValidateOn():
    | 'blur'
    | 'change'
    | 'input'
    | 'submit'
    | 'always' {
    if (
      this.validateOn === 'change' ||
      this.validateOn === 'input' ||
      this.validateOn === 'submit' ||
      this.validateOn === 'always'
    ) {
      return this.validateOn;
    }
    return 'blur';
  }

  private get effectiveCommitOn(): 'change' | 'release' | 'immediate' {
    if (this.commitOn === 'release' || this.commitOn === 'immediate') {
      return this.commitOn;
    }
    return 'change';
  }

  private get isValueMissing(): boolean {
    if (!this.required || this.disabled) return false;
    return (
      !this.hasExplicitValue &&
      (this.defaultValue === null ||
        this.defaultValue === undefined ||
        this.defaultValue === '') &&
      (this.value === null || this.value === undefined || this.value === '')
    );
  }

  private get activeErrorMessages(): string[] {
    const errors: string[] = [];
    if (this.error.trim()) {
      errors.push(this.error.trim());
    }
    if (this.customValidityMessage.trim()) {
      errors.push(this.customValidityMessage.trim());
    }
    if (this.invalidDataHint) {
      errors.push(this.invalidDataHint);
    }
    if (this.isValueMissing) {
      errors.push(this.message('sliderRequired'));
    }
    for (const msg of this.validationErrorList) {
      if (msg && !errors.includes(msg)) errors.push(msg);
    }
    return errors;
  }

  private get activeWarningMessages(): string[] {
    const warnings: string[] = [];
    const evalWarn = evaluateWarnCondition(
      this.warn,
      this.getValue(),
      this.internalRaw,
      this.warnMessage.trim() || this.message('sliderWarningDefault'),
    );
    if (evalWarn.active && evalWarn.message) {
      warnings.push(evalWarn.message);
    }
    for (const msg of this.validationWarningList) {
      if (msg && !warnings.includes(msg)) warnings.push(msg);
    }
    return warnings;
  }

  private get shouldShowValidationErrors(): boolean {
    if (this.invalid || this.error.trim().length > 0) return true;
    if (this.validationShown) return true;
    const timing = this.effectiveValidateOn;
    if (timing === 'always') return true;
    if (timing === 'blur') return this.isTouched;
    if (timing === 'change') return this.isDirty;
    if (timing === 'input') return this.isDirty || this.hasExplicitValue;
    return false;
  }

  private get isCurrentlyInvalid(): boolean {
    if (this.disabled) return false;
    if (this.invalid || this.error.trim().length > 0 || Boolean(this.invalidDataHint)) {
      return true;
    }
    if (!this.shouldShowValidationErrors) return false;
    return this.activeErrorMessages.length > 0;
  }

  private get effectiveResizeMode(): WarSliderResizeMode {
    if (
      this.resizeMode === 'compact' ||
      this.resizeMode === 'minimal' ||
      this.resizeMode === 'full'
    ) {
      return this.resizeMode;
    }
    return 'auto';
  }

  private get effectiveSizeTier(): 'full' | 'compact' | 'minimal' {
    const mode = this.effectiveResizeMode;
    if (mode === 'minimal') return 'minimal';
    if (mode === 'compact') return 'compact';
    if (mode === 'full') return 'full';
    const width = this.containerWidth || this.trackWidth;
    const minSz =
      Number.isFinite(this.minSize) && this.minSize > 0 ? this.minSize : 160;
    const bp =
      Number.isFinite(this.compactBreakpoint) && this.compactBreakpoint > 0
        ? this.compactBreakpoint
        : 280;
    if (width > 0 && width <= minSz) return 'minimal';
    if (this.responsive && width > 0 && width < bp) return 'compact';
    return 'full';
  }

  private get isResponsiveCompact(): boolean {
    const tier = this.effectiveSizeTier;
    return tier === 'compact' || tier === 'minimal';
  }

  private get effectiveDisplayAs(): 'value' | 'percentage' | 'relative' {
    return this.displayAs === 'percentage' || this.displayAs === 'relative'
      ? this.displayAs
      : 'value';
  }

  private get effectiveTouchAction(): 'pan-y' | 'pan-x' | 'none' {
    if (
      this.touchAction === 'pan-y' ||
      this.touchAction === 'pan-x' ||
      this.touchAction === 'none'
    ) {
      return this.touchAction;
    }
    return this.effectiveOrientation === 'vertical' ? 'pan-x' : 'pan-y';
  }

  private get effectiveWheelModifier():
    | 'none'
    | 'shift'
    | 'alt'
    | 'ctrl'
    | 'meta' {
    if (
      this.wheelModifier === 'none' ||
      this.wheelModifier === 'shift' ||
      this.wheelModifier === 'alt' ||
      this.wheelModifier === 'ctrl' ||
      this.wheelModifier === 'meta'
    ) {
      return this.wheelModifier;
    }
    return 'shift';
  }

  /** True when horizontal visual progression goes from right to left. */
  private get isVisuallyReversed(): boolean {
    if (this.effectiveOrientation === 'vertical') {
      return this.reverse;
    }
    const rtl = this.resolvedDirection === 'rtl';
    return rtl !== this.reverse;
  }

  /** Registers custom messages globally for a locale on WarSlider. */
  static setMessages(
    locale: string,
    messages: Readonly<Record<string, unknown>>,
  ): Record<string, string[]> {
    return catalog.register(locale, messages);
  }

  /** Sets per-instance messages or registers messages for a specific locale, validating templates. */
  setMessages(
    messages: Readonly<Record<string, unknown>> | null,
    locale?: string,
  ): Record<string, string[]> {
    if (locale && locale.trim()) {
      const rejected = messages ? catalog.register(locale, messages) : {};
      this.requestUpdate();
      return rejected;
    }
    if (!messages) {
      this.messages = null;
      this.requestUpdate();
      return {};
    }
    const accepted: Record<
      string,
      | string
      | {
          type: 'plural' | 'select';
          argument: string;
          variants: Record<string, unknown>;
        }
    > = { ...(this.messages ?? {}) };
    const rejected: Record<string, string[]> = {};
    for (const [key, entry] of Object.entries(messages)) {
      const issues = validateSliderMessage(entry);
      if (issues.length > 0) {
        rejected[key] = issues;
      } else {
        accepted[key] = entry as (typeof accepted)[string];
      }
    }
    this.messages = accepted;
    this.requestUpdate();
    return rejected;
  }

  /** Returns the resolved locale, direction, calendar, numbering system, unit system, and week start. */
  getLocaleInfo(): WarSliderLocaleInfo {
    const locale = this.resolvedLocale;
    let resolvedCal = this.calendar.trim();
    let resolvedNs = this.numberingSystem.trim();
    if (!resolvedCal) {
      try {
        resolvedCal =
          new Intl.DateTimeFormat(locale).resolvedOptions().calendar || 'gregory';
      } catch {
        resolvedCal = 'gregory';
      }
    }
    if (!resolvedNs) {
      try {
        resolvedNs =
          new Intl.NumberFormat(locale).resolvedOptions().numberingSystem || 'latn';
      } catch {
        resolvedNs = 'latn';
      }
    }
    return {
      locale,
      direction: this.resolvedDirection,
      calendar: resolvedCal,
      numberingSystem: resolvedNs,
      unitSystem: resolveUnitSystem(this.unitSystem, locale),
      weekStart: getSliderWeekStart(locale),
    };
  }

  /** Returns the active unit conversion details when `unitSystem` converts `unit`. */
  getUnitConversionHint(): WarSliderUnitConversion {
    return convertSliderUnit(
      this.internalRaw,
      this.unit,
      this.unitSystem,
    );
  }

  private hasTranslatedMessage(key: string): boolean {
    const locale = this.resolvedLocale;
    if (this.messages && Object.hasOwn(this.messages, key)) return true;
    const global = WarUIConfig.get().i18n?.[key];
    if (typeof global === 'string' && global.length > 0) return true;
    if (new Intl.Locale(locale).language === 'en') return false;
    return catalog.has(key, locale);
  }

  private isPseudoActive(): boolean {
    return Boolean(this.pseudoLocale);
  }

  private formatVisualText(
    text: string,
    options: { translated?: boolean; abbreviate?: boolean } = {},
  ): string {
    if (!text) return text;
    let out = text;
    if (options.abbreviate && this.abbreviate) {
      const maxAbbr =
        typeof this.abbreviate === 'number' && this.abbreviate > 0
          ? this.abbreviate
          : 12;
      out = abbreviateSliderLabel(out, this.resolvedLocale, maxAbbr);
    }
    if (
      this.maxLabelLength !== null &&
      Number.isFinite(this.maxLabelLength) &&
      this.maxLabelLength > 0
    ) {
      out = truncateBidiMiddle(out, this.maxLabelLength, this.resolvedLocale);
    }
    if (this.isPseudoActive()) {
      const mode = this.pseudoLocale;
      out = pseudoLocalizeText(out, {
        expand: mode !== 'accent',
        accent: mode !== 'rtl',
        markUntranslated: true,
        translated: Boolean(options.translated),
      });
    }
    return out;
  }

  private visualMessage(
    key: string,
    values: Readonly<Record<string, string | number>> = {},
  ): string {
    const raw = this.message(key, values);
    if (!this.isPseudoActive()) return raw;
    return this.formatVisualText(raw, {
      translated: this.hasTranslatedMessage(key),
    });
  }

  private renderBidi(rawText: string, displayText = rawText) {
    if (!this.isolate || this.effectiveBidi === 'off') {
      return displayText;
    }
    const dir =
      this.effectiveBidi === 'plaintext'
        ? 'auto'
        : (detectDirection(rawText) ?? 'auto');
    return html`<bdi class="bidi-isolate" dir=${dir}>${displayText}</bdi>`;
  }

  private message(
    key: string,
    values: Readonly<Record<string, string | number>> = {},
  ): string {
    const locale = this.resolvedLocale;
    const ownMsg =
      this.messages && Object.hasOwn(this.messages, key)
        ? this.messages[key]
        : undefined;
    if (ownMsg !== undefined) {
      const issues = validateSliderMessage(ownMsg);
      if (issues.length === 0) {
        return formatSliderMessage(
          ownMsg,
          locale,
          values,
          this.pluralRules,
          this.numberingSystem,
        );
      }
    }
    const global = WarUIConfig.get().i18n?.[key];
    if (typeof global === 'string' && global) {
      return formatMessage(global, locale, values);
    }
    return catalog.format(key, locale, values);
  }

  private syncCatalog(): void {
    const locale = this.resolvedLocale;
    if (locale === this.loadedLocale) return;
    this.loadedLocale = locale;
    const lang = (() => {
      try {
        return new Intl.Locale(locale).language;
      } catch {
        return 'en';
      }
    })();
    const extraLoader = SLIDER_LOCALE_LOADERS[lang];
    const extraPromise =
      extraLoader && !catalog.has('sliderField', locale)
        ? extraLoader().then((pack) => {
            if (!catalog.has('sliderField', locale)) {
              catalog.register(lang, pack);
            }
          })
        : Promise.resolve();
    void Promise.all([catalog.load(locale), extraPromise]).then(
      () => {
        if (this.isConnected && this.loadedLocale === locale) {
          this.requestUpdate();
        }
      },
      () => {
        // English fallback stays available.
      },
    );
  }

  /** Resolves an external input (number, string, Date, or stop key) to a numeric model value. */
  private parseExternalInput(
    input: number | string | Date | null | undefined,
  ): { raw: number; kind: ValueKind } | null {
    const stops = this.normalizedStops;
    if (stops.length > 0) {
      if (input === null || input === undefined || input === '') return null;
      const byKey = stops.findIndex(
        (s) => s.key === input || String(s.key) === String(input),
      );
      if (byKey !== -1) return { raw: byKey, kind: 'stop' };
      const byLabel = stops.findIndex((s) => s.label === String(input));
      if (byLabel !== -1) return { raw: byLabel, kind: 'stop' };
      const asNum = Number(input);
      if (Number.isFinite(asNum)) return { raw: asNum, kind: 'stop' };
      return null;
    }

    const parsed = parseTypedValue(input, this.effectiveType);
    if (parsed === null) return null;

    let kind: ValueKind = 'number';
    if (this.effectiveType === 'date') {
      if (input instanceof Date) kind = 'date-object';
      else if (typeof input === 'string' && !/^-?\d+(\.\d+)?$/.test(input.trim()))
        kind = 'date-iso';
    } else if (this.effectiveType === 'time') {
      if (typeof input === 'string' && input.includes(':'))
        kind = 'time-string';
    }
    return { raw: parsed, kind };
  }

  /** Converts an internal numeric value back to the caller's preserved external type. */
  private toExternalValue(raw: number): number | string | Date {
    const stops = this.normalizedStops;
    if (stops.length > 0) {
      const idx = Math.min(stops.length - 1, Math.max(0, Math.round(raw)));
      return stops[idx]?.key ?? idx;
    }
    if (this.effectiveType === 'date') {
      if (this.valueKind === 'date-object') return new Date(raw);
      if (this.valueKind === 'date-iso') {
        return new Date(raw).toISOString().slice(0, 10);
      }
    }
    if (this.effectiveType === 'time' && this.valueKind === 'time-string') {
      return formatTimeString(raw);
    }
    return raw;
  }

  /** Computes the clamped, snapped default numeric value. */
  private resolveDefaultRaw(): number {
    const { min, max } = this.bounds;
    const step = this.effectiveStep;
    const precision = this.effectivePrecision;
    const parsed = this.parseExternalInput(this.defaultValue);
    if (parsed !== null) {
      return snapAndClamp(parsed.raw, min, max, step, precision).value;
    }
    if (this.zoom) {
      const z = min <= 100 && max >= 100 ? 100 : min;
      return snapAndClamp(z, min, max, step, precision).value;
    }
    if (this.speed) {
      const def = this.effectiveSpeedConfig.defaultSpeed;
      return snapAndClamp(def, min, max, step, precision).value;
    }
    if (this.neutralStart) {
      return snapAndClamp((min + max) / 2, min, max, step, precision).value;
    }
    return snapAndClamp(min, min, max, step, precision).value;
  }

  /** Current external value (number, stop key, Date, or time string). */
  getValue(): number | string | Date {
    return this.toExternalValue(this.internalRaw);
  }

  /** Current numeric model value. */
  getRawValue(): number {
    return this.internalRaw;
  }

  /** Resolved default value in the slider's external representation. */
  getDefaultValue(): number | string | Date {
    return this.toExternalValue(this.resolveDefaultRaw());
  }

  private formatRawValue(rawValue: number, spoken = false): string {
    if (
      this.seek &&
      !this.format &&
      this.effectiveType === 'number' &&
      this.normalizedStops.length === 0
    ) {
      const { max } = this.bounds;
      if (this.liveStream && Math.abs(rawValue - max) < 1e-6) {
        return this.message('sliderLive');
      }
      return formatMediaTime(rawValue);
    }
    if (
      this.speed &&
      !this.format &&
      this.effectiveType === 'number' &&
      this.normalizedStops.length === 0
    ) {
      return formatSpeedValue(
        this.speedPaused ? 0 : rawValue,
        this.message('sliderSpeedPaused'),
      );
    }
    if (
      this.rating &&
      !this.format &&
      this.effectiveType === 'number' &&
      this.normalizedStops.length === 0
    ) {
      if (this.isNeutralUntouched) {
        return this.message('sliderRatingUnselected');
      }
      const stop = this.normalizedRatingStops.find(
        (s) => Math.abs(s.value - rawValue) < 1e-6,
      );
      if (stop) {
        return spoken ? `${stop.value}, ${stop.label}` : stop.label;
      }
    }
    const { min, max } = this.bounds;
    const base =
      this.relativeBase !== null && Number.isFinite(this.relativeBase)
        ? this.relativeBase
        : this.defaultValue !== null
          ? this.resolveDefaultRaw()
          : 0;
    if (typeof this.format === 'function') {
      try {
        const arg = this.effectiveType === 'date' ? new Date(rawValue) : rawValue;
        const customRes = this.format(arg, this.resolvedLocale);
        if (typeof customRes === 'string' && customRes.length > 0) {
          this.lastGoodFormatted = customRes;
          return customRes;
        }
      } catch (err) {
        this.captureBoundaryError('formatter', err);
        if (this.lastGoodFormatted) {
          return this.lastGoodFormatted;
        }
      }
    }
    const out = formatSliderValue({
      rawValue,
      min,
      max,
      type: this.effectiveType,
      displayAs: this.effectiveDisplayAs,
      relativeBase: base,
      precision: this.effectivePrecision,
      precisionExplicit: this.precision !== null,
      locale: this.resolvedLocale,
      timeZone: this.timeZone,
      format: typeof this.format === 'function' ? null : this.format,
      numberFormat: this.numberFormat,
      dateFormat: this.dateFormat,
      calendar: this.calendar,
      numberingSystem: this.numberingSystem,
      unit: this.unit,
      unitSystem: this.unitSystem,
      abbreviate: this.abbreviate,
      currency: this.currency,
      notation: this.effectiveNotation,
      axis: this.effectiveAxis,
      stops: this.normalizedStops,
      spoken,
      nowMs: this.now(),
      durationUnit: (unit, count) => {
        const key =
          unit === 'hour'
            ? count === 1
              ? 'sliderHour'
              : 'sliderHours'
            : unit === 'minute'
              ? count === 1
                ? 'sliderMinute'
                : 'sliderMinutes'
              : count === 1
                ? 'sliderSecond'
                : 'sliderSeconds';
        return this.message(key, { count });
      },
    });
    if (!spoken) {
      this.lastGoodFormatted = out;
    }
    if (
      this.zoom &&
      !this.unit &&
      !this.format &&
      this.effectiveDisplayAs === 'value' &&
      this.effectiveType === 'number' &&
      this.normalizedStops.length === 0 &&
      !out.endsWith('%')
    ) {
      return `${out}%`;
    }
    return out;
  }

  private formatTemplateVars(spoken = false) {
    const { min, max } = this.bounds;
    const pct = Math.round(
      scaledValueToPercent(
        this.internalRaw,
        min,
        max,
        this.effectiveScale,
        this.scaleExponent,
        this.scaleFn,
      ),
    );
    const zone = this.activeZone;
    const pctFormatted = (() => {
      try {
        return new Intl.NumberFormat(this.resolvedLocale, {
          style: 'percent',
          maximumFractionDigits: 0,
          ...(this.numberingSystem ? { numberingSystem: this.numberingSystem } : {}),
        }).format(pct / 100);
      } catch {
        return `${pct}%`;
      }
    })();
    return {
      value: this.formatRawValue(this.internalRaw, spoken),
      raw: this.internalRaw,
      percent: pctFormatted,
      min: this.formatRawValue(min, false),
      max: this.formatRawValue(max, false),
      zone: zone?.label ?? '',
    };
  }

  /** Locale-formatted display string for the current value. */
  getFormattedValue(spoken = false): string {
    let formatted = this.formatRawValue(this.internalRaw, spoken);
    if (this.messageFormat) {
      const msgVars = this.formatTemplateVars(spoken);
      const formattedMsg = formatSliderMessage(
        this.messageFormat,
        this.resolvedLocale,
        { ...msgVars, count: this.internalRaw },
        this.pluralRules,
        this.numberingSystem,
      );
      if (formattedMsg) {
        formatted = formattedMsg;
      }
    } else if (this.readoutTemplate) {
      formatted = applyValueTemplate(
        this.readoutTemplate,
        this.formatTemplateVars(spoken),
      );
    }
    if (spoken) {
      const extras: string[] = [];
      const matchingMark = this.normalizedMarks.find(
        (m) => m.label && Math.abs(m.rawValue - this.internalRaw) < 1e-6,
      );
      if (matchingMark) extras.push(matchingMark.label);
      const matchingMarker = this.normalizedMarkers.find(
        (m) => m.label && Math.abs(m.rawValue - this.internalRaw) < 1e-6,
      );
      if (matchingMarker && matchingMarker.label !== matchingMark?.label) {
        extras.push(matchingMarker.label);
      }
      const zone = this.activeZone;
      if (zone?.label && !formatted.includes(zone.label)) {
        extras.push(zone.label);
      }
      if (this.muted) {
        extras.push(this.message('sliderMuted'));
      }
      if (this.seek && this.normalizedChapters.length > 0) {
        const ch = findActiveChapter(this.internalRaw, this.normalizedChapters);
        if (ch?.label) {
          extras.push(this.message('sliderChapter', { label: ch.label }));
        }
      }
      if (this.isPendingState) {
        extras.push(this.message('sliderPending'));
      }
      if (this.scheduleActive && this.scheduleRemainingMs > 0) {
        extras.push(
          this.message('sliderScheduleActive', {
            remaining: formatRemainingDuration(this.scheduleRemainingMs),
          }),
        );
      }
      if (extras.length > 0) {
        return `${formatted}, ${extras.join(', ')}`;
      }
    }
    return formatted;
  }

  private getTooltipText(): string {
    if (typeof this.tooltipFormat === 'function') {
      try {
        const arg =
          this.effectiveType === 'date'
            ? new Date(this.internalRaw)
            : this.internalRaw;
        const result = this.tooltipFormat(arg, this.resolvedLocale);
        if (typeof result === 'string' && result.length > 0) return result;
      } catch (err) {
        this.captureBoundaryError('formatter', err);
      }
    }
    if (typeof this.tooltipFormat === 'string' && this.tooltipFormat) {
      return applyValueTemplate(
        this.tooltipFormat,
        this.formatTemplateVars(false),
      );
    }
    return this.getFormattedValue(false);
  }

  /** Programmatically sets the slider value; ignores invalid values safely. */
  setValue(
    next: number | string | Date,
    options?: { silent?: boolean },
  ): boolean {
    const parsed = this.parseExternalInput(next);
    if (parsed === null) return false;
    this.valueKind = parsed.kind;
    return this.applyRawChange(parsed.raw, {
      programmatic: true,
      source: 'programmatic',
      cause: 'programmatic',
      emitInput: !options?.silent,
      emitChange: !options?.silent,
    });
  }

  /** Increments the value by `steps` step increments (marked as programmatic). */
  stepUp(steps = 1): boolean {
    if (!Number.isFinite(steps) || steps === 0) return false;
    return this.applyRawChange(
      this.internalRaw + steps * this.effectiveStep,
      {
        programmatic: true,
        source: 'programmatic',
        cause: 'programmatic',
        emitInput: true,
        emitChange: true,
      },
    );
  }

  /** Decrements the value by `steps` step increments (marked as programmatic). */
  stepDown(steps = 1): boolean {
    if (!Number.isFinite(steps) || steps === 0) return false;
    return this.applyRawChange(
      this.internalRaw - steps * this.effectiveStep,
      {
        programmatic: true,
        source: 'programmatic',
        cause: 'programmatic',
        emitInput: true,
        emitChange: true,
      },
    );
  }

  /** Restores the slider to its default value, clearing dirty/touched/validation/persisted state and emitting one change event. */
  reset(): boolean {
    const defaultRaw = this.resolveDefaultRaw();
    const prevExternal = this.getValue();
    const prevRaw = this.internalRaw;
    const changed = defaultRaw !== this.internalRaw;
    this.cancelDebounce();
    this.isDirty = false;
    this.isTouched = false;
    this.hasExplicitValue = false;
    this.validationShown = false;
    this.validationErrorList = [];
    this.validationWarningList = [];
    this.warningConfirmed = false;
    this.submitStatus = 'idle';
    this.submitMessage = '';
    this.linkMessage = '';
    this.clearPersistedValue();

    if (!this.controlled) {
      this.internalRaw = defaultRaw;
      this.value =
        this.defaultValue !== null &&
        this.defaultValue !== undefined &&
        this.defaultValue !== ''
          ? this.toExternalValue(defaultRaw)
          : null;
      this.syncFormValue();
      this.syncValidity();
      this.syncHostAttrs();
      this.syncToLinked();
      this.requestUpdate();
    }

    if (changed) {
      const nextExternal = this.toExternalValue(defaultRaw);
      this.recordInteraction('reset', nextExternal, defaultRaw, prevExternal, defaultRaw - prevRaw);
      this.dispatchSliderEvent('war-slider-change', {
        value: nextExternal,
        rawValue: defaultRaw,
        previousValue: prevExternal,
        programmatic: true,
        source: 'reset',
        cause: 'reset',
      });
      if (this.isConnected) {
        this.enqueueAnnouncement(
          'status',
          this.message('sliderReset', { value: this.getFormattedValue(true) }),
        );
      }
    } else {
      this.syncHostAttrs();
    }
    return changed;
  }

  private get activeRenderRoot(): ShadowRoot | null {
    return this.portalShadowRoot ?? this.shadowRoot;
  }

  /** Returns the resolved portal container element when `floating`, `popoverOpen`, and `container` are active. */
  getPortalContainer(): HTMLElement | null {
    return this.portalTargetContainer;
  }

  /** Returns the scoped ShadowRoot of the active portal host, or `null` when not portalled. */
  getPortalRoot(): ShadowRoot | null {
    return this.portalShadowRoot;
  }

  private upgradePredefinedProperties(): void {
    const props = (this.constructor as typeof WarSlider).properties;
    for (const key of Object.keys(props)) {
      if (Object.prototype.hasOwnProperty.call(this, key)) {
        const own = (this as unknown as Record<string, unknown>)[key];
        delete (this as unknown as Record<string, unknown>)[key];
        (this as unknown as Record<string, unknown>)[key] = own;
      }
    }
  }

  private setupResizeObserver(): void {
    this.teardownResizeObservers();
    const root = this.activeRenderRoot;
    const track = root?.querySelector<HTMLElement>('.track, .compare-stage');
    const base = root?.querySelector<HTMLElement>('.base');
    if (track && this.trackWidth === 0 && !this.sharedObservers) {
      this.perfLayoutReadCount += 1;
      const initialW = track.getBoundingClientRect().width;
      if (initialW > 0) this.trackWidth = initialW;
    }
    if (base && this.containerWidth === 0 && !this.sharedObservers) {
      this.perfLayoutReadCount += 1;
      const initialBaseW = base.getBoundingClientRect().width;
      if (initialBaseW > 0) this.containerWidth = initialBaseW;
    }
    if (typeof ResizeObserver === 'undefined' || (!track && !base)) {
      return;
    }

    const handleEntry = (entry: ResizeObserverEntry) => {
      if (typeof document !== 'undefined' && document.hidden) {
        this.skippedHiddenResizes += 1;
        return;
      }
      const w = entry.contentRect?.width ?? 0;
      const h = entry.contentRect?.height ?? 0;
      if (w <= 0 || h <= 0) {
        this.skippedHiddenResizes += 1;
        return;
      }
      if (entry.target === track) {
        if (
          Math.abs(w - this.trackWidth) > 1 ||
          Math.abs(h - this.lastObservedTrackHeight) > 1
        ) {
          this.lastObservedTrackHeight = h;
          if (Math.abs(w - this.trackWidth) > 1) {
            this.trackWidth = w;
          }
        }
      } else if (entry.target === base) {
        if (
          Math.abs(w - this.containerWidth) > 1 ||
          Math.abs(h - this.lastObservedBaseHeight) > 1
        ) {
          this.lastObservedBaseHeight = h;
          if (Math.abs(w - this.containerWidth) > 1) {
            this.containerWidth = w;
            this.sizeTier = this.effectiveSizeTier;
          }
        }
      }
    };

    if (this.sharedObservers) {
      const cleanups: Array<() => void> = [];
      if (track) cleanups.push(observeSharedResize(track, handleEntry));
      if (base) cleanups.push(observeSharedResize(base, handleEntry));
      this.unobserveSharedResize = () => {
        for (const fn of cleanups) fn();
      };
      return;
    }

    this.resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        handleEntry(entry);
      }
    });
    if (track) this.resizeObserver.observe(track);
    if (base) this.resizeObserver.observe(base);
  }

  private teardownResizeObservers(): void {
    this.unobserveSharedResize?.();
    this.unobserveSharedResize = null;
    this.resizeObserver?.disconnect();
    this.resizeObserver = null;
  }

  private setupIntersectionObserver(): void {
    this.teardownIntersectionObservers();
    if (!this.lazyParts) {
      this.visibleInViewport = true;
      return;
    }
    this.visibleInViewport = false;
    const handleVisibility = (intersecting: boolean) => {
      if (this.visibleInViewport !== intersecting) {
        this.visibleInViewport = intersecting;
      }
    };
    if (this.sharedObservers) {
      this.unobserveSharedIntersection = observeSharedIntersection(
        this,
        handleVisibility,
      );
      return;
    }
    if (typeof IntersectionObserver === 'undefined') {
      this.visibleInViewport = true;
      return;
    }
    this.intersectionObserver = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.target === this) {
          handleVisibility(entry.isIntersecting);
        }
      }
    });
    this.intersectionObserver.observe(this);
  }

  private teardownIntersectionObservers(): void {
    this.unobserveSharedIntersection?.();
    this.unobserveSharedIntersection = null;
    this.intersectionObserver?.disconnect();
    this.intersectionObserver = null;
  }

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

  private getShadowActiveElement(): Element | null {
    try {
      return (
        this.portalShadowRoot?.activeElement ??
        this.shadowRoot?.activeElement ??
        null
      );
    } catch {
      return null;
    }
  }

  override blur(): void {
    if (!this.isConnected) return;
    const thumb = this.activeRenderRoot?.querySelector<HTMLElement>('.thumb');
    if (thumb && this.getShadowActiveElement() === thumb) {
      thumb.blur();
    } else {
      super.blur();
    }
  }

  formResetCallback(): void {
    this.reset();
  }

  formDisabledCallback(disabled: boolean): void {
    this.disabled = disabled;
    if (disabled) {
      this.cancelAllInteractions();
      this.cancelDebounce();
    }
    this.syncFormValue();
    this.syncHostAttrs();
  }

  formStateRestoreCallback(state: string | File | FormData | null): void {
    if (typeof state !== 'string' || state.trim() === '') return;
    const parsed = this.parseExternalInput(state);
    if (parsed !== null) {
      this.hasExplicitValue = true;
      this.valueKind = parsed.kind;
      this.reconcileFromRaw(parsed.raw, false);
      this.value = this.toExternalValue(this.internalRaw);
      this.syncFormValue();
      this.syncValidity();
      this.syncHostAttrs();
      this.requestUpdate();
    }
  }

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
    this.destroyed = false;
    this.upgradePredefinedProperties();
    super.connectedCallback();
    this.unwatchLocale?.();
    this.unwatchLocale = watchLocale(this, () => {
      this.stamp += 1;
    });
    this.unwatchConfig?.();
    this.unwatchConfig = WarUIConfig.subscribe(() => {
      this.stamp += 1;
      this.requestUpdate();
    });
    if (!this.hostListenersAttached) {
      this.addEventListener('wheel', this.onHostWheel, { passive: false });
      this.addEventListener('pointerenter', this.onHostPointerEnter);
      this.addEventListener('pointerleave', this.onHostPointerLeave);
      this.addEventListener('focusin', this.onHostFocusIn);
      this.addEventListener('focusout', this.onHostFocusOut);
      this.hostListenersAttached = true;
    }
    if (!this.visibilityListenerBound && typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', this.onDocumentVisibilityChange);
      this.visibilityListenerBound = true;
    }
    this.syncReducedMotionPreference();
    this.syncForcedColorsPreference();
    this.syncInitialLightDomSlots();
    this.hydrateFromSsr(false);
    this.reconcileModel(false);
    this.confirmedRaw = this.internalRaw;
    this.lastGoodRawValue = this.internalRaw;
    this.lastGoodExternalValue = this.getValue();
    if (!this.changeInitialized) {
      this.changeBaselineRaw = this.internalRaw;
      this.changeInitialized = true;
    }
    this.registerLinkGroup();
    this.restorePersistedValue();
    this.attachLinkedElement();
    this.attachMediaElement();
    this.maybeAutoStartSchedule();
    this.syncPreviewEffectTarget();
    this.syncFormValue();
    this.syncValidity();
    this.syncHostAttrs();
    this.lastResolvedLocale = this.resolvedLocale;
    this.lastResolvedDirection = this.resolvedDirection;
    this.setupIntersectionObserver();
    if (this.hasUpdated) {
      this.setupResizeObserver();
    }
    if (this.popoverOpen && this.floating) {
      this.bindPopoverOutside();
    }
  }

  override disconnectedCallback(): void {
    try {
      const hadFocus =
        this.focused || Boolean(this.getShadowActiveElement());
      const restoreTarget = this.previousFocusTarget;
      this.previousFocusTarget = null;
      if (this.hostListenersAttached) {
        this.removeEventListener('wheel', this.onHostWheel);
        this.removeEventListener('pointerenter', this.onHostPointerEnter);
        this.removeEventListener('pointerleave', this.onHostPointerLeave);
        this.removeEventListener('focusin', this.onHostFocusIn);
        this.removeEventListener('focusout', this.onHostFocusOut);
        this.hostListenersAttached = false;
      }
      if (this.visibilityListenerBound && typeof document !== 'undefined') {
        document.removeEventListener('visibilitychange', this.onDocumentVisibilityChange);
        this.visibilityListenerBound = false;
      }
      this.unbindPopoverOutside();
      this.cleanupPortal();
      this.unregisterLinkGroup();
      this.cancelAllInteractions();
      this.cancelDebounce();
      this.cancelSubmit();
      this.cancelStreamThrottle();
      this.clearScheduleTimers();
      this.clearAnnouncementTimers();
      this.teardownMediaQueryListeners();
      this.detachLinkedElement();
      this.detachMediaElement();
      this.teardownResizeObservers();
      this.teardownIntersectionObservers();
      this.dragTrackRect = null;
      this.validationToken += 1;
      this.submitToken += 1;
      this.deviceToken += 1;
      this.focused = false;
      this.focusVisible = false;
      super.disconnectedCallback();
      if (
        hadFocus &&
        restoreTarget &&
        restoreTarget.isConnected &&
        restoreTarget !== this &&
        !this.contains(restoreTarget)
      ) {
        try {
          restoreTarget.focus({ preventScroll: true });
        } catch {
          // Ignore unfocusable previous targets.
        }
      }
    } finally {
      this.unwatchLocale?.();
      this.unwatchLocale = undefined;
      this.unwatchConfig?.();
      this.unwatchConfig = undefined;
      this.loadedLocale = undefined;
    }
  }

  /** Releases all listeners, timers, observers, audio contexts, and caches explicitly. */
  destroy(): void {
    this.destroyed = true;
    this.disconnectedCallback();
    if (this.audioCtx) {
      try {
        void this.audioCtx.close?.();
      } catch {
        // Ignore AudioContext close errors.
      }
      this.audioCtx = null;
    }
    this.eventLogEntries = [];
    this.diagnosticWarnings = [];
    this.lazyFeaturePromises.clear();
    this.lazyFeatureModules.clear();
    this.pendingIncrementalPatch = null;
    this.lastSeedReplay = null;
  }

  /** Returns counts of currently retained listeners, timers, observers, and caches for leak checks. */
  getResourceCounts(): WarSliderResourceCounts {
    const timers =
      (this.debounceTimer !== null ? 1 : 0) +
      (this.throttleTimer !== null ? 1 : 0) +
      (this.scheduleTimer !== null ? 1 : 0) +
      (this.scheduleInterval !== null ? 1 : 0) +
      (this.announceBurstTimer !== null ? 1 : 0) +
      (this.jumpTimer !== null ? 1 : 0) +
      (this.wheelResetTimer !== null ? 1 : 0) +
      (this.repeatDelayTimer !== null ? 1 : 0) +
      (this.repeatIntervalTimer !== null ? 1 : 0) +
      (this.holdTimer !== null ? 1 : 0);
    const listeners =
      (this.hostListenersAttached ? 5 : 0) +
      (this.visibilityListenerBound ? 1 : 0) +
      (this.popoverOutsideBound ? 1 : 0) +
      (this.linkedEl ? 2 : 0) +
      (this.boundMediaEl ? 5 : 0) +
      (this.reducedMotionMq ? 1 : 0) +
      (this.forcedColorsMq ? 1 : 0);
    const observers =
      (this.resizeObserver ? 1 : 0) +
      (this.unobserveSharedResize ? 1 : 0) +
      (this.intersectionObserver ? 1 : 0) +
      (this.unobserveSharedIntersection ? 1 : 0);
    const caches =
      this.eventLogEntries.length +
      this.diagnosticWarnings.length +
      this.lazyFeatureModules.size +
      this.lazyFeaturePromises.size +
      (this.audioCtx ? 1 : 0);
    return { listeners, timers, observers, caches };
  }

  protected override firstUpdated(): void {
    this.setupResizeObserver();
    this.lastActiveZone = this.activeZone;
    if (
      (this.ssr || this.hasAttribute('data-ssr-value')) &&
      !this.ssrHydrateNotified
    ) {
      this.ssrHydrateNotified = true;
      this.emitHydrateEvent(this.ssrHydrateMatched);
    }
  }

  protected override updated(changed: PropertyValues): void {
    super.updated(changed);
    this.syncPortal();
    this.syncShadowStyles();
    this.syncNonce();
    if (this.renderMeasureStartMs > 0) {
      const elapsed = Math.max(0, this.now() - this.renderMeasureStartMs);
      this.renderMeasureStartMs = 0;
      this.perfRenderCount += 1;
      this.perfLastRenderMs = elapsed;
      this.perfTotalRenderMs += elapsed;
      if (elapsed > this.perfMaxRenderMs) {
        this.perfMaxRenderMs = elapsed;
      }
      const budget =
        Number.isFinite(this.renderBudget) && this.renderBudget > 0
          ? this.renderBudget
          : DEFAULT_SLIDER_RENDER_BUDGET_MS;
      if (this.perf && elapsed > budget) {
        this.perfBudgetExceededCount += 1;
        this.recordDiagnosticWarning(
          `Frame budget exceeded: ${elapsed.toFixed(2)}ms > ${budget}ms`,
        );
      }
    }
    this.perfPendingRequestsInCycle = 0;
    // Recover focus if a focused sub-control (preset, warning confirm, etc.) was removed.
    if (
      this.hadShadowFocusBeforeUpdate &&
      !this.disabled &&
      !this.print &&
      this.isConnected &&
      this.shadowRoot &&
      !this.getShadowActiveElement()
    ) {
      const fallback = this.floating && !this.popoverOpen
        ? this.shadowRoot.querySelector<HTMLElement>('.popover-trigger')
        : this.activeRenderRoot?.querySelector<HTMLElement>('.thumb');
      if (fallback) {
        queueMicrotask(() => {
          if (this.isConnected && !this.disabled && !this.print) {
            fallback.focus({ preventScroll: true });
          }
        });
      }
    }
    this.hadShadowFocusBeforeUpdate = false;

    const hasExplicitName = Boolean(
      this.label ||
        this.slottedLabel ||
        this.slottedHeader ||
        this.ariaLabel ||
        this.ariaLabelledby ||
        this.getAttribute('title'),
    );
    if (!hasExplicitName && !this.missingLabelWarned) {
      devWarn(
        'war-slider',
        'Missing accessible label: provide `label`, `aria-label`, `aria-labelledby`, or `title`.',
        isDevMode() || WarSlider.development,
      );
      this.missingLabelWarned = true;
    } else if (hasExplicitName) {
      this.missingLabelWarned = false;
    }

    const currentLocale = this.resolvedLocale;
    const currentDir = this.resolvedDirection;
    if (
      this.isConnected &&
      this.lastResolvedLocale !== undefined &&
      this.lastResolvedDirection !== undefined &&
      (currentLocale !== this.lastResolvedLocale ||
        currentDir !== this.lastResolvedDirection)
    ) {
      const prevLocale = this.lastResolvedLocale;
      const prevDir = this.lastResolvedDirection;
      this.lastResolvedLocale = currentLocale;
      this.lastResolvedDirection = currentDir;
      this.dispatchEvent(
        new CustomEvent<WarSliderLocaleChangeDetail>('war-slider-locale-change', {
          detail: {
            locale: currentLocale,
            previousLocale: prevLocale,
            direction: currentDir,
            previousDirection: prevDir,
          },
          bubbles: true,
          composed: true,
        }),
      );
      if (currentLocale !== prevLocale) {
        this.enqueueAnnouncement(
          'status',
          this.message('sliderLocaleChanged', { locale: currentLocale }),
        );
      }
    } else {
      this.lastResolvedLocale = currentLocale;
      this.lastResolvedDirection = currentDir;
    }
  }

  protected override willUpdate(changed: PropertyValues): void {
    this.renderMeasureStartMs = this.now();
    if (changed.has('theme') && this.theme != null) {
      const valid = SLIDER_THEMES.includes(this.theme);
      if (!valid) this.theme = 'auto';
    }
    if (changed.has('density') && this.density != null) {
      const valid = SLIDER_DENSITIES.includes(this.density);
      if (!valid) this.density = 'default';
    }
    if (changed.has('sharedObservers') || changed.has('lazyParts')) {
      this.setupIntersectionObserver();
      if (this.hasUpdated) {
        this.setupResizeObserver();
      }
    }
    if (
      changed.has('resizeMode') ||
      changed.has('minSize') ||
      changed.has('responsive') ||
      changed.has('compactBreakpoint')
    ) {
      this.sizeTier = this.effectiveSizeTier;
    }
    if (this.lazy && changed.has('zoom') && this.zoom) {
      void this.loadFeature('zoom');
    }
    if (this.lazy && changed.has('diagnosticsPanel') && this.diagnosticsPanel) {
      void this.loadFeature('diagnostics');
    }
    this.hadShadowFocusBeforeUpdate = this.hasUpdated
      ? Boolean(this.getShadowActiveElement())
      : false;
    if (
      (this.ssr || this.hasAttribute('data-ssr-value')) &&
      !this.hydrated
    ) {
      this.hydrateFromSsr(false);
    }
    if (changed.has('motion') && this.effectiveReducedMotion) {
      this.clearJumpAnimation();
    }
    if (
      changed.has('disabled') ||
      changed.has('readOnly') ||
      changed.has('loading') ||
      changed.has('busy') ||
      changed.has('print')
    ) {
      if (this.isInteractionLocked) {
        this.cancelAllInteractions();
        if (this.disabled) this.cancelDebounce();
      }
      if (
        ((changed.has('loading') && this.loading) ||
          (changed.has('busy') && this.busy)) &&
        this.isConnected
      ) {
        this.enqueueAnnouncement(
          'status',
          this.loadingLabel || this.message('sliderLoading'),
        );
      }
    }
    if (
      changed.has('popoverOpen') ||
      changed.has('floating') ||
      changed.has('container')
    ) {
      if (this.popoverOpen && this.floating) {
        this.bindPopoverOutside();
      } else {
        this.unbindPopoverOutside();
        this.cleanupPortal();
      }
    }

    if ((changed.has('adapter') || changed.has('model')) && this.adapter && this.model !== undefined) {
      this.applyModelWithAdapter(this.model, false);
    }

    if (changed.has('value')) {
      if (this.lockWhileDragging && (this.dragging || this.holding) && !this.controlled) {
        const parsedPending = this.parseExternalInput(this.value);
        if (parsedPending !== null) {
          this.pendingStreamRaw = parsedPending.raw;
          this.streamDroppedWhileDragging += 1;
        }
      } else {
        const parsed = this.parseExternalInput(this.value);
        if (parsed !== null) {
          this.invalidDataHint = '';
          this.hasExplicitValue = true;
          this.valueKind = parsed.kind;
          if (parsed.raw !== this.internalRaw) {
            this.reconcileFromRaw(parsed.raw, true);
          }
          this.lastGoodRawValue = this.internalRaw;
          this.lastGoodExternalValue = this.getValue();
        } else if (
          this.value === null ||
          this.value === undefined ||
          this.value === ''
        ) {
          this.invalidDataHint = '';
          this.hasExplicitValue = false;
          this.internalRaw = this.resolveDefaultRaw();
        } else {
          const { min, max } = this.bounds;
          this.invalidDataHint = this.message('sliderInvalidRangeHint', {
            min: this.formatRawValue(min, false),
            max: this.formatRawValue(max, false),
          });
          this.recordDiagnosticWarning(`Invalid value ignored: ${String(this.value)}`);
        }
      }
    }

    if (
      changed.has('min') ||
      changed.has('max') ||
      changed.has('step') ||
      changed.has('precision') ||
      changed.has('type') ||
      changed.has('axis') ||
      changed.has('stops') ||
      changed.has('defaultValue') ||
      changed.has('zoom') ||
      changed.has('rating') ||
      changed.has('neutralStart') ||
      changed.has('speed')
    ) {
      this.reconcileModel(false);
    }

    if (changed.has('media') || changed.has('volumeCurve') || changed.has('seek')) {
      this.attachMediaElement();
    }

    if (changed.has('muted')) {
      this.syncMutedToMedia();
    }

    if (changed.has('schedule')) {
      this.scheduleAutoStarted = false;
      this.maybeAutoStartSchedule();
    }

    if (changed.has('speed')) {
      this.syncReducedMotionPreference();
    }

    if (changed.has('preview') || changed.has('value')) {
      this.syncPreviewEffectTarget();
    }

    if (changed.has('zones')) {
      this.lastActiveZone = this.activeZone;
    }

    if (changed.has('syncWith')) {
      this.attachLinkedElement();
    }

    if (changed.has('link') || changed.has('tagPrefix')) {
      this.registerLinkGroup();
    }

    if (
      (changed.has('persistKey') || changed.has('persistStorage')) &&
      this.isConnected &&
      this.persistKey.trim() !== this.restoredPersistKey
    ) {
      this.restorePersistedValue();
    }

    if (
      changed.has('required') ||
      changed.has('invalid') ||
      changed.has('error') ||
      changed.has('validators') ||
      changed.has('value')
    ) {
      this.syncValidity();
    }

    if (changed.has('messageFormat') && this.messageFormat) {
      const issues = validateSliderMessage(this.messageFormat);
      if (issues.length > 0) {
        devWarn(
          'war-slider',
          `Invalid messageFormat template: ${issues.join('; ')}`,
          isDevMode() || WarSlider.development,
        );
      }
    }

    if (changed.has('collator') && this.normalizedStops.length > 0 && this.hasExplicitValue) {
      const currentVal = this.value;
      const reParsed = this.parseExternalInput(currentVal);
      if (reParsed !== null) {
        this.internalRaw = reParsed.raw;
      }
    }

    this.syncCatalog();
    this.syncFormValue();
    this.syncHostAttrs();
    this.syncToLinked();
  }

  private reconcileModel(emitClamp: boolean): void {
    const raw = this.hasExplicitValue
      ? this.internalRaw
      : this.resolveDefaultRaw();
    this.reconcileFromRaw(raw, emitClamp);
  }

  private reconcileFromRaw(raw: number, emitClamp: boolean): void {
    const { min, max } = this.bounds;
    const step = this.effectiveStep;
    const precision = this.effectivePrecision;
    const snapped = snapAndClamp(raw, min, max, step, precision);
    this.internalRaw = snapped.value;
    if (emitClamp && snapped.clamped && snapped.bound) {
      this.dispatchClamp(raw, snapped.value, min, max, snapped.bound);
    }
  }

  private applyRawChange(
    candidateRaw: number,
    options: {
      programmatic: boolean;
      source: WarSliderChangeSource;
      cause: WarSliderInteractionCause;
      emitInput: boolean;
      emitChange: boolean;
      stepOverride?: number;
      skipSnap?: boolean;
      feedback?: boolean;
    },
  ): boolean {
    if (!Number.isFinite(candidateRaw)) return false;
    const { min, max } = this.bounds;
    const step = options.stepOverride ?? this.effectiveStep;
    const precision =
      options.stepOverride !== undefined
        ? resolvePrecision(
            this.precision,
            step,
            min,
            this.effectiveType,
          )
        : this.effectivePrecision;
    const prevRaw = this.internalRaw;
    const prevExternal = this.getValue();
    const prevDirty = this.isDirty;
    const prevHasExplicit = this.hasExplicitValue;

    const snapped = options.skipSnap
      ? {
          value: Number(
            Math.min(max, Math.max(min, candidateRaw)).toFixed(
              Math.max(precision, 4),
            ),
          ),
          clamped: candidateRaw < min || candidateRaw > max,
          bound:
            candidateRaw < min
              ? ('min' as const)
              : candidateRaw > max
                ? ('max' as const)
                : null,
        }
      : snapAndClamp(candidateRaw, min, max, step, precision);

    if (snapped.clamped && snapped.bound) {
      this.dispatchClamp(candidateRaw, snapped.value, min, max, snapped.bound);
    }

    let finalRaw = snapped.value;
    let linkedPeersToSync: Array<{ peer: WarSlider; value: number }> | null =
      null;
    if (
      !this.rebalancing &&
      this.link.trim() &&
      this.total !== null &&
      Number.isFinite(this.total)
    ) {
      const rebalanced = this.computeLinkedRebalance(finalRaw);
      if (rebalanced) {
        finalRaw = rebalanced.activeValue;
        linkedPeersToSync = rebalanced.peerUpdates;
        this.linkMessage = rebalanced.constrained
          ? this.message('sliderLinkLocked')
          : '';
      }
    }

    if (finalRaw === prevRaw) return false;

    const nextExternal = this.toExternalValue(finalRaw);
    const detail: WarSliderEventDetail = {
      value: nextExternal,
      rawValue: finalRaw,
      previousValue: prevExternal,
      programmatic: options.programmatic,
      source: options.source,
      cause: options.cause,
    };

    if (this.controlled) {
      if (options.emitInput) {
        this.dispatchSliderEvent('war-slider-input', detail);
      }
      if (options.emitChange || (this.effectiveCommitOn === 'immediate' && options.source === 'user')) {
        this.scheduleOrDispatchChange(detail);
      }
      return true;
    }

    if (options.emitInput) {
      const allowed = this.dispatchSliderEvent('war-slider-input', detail);
      if (!allowed) return false;
    }

    this.internalRaw = finalRaw;
    this.hasExplicitValue = true;
    this.isDirty = true;
    this.warningConfirmed = false;
    this.value = nextExternal;
    if (this.speed && finalRaw > 0 && this.speedPaused) {
      this.speedPaused = false;
    }
    if (!this.changeInitialized) {
      this.changeBaselineRaw = prevRaw;
      this.changeInitialized = true;
    }
    this.changeUpdateCount += 1;
    if (finalRaw > min && this.muted && !this.seek && (this.muteButton || this.media)) {
      this.setMuted(false, false);
    }
    this.syncToMediaVolume();
    this.syncPreviewEffectTarget();
    this.syncFormValue();
    this.syncValidity();
    this.syncHostAttrs();
    this.syncToLinked();
    this.requestUpdate();

    if (linkedPeersToSync) {
      this.applyLinkedPeerUpdates(linkedPeersToSync);
    }

    if (options.feedback && !options.programmatic) {
      this.maybeTriggerFeedback(finalRaw, min, max);
    }

    this.checkZoneTransition(finalRaw, nextExternal, !options.programmatic);
    this.checkWarnTransition();

    if (
      this.effectiveValidateOn === 'input' ||
      this.effectiveValidateOn === 'always'
    ) {
      void this.validate({ show: true, silent: true });
    }

    const shouldEmitChange =
      options.emitChange ||
      (this.effectiveCommitOn === 'immediate' && options.source === 'user');

    if (shouldEmitChange) {
      const committed = this.scheduleOrDispatchChange(detail);
      if (!committed) {
        this.internalRaw = prevRaw;
        this.hasExplicitValue = prevHasExplicit;
        this.isDirty = prevDirty;
        this.value = prevExternal;
        this.syncFormValue();
        this.syncValidity();
        this.syncHostAttrs();
        this.syncToLinked();
        this.requestUpdate();
        return false;
      }
      if (this.isConnected && this.effectiveDebounce === 0) {
        this.announceValueChangeIfEnabled();
      }
    }
    return true;
  }

  private dispatchSliderEvent(
    name:
      | 'war-slider-input-start'
      | 'war-slider-input'
      | 'war-slider-input-end'
      | 'war-slider-change',
    detail: WarSliderEventDetail,
  ): boolean {
    return this.dispatchEvent(
      new CustomEvent<WarSliderEventDetail>(name, {
        detail,
        bubbles: true,
        composed: true,
        cancelable: name !== 'war-slider-input-end',
      }),
    );
  }

  private dispatchHoldEvent(
    name: 'war-slider-hold-complete' | 'war-slider-hold-cancel',
    detail: WarSliderHoldDetail,
  ): void {
    this.dispatchEvent(
      new CustomEvent<WarSliderHoldDetail>(name, {
        detail,
        bubbles: true,
        composed: true,
      }),
    );
  }

  private dispatchZoneChange(
    zone: NormalizedSliderZone | null,
    previousZone: NormalizedSliderZone | null,
    value: number | string | Date,
    rawValue: number,
  ): void {
    this.dispatchEvent(
      new CustomEvent<WarSliderZoneChangeDetail>('war-slider-zone-change', {
        detail: { zone, previousZone, value, rawValue },
        bubbles: true,
        composed: true,
      }),
    );
  }

  private checkZoneTransition(
    rawValue: number,
    externalValue: number | string | Date,
    userTriggered: boolean,
  ): void {
    const zones = this.normalizedZones;
    if (zones.length === 0) {
      this.lastActiveZone = null;
      return;
    }
    const nextZone = findActiveZone(rawValue, zones);
    const prevZone = this.lastActiveZone;
    const same =
      prevZone === nextZone ||
      (prevZone !== null &&
        nextZone !== null &&
        prevZone.from === nextZone.from &&
        prevZone.to === nextZone.to &&
        prevZone.label === nextZone.label);
    if (same) return;

    this.lastActiveZone = nextZone;
    this.dispatchZoneChange(nextZone, prevZone, externalValue, rawValue);

    if (nextZone?.label && this.isConnected) {
      this.enqueueAnnouncement(
        'status',
        this.message('sliderZoneEntered', { zone: nextZone.label }),
      );
    }
    if (userTriggered && this.haptics && nextZone) {
      try {
        if (
          typeof navigator !== 'undefined' &&
          typeof navigator.vibrate === 'function'
        ) {
          navigator.vibrate(12);
        }
      } catch {
        // Ignore unsupported vibration APIs.
      }
    }
  }

  private dispatchClamp(
    attemptedValue: number,
    clampedValue: number,
    min: number,
    max: number,
    bound: 'min' | 'max',
  ): void {
    this.dispatchEvent(
      new CustomEvent<WarSliderClampDetail>('war-slider-clamp', {
        detail: { attemptedValue, clampedValue, min, max, bound },
        bubbles: true,
        composed: true,
      }),
    );
  }

  /** Returns the serialized form submission value based on `submitAs` (or `null` when disabled or rating untouched). */
  getFormValue(): string | null {
    if (this.disabled) return null;
    if (this.isNeutralUntouched) return null;
    if (this.isValueMissing) return null;
    const external = this.getValue();
    const { min, max } = this.bounds;
    const pct =
      max === min
        ? 0
        : Math.round(((this.internalRaw - min) / (max - min)) * 10000) / 100;
    switch (this.effectiveSubmitAs) {
      case 'number':
        return String(this.internalRaw);
      case 'percentage':
        return String(pct);
      case 'json':
        return JSON.stringify({
          name: this.name || undefined,
          value: external,
          rawValue: this.internalRaw,
          percentage: pct,
        });
      case 'string':
      default:
        return String(external);
    }
  }

  private syncFormValue(): void {
    if (!this.internals) return;
    this.internals.setFormValue(this.getFormValue());
  }

  private syncHostAttrs(): void {
    const set = (name: string, val: string) => {
      if (this.getAttribute(name) !== val) this.setAttribute(name, val);
    };
    const toggle = (name: string, on: boolean) => {
      if (on) {
        if (!this.hasAttribute(name)) this.setAttribute(name, '');
      } else if (this.hasAttribute(name)) {
        this.removeAttribute(name);
      }
    };
    set('data-war-value', String(this.getValue()));
    set('data-war-disabled', String(this.disabled));
    set('data-war-readonly', String(this.readOnly));
    toggle('data-dirty', this.isDirty);
    toggle('data-touched', this.isTouched);
    toggle('data-pristine', !this.isDirty);
    toggle('data-invalid', this.isCurrentlyInvalid);
    toggle(
      'data-warning',
      this.activeWarningMessages.length > 0 && !this.warningConfirmed,
    );
    toggle('data-busy', this.isBusy);
    toggle('data-pending', this.isPendingState);
    toggle('data-muted', this.muted);
    toggle('data-untouched', this.isNeutralUntouched);
    toggle('data-hydrated', this.hydrated);
    toggle('data-focus-visible', this.focusVisible);
    toggle('data-error-state', this.errorState || this.boundaryErrorState !== null);
    set('data-animate', this.effectiveAnimate ? 'true' : 'false');
    toggle('data-paused', this.paused);
    set('data-size-tier', this.effectiveSizeTier);
    if (WarUITestMode.instantTransitions) set('data-war-test-mode', '');
    else this.removeAttribute('data-war-test-mode');
    const prefix = this.tagPrefix?.trim();
    if (prefix) set('data-tag-prefix', prefix);
    else this.removeAttribute('data-tag-prefix');
    this.syncTheme();
    this.syncStates();
    this.syncCustomVars();
  }

  private get isEmptyState(): boolean {
    return (
      this.isNeutralUntouched ||
      this.isValueMissing ||
      (Array.isArray(this.stops) && this.normalizedStops.length === 0) ||
      (!this.hasExplicitValue &&
        this.value === '' &&
        this.defaultValue === null &&
        !this.isDirty)
    );
  }

  /** Active visual/interaction states reflected on `:state()` and `data-state`. */
  get activeStates(): readonly WarSliderState[] {
    const active: Record<WarSliderState, boolean> = {
      hovered: this.hovering,
      focused: this.focused,
      selected: this.selected,
      disabled: this.disabled,
      loading: this.loading || this.busy || this.submitting || this.validating,
      empty: this.isEmptyState,
      pressed: this.pressed,
      dragging: this.dragging,
      readonly: this.readOnly,
      invalid: this.isCurrentlyInvalid,
    };
    return SLIDER_STATES.filter((name) => active[name]);
  }

  /** Resolved theme (`light`, `dark`, or `high-contrast`), following ancestor regions and system mode when `theme="auto"`. */
  get resolvedTheme(): WarSliderResolvedTheme {
    const view = this.ownerDocument.defaultView;
    const prefersDark =
      view?.matchMedia?.('(prefers-color-scheme: dark)')?.matches ?? false;
    return resolveSliderTheme(this, this.theme ?? 'auto', prefersDark);
  }

  /** Reflects `activeStates` onto `:host` as `data-state` and `:state()` via `ElementInternals`. */
  private syncStates(): void {
    const active = this.activeStates;
    const joined = active.join(' ');
    if (joined) {
      if (this.getAttribute('data-state') !== joined) {
        this.setAttribute('data-state', joined);
      }
    } else if (this.hasAttribute('data-state')) {
      this.removeAttribute('data-state');
    }
    const set = this.internals?.states;
    if (!set) return;
    for (const name of SLIDER_STATES) {
      try {
        if (active.includes(name)) set.add(name);
        else set.delete(name);
      } catch {
        // Older engines only accept dashed identifiers; `data-state` still applies.
      }
    }
  }

  /** Mirrors explicit `theme` and effective `density` onto the host for pure-CSS styling. */
  private syncTheme(): void {
    if (this.theme && this.theme !== 'auto') {
      if (this.getAttribute('data-war-theme') !== this.theme) {
        this.setAttribute('data-war-theme', this.theme);
      }
      this.themeApplied = true;
    } else if (this.themeApplied) {
      this.removeAttribute('data-war-theme');
      this.themeApplied = false;
    }
    const density = this.effectiveDensity;
    if (density && density !== 'default') {
      if (this.getAttribute('data-density') !== density) {
        this.setAttribute('data-density', density);
      }
    } else if (this.hasAttribute('data-density')) {
      this.removeAttribute('data-density');
    }
  }

  private resolveActiveBrandInput(): WarSliderBrandInput | null {
    if (!this.brand) return null;
    if (typeof this.brand === 'string') {
      const trimmed = this.brand.trim();
      if (!trimmed) return null;
      if (trimmed.startsWith('{')) {
        try {
          const parsed = JSON.parse(trimmed) as WarSliderBrandInput;
          return parsed && typeof parsed.color === 'string' ? parsed : null;
        } catch {
          return null;
        }
      }
      return {
        color: trimmed,
        scheme: this.resolvedTheme === 'dark' ? 'dark' : 'light',
      };
    }
    return this.brand;
  }

  /** Returns contrast audit rows for the active `brand` prop, or `null` when unset/invalid. */
  getBrandContrast(): readonly WarSliderContrastCheck[] | null {
    return this.brandContrastCache;
  }

  /** Returns the resolved colour scale for the active `palette` prop. */
  getPaletteColors(count = 5): string[] {
    if (!this.palette) return [];
    try {
      return sliderColorScale(
        this.palette as Parameters<typeof sliderColorScale>[0],
        count,
      );
    } catch {
      return [];
    }
  }

  /** Exports all base and `--war-slider-*` tokens (including active overrides & contrast audit) as CSS text. */
  exportTokens(options: WarSliderExportOptions = {}): string {
    const extra: Record<string, string> = {};
    for (const name of this.hostAppliedVars) {
      const val = this.style.getPropertyValue(name);
      if (val) extra[name] = val;
    }
    return exportSliderTokens(this.resolvedTheme, ':root', {
      ...options,
      extraTokens: { ...extra, ...options.extraTokens },
      extraContrast: options.extraContrast ?? this.brandContrastCache ?? undefined,
    });
  }

  /** Propagates the active scoped theme and custom tokens to a portalled element outside this subtree. */
  inheritThemeTo(target: HTMLElement): () => void {
    const resolved = this.resolvedTheme;
    const prevTheme = target.getAttribute('data-war-theme');
    const prevDataTheme = target.getAttribute('data-theme');
    const prevDensity = target.getAttribute('data-war-density');
    const applied = new Map<string, string>();
    target.setAttribute('data-war-theme', resolved);
    target.setAttribute('data-theme', resolved);
    const density = this.effectiveDensity;
    if (density !== 'default') {
      target.setAttribute('data-war-density', density);
    }
    for (const name of this.hostAppliedVars) {
      const val = this.style.getPropertyValue(name);
      if (val) {
        target.style.setProperty(name, val);
        applied.set(name, val);
      }
    }
    return () => {
      for (const name of applied.keys()) {
        target.style.removeProperty(name);
      }
      if (prevTheme === null) target.removeAttribute('data-war-theme');
      else target.setAttribute('data-war-theme', prevTheme);
      if (prevDataTheme === null) target.removeAttribute('data-theme');
      else target.setAttribute('data-theme', prevDataTheme);
      if (prevDensity === null) target.removeAttribute('data-war-density');
      else target.setAttribute('data-war-density', prevDensity);
    };
  }

  /** Applies `fontScale`, `brand`, `palette`, and `tokens` via CSSOM without inline style templates. */
  private syncCustomVars(): void {
    const nextVars: Record<string, string> = {};
    this.brandContrastCache = null;

    if (
      typeof this.fontScale === 'number' &&
      Number.isFinite(this.fontScale) &&
      this.fontScale > 0
    ) {
      try {
        Object.assign(nextVars, sliderFontScale(this.fontScale));
      } catch {
        // Ignore out-of-range font scale.
      }
    }

    const brandInput = this.resolveActiveBrandInput();
    if (brandInput) {
      try {
        const built = createSliderTheme(brandInput);
        this.brandContrastCache = built.contrast;
        Object.assign(nextVars, built.tokens);
      } catch {
        this.brandContrastCache = null;
      }
    }

    if (this.palette) {
      try {
        const stopsCount = Math.max(
          5,
          this.normalizedStops.length,
          this.normalizedMarks.length,
        );
        const colors = sliderColorScale(
          this.palette as Parameters<typeof sliderColorScale>[0],
          stopsCount,
        );
        colors.forEach((c, idx) => {
          if (c) nextVars[`--war-palette-${idx + 1}`] = c;
        });
        if (colors.length > 0) {
          const { min, max } = this.bounds;
          const ratio =
            max > min
              ? Math.min(1, Math.max(0, (this.internalRaw - min) / (max - min)))
              : 0;
          const activeIdx = Math.min(
            colors.length - 1,
            Math.floor(ratio * colors.length),
          );
          const activeColor = colors[activeIdx] ?? colors[0] ?? '';
          if (activeColor) {
            nextVars['--war-slider-fill-color'] = activeColor;
            nextVars['--war-slider-thumb-border'] = activeColor;
            nextVars['--war-slider-bubble-bg'] = activeColor;
            nextVars['--war-slider-bubble-border'] = activeColor;
            nextVars['--war-slider-bubble-text'] = pickReadableOnColor(
              activeColor,
              this.resolvedTheme,
            );
          }
          if (colors.length > 1) {
            const stopsExpr = colors
              .map((_, idx) => `var(--war-palette-${idx + 1})`)
              .join(', ');
            const dir =
              this.effectiveOrientation === 'vertical' ? 'to top' : 'to right';
            nextVars['--war-slider-fill-gradient'] =
              `linear-gradient(${dir}, ${stopsExpr})`;
          }
        }
      } catch {
        // Ignore unknown or invalid palettes.
      }
    }

    if (
      this.lineHeight !== null &&
      this.lineHeight !== undefined &&
      String(this.lineHeight).trim() !== ''
    ) {
      nextVars['--war-slider-line-height'] = String(this.lineHeight).trim();
    }

    if (this.tokens && typeof this.tokens === 'object') {
      for (const [name, raw] of Object.entries(this.tokens)) {
        if (
          typeof raw === 'string' &&
          isValidSliderTokenName(name) &&
          isValidSliderTokenValue(raw)
        ) {
          nextVars[name.trim()] = raw.trim();
        }
      }
    }

    for (const oldName of [...this.hostAppliedVars]) {
      if (!(oldName in nextVars)) {
        this.style.removeProperty(oldName);
        this.hostAppliedVars.delete(oldName);
      }
    }
    for (const [name, value] of Object.entries(nextVars)) {
      if (this.style.getPropertyValue(name) !== value) {
        this.style.setProperty(name, value);
      }
      this.hostAppliedVars.add(name);
    }
  }

  private syncInitialLightDomSlots(): void {
    const labelNode = this.querySelector('[slot="label"]');
    if (labelNode) {
      this.slottedLabel = true;
      this.slottedLabelText = (labelNode.textContent ?? '').replace(/\s+/g, ' ').trim();
    }
    const headerNode = this.querySelector('[slot="header"]');
    if (headerNode) {
      this.slottedHeader = true;
      this.slottedHeaderText = (headerNode.textContent ?? '').replace(/\s+/g, ' ').trim();
    }
    const tooltipNode = this.querySelector('[slot="tooltip"]');
    if (tooltipNode) {
      this.slottedTooltip = true;
    }
    const emptyNode = this.querySelector('[slot="empty"]');
    if (emptyNode) {
      this.slottedEmpty = true;
    }
  }

  private onSlotChange(event: Event): void {
    const slot = event.target as HTMLSlotElement;
    const nodes = slot.assignedNodes({ flatten: true });
    const text = nodes
      .map((n) => n.textContent ?? '')
      .join(' ')
      .replace(/\s+/g, ' ')
      .trim();
    const hasNodes = nodes.some(
      (n) => n.nodeType === 1 || (n.textContent?.trim() ?? '') !== '',
    );
    if (slot.name === 'label') {
      this.slottedLabel = hasNodes;
      this.slottedLabelText = text;
    } else if (slot.name === 'header') {
      this.slottedHeader = hasNodes;
      this.slottedHeaderText = text;
    } else if (slot.name === 'tooltip') {
      this.slottedTooltip = hasNodes;
    } else if (slot.name === 'empty') {
      this.slottedEmpty = hasNodes;
    }
  }

  private applyCssomMap(
    el: HTMLElement | null | undefined,
    props: Record<string, string>,
    clearKeys: readonly string[],
  ): void {
    if (!el) return;
    for (const key of clearKeys) {
      if (!(key in props) && el.style.getPropertyValue(key)) {
        el.style.removeProperty(key);
      }
    }
    for (const [key, val] of Object.entries(props)) {
      if (el.style.getPropertyValue(key) !== val) {
        el.style.setProperty(key, val);
      }
    }
  }

  /** Applies dynamic positions/custom properties inside shadow DOM via CSSOM instead of inline `style` attributes. */
  private syncShadowStyles(): void {
    const data = this.pendingShadowStyles;
    const root = this.activeRenderRoot;
    if (!data || !root) return;

    const track = root.querySelector<HTMLElement>('.track');
    this.applyCssomMap(
      track,
      { 'touch-action': data.trackTouchAction },
      ['touch-action'],
    );

    const compareStage = root.querySelector<HTMLElement>('.compare-stage');
    if (compareStage) {
      const cProps: Record<string, string> = {
        'touch-action': data.trackTouchAction,
      };
      if (data.compareRatio) cProps['--_compare-ratio'] = data.compareRatio;
      this.applyCssomMap(compareStage, cProps, [
        'touch-action',
        '--_compare-ratio',
      ]);
    }

    const compareAfter = root.querySelector<HTMLElement>(
      '[part="compare-after"]',
    );
    this.applyCssomMap(
      compareAfter,
      data.compareClip ? { 'clip-path': data.compareClip } : {},
      ['clip-path'],
    );

    const compareDivider = root.querySelector<HTMLElement>(
      '[part="compare-divider"]',
    );
    this.applyCssomMap(
      compareDivider,
      data.compareDividerLeft ? { left: data.compareDividerLeft } : {},
      ['left'],
    );

    const arcWrap = root.querySelector<HTMLElement>('.arc-wrap');
    if (arcWrap) {
      this.applyCssomMap(
        arcWrap,
        {
          '--_arc-size': `${data.arcSizePx}px`,
          'touch-action': data.trackTouchAction,
        },
        ['--_arc-size', 'touch-action'],
      );
    }

    const linearThumb = root.querySelector<HTMLElement>('.track > .thumb');
    this.applyCssomMap(linearThumb, data.thumbStyle, [
      'left',
      'top',
      'bottom',
      'transform',
    ]);

    const arcThumb = root.querySelector<HTMLElement>('.arc-wrap > .thumb');
    this.applyCssomMap(arcThumb, data.arcThumbStyle, ['left', 'top']);

    const fill = root.querySelector<HTMLElement>('.fill');
    this.applyCssomMap(fill, data.fillStyle, [
      'left',
      'right',
      'top',
      'bottom',
      'width',
      'height',
    ]);

    const railMedia = root.querySelector<HTMLElement>('.rail-media');
    this.applyCssomMap(
      railMedia,
      data.railMediaImage
        ? { 'background-image': data.railMediaImage }
        : {},
      ['background-image'],
    );

    root
      .querySelectorAll<HTMLElement>('.buffered-range')
      .forEach((node, idx) => {
        this.applyCssomMap(node, data.bufferedStyles[idx] ?? {}, [
          'left',
          'right',
          'top',
          'bottom',
          'width',
          'height',
        ]);
      });

    root.querySelectorAll<HTMLElement>('.zone').forEach((node, idx) => {
      this.applyCssomMap(node, data.zoneStyles[idx] ?? {}, [
        'left',
        'right',
        'top',
        'bottom',
        'width',
        'height',
      ]);
    });

    root.querySelectorAll<HTMLElement>('.chapter').forEach((node, idx) => {
      const left = data.chapterLefts[idx];
      this.applyCssomMap(node, left ? { left } : {}, ['left']);
    });

    root.querySelectorAll<HTMLElement>('.mark').forEach((node, idx) => {
      this.applyCssomMap(node, data.markStyles[idx] ?? {}, [
        'left',
        'top',
        'bottom',
        'transform',
      ]);
    });

    root.querySelectorAll<HTMLElement>('.marker').forEach((node, idx) => {
      this.applyCssomMap(node, data.markerStyles[idx] ?? {}, [
        'left',
        'top',
        'bottom',
        'transform',
      ]);
    });

    const pendingMarker = root.querySelector<HTMLElement>('.pending-marker');
    this.applyCssomMap(
      pendingMarker,
      data.pendingMarkerLeft ? { left: data.pendingMarkerLeft } : {},
      ['left'],
    );

    root.querySelectorAll<HTMLElement>('.tick').forEach((node, idx) => {
      const left = data.tickLefts[idx];
      this.applyCssomMap(node, left ? { left } : {}, ['left']);
    });

    root.querySelectorAll<HTMLElement>('.zone-label').forEach((node, idx) => {
      const left = data.zoneLabelLefts[idx];
      this.applyCssomMap(node, left ? { left } : {}, ['left']);
    });

    root.querySelectorAll<HTMLElement>('.stop').forEach((node, idx) => {
      const left = data.stopLefts[idx];
      this.applyCssomMap(node, left ? { left } : {}, ['left']);
    });

    const effectPreview = root.querySelector<HTMLElement>('.effect-preview');
    if (effectPreview) {
      const eProps: Record<string, string> = {};
      if (data.effectFilter) eProps.filter = data.effectFilter;
      if (data.effectOpacity) eProps.opacity = data.effectOpacity;
      this.applyCssomMap(effectPreview, eProps, ['filter', 'opacity']);
    }

    const speedPreview = root.querySelector<HTMLElement>('.speed-preview');
    this.applyCssomMap(
      speedPreview,
      data.speedDur ? { '--_speed-dur': data.speedDur } : {},
      ['--_speed-dur'],
    );
  }

  /** Forwards `nonce` to any fallback `<style>` elements in legacy shadow DOM environments. */
  private syncNonce(): void {
    const effectiveNonce =
      this.nonce?.trim() ||
      (
        globalThis as unknown as {
          litNonce?: string;
        }
      ).litNonce?.trim() ||
      '';
    if (!effectiveNonce) return;
    for (const root of [this.shadowRoot, this.portalShadowRoot]) {
      if (!root) continue;
      for (const styleEl of root.querySelectorAll('style')) {
        if (styleEl.getAttribute('nonce') !== effectiveNonce) {
          styleEl.setAttribute('nonce', effectiveNonce);
        }
      }
    }
  }

  // --- Area 05: Validation, presets, debounce, warnings, links, submit, persistence, stats ---

  private get effectiveDebounce(): number {
    return Number.isFinite(this.debounce) && this.debounce > 0
      ? Math.round(this.debounce)
      : 0;
  }

  private scheduleOrDispatchChange(detail: WarSliderEventDetail): boolean {
    const delay = this.effectiveDebounce;
    if (delay <= 0) {
      const committed = this.dispatchSliderEvent('war-slider-change', detail);
      if (committed) {
        this.onChangeCommitted(detail);
      }
      return committed;
    }

    if (this.debounceTimer !== null) {
      this.clearScheduledTimeout(this.debounceTimer);
      this.debounceTimer = null;
    }

    const wasDebouncing = this.debouncing;
    this.pendingDebouncedDetail = detail;
    this.debouncing = true;
    this.syncHostAttrs();
    if (!wasDebouncing && this.isConnected) {
      this.enqueueAnnouncement('status', this.message('sliderDebouncing'));
    }

    this.debounceTimer = this.scheduleTimeout(() => {
      this.debounceTimer = null;
      const pending = this.pendingDebouncedDetail;
      this.pendingDebouncedDetail = null;
      this.debouncing = false;
      this.syncHostAttrs();
      if (pending) {
        const committed = this.dispatchSliderEvent('war-slider-change', pending);
        if (committed) {
          this.onChangeCommitted(pending);
          if (this.isConnected) {
            this.announceValueChangeIfEnabled();
          }
        }
      }
    }, delay);

    return true;
  }

  private onChangeCommitted(detail: WarSliderEventDetail): void {
    this.persistCurrentValue();
    if (detail.source === 'user') {
      const prevRaw =
        typeof detail.previousValue === 'number'
          ? detail.previousValue
          : this.parseExternalInput(detail.previousValue)?.raw ?? detail.rawValue;
      const interactionType = this.mapCauseToInteractionType(detail.cause);
      this.recordInteraction(
        interactionType,
        detail.value,
        detail.rawValue,
        detail.previousValue,
        detail.rawValue - prevRaw,
      );
    }
    this.stats.changes += 1;
    if (this.seek) {
      this.commitMediaSeek(detail.rawValue);
    }
    if (this.confirm && detail.source !== 'reset') {
      this.triggerDeviceConfirmation(detail);
    } else {
      this.confirmedRaw = detail.rawValue;
    }
    if (this.speed) {
      this.dispatchSpeedChange();
    }
    if (
      this.effectiveValidateOn === 'change' ||
      this.effectiveValidateOn === 'input' ||
      this.effectiveValidateOn === 'always'
    ) {
      void this.validate({ show: true, silent: true });
    }
  }

  private mapCauseToInteractionType(
    cause?: WarSliderInteractionCause,
  ): WarSliderInteractionDetail['type'] {
    switch (cause) {
      case 'pointer':
        return 'drag';
      case 'track':
        return 'track';
      case 'keyboard':
        return 'keyboard';
      case 'wheel':
        return 'wheel';
      case 'button':
        return 'button';
      case 'preset':
        return 'preset';
      case 'hold':
        return 'hold';
      case 'reset':
        return 'reset';
      default:
        return 'drag';
    }
  }

  /** Cancels any pending debounced `war-slider-change` commit and clears the busy indicator. */
  cancelDebounce(): void {
    if (this.debounceTimer !== null) {
      this.clearScheduledTimeout(this.debounceTimer);
      this.debounceTimer = null;
    }
    this.pendingDebouncedDetail = null;
    if (this.debouncing) {
      this.debouncing = false;
      this.syncHostAttrs();
    }
  }

  /** Immediately flushes any pending debounced `war-slider-change` commit. */
  flushDebounce(): boolean {
    if (this.debounceTimer === null || !this.pendingDebouncedDetail) {
      return false;
    }
    this.clearScheduledTimeout(this.debounceTimer);
    this.debounceTimer = null;
    const pending = this.pendingDebouncedDetail;
    this.pendingDebouncedDetail = null;
    this.debouncing = false;
    this.syncHostAttrs();
    const committed = this.dispatchSliderEvent('war-slider-change', pending);
    if (committed) {
      this.onChangeCommitted(pending);
    }
    return committed;
  }

  /** Marks the slider as touched (visited) without modifying its value. */
  markTouched(): void {
    if (this.isTouched) return;
    this.isTouched = true;
    this.syncHostAttrs();
    if (this.effectiveValidateOn === 'blur') {
      void this.validate({ show: true, silent: true });
    }
  }

  /** Resets dirty and touched flags back to pristine/untouched without changing the value. */
  markPristine(): void {
    this.isDirty = false;
    this.isTouched = false;
    this.validationShown = false;
    this.syncHostAttrs();
  }

  /** Sets a custom constraint validation message (empty string clears it). */
  setCustomValidity(message: string): void {
    this.customValidityMessage = message || '';
    this.syncValidity();
    this.syncHostAttrs();
    this.requestUpdate();
  }

  private syncValidity(): void {
    if (!this.internals) return;
    if (this.disabled || this.readOnly) {
      this.internals.setValidity({});
      return;
    }
    const anchor = this.shadowRoot?.querySelector<HTMLElement>('.thumb') ?? undefined;
    if (this.isValueMissing) {
      this.internals.setValidity(
        { valueMissing: true },
        this.error.trim() || this.message('sliderRequired'),
        anchor,
      );
      return;
    }
    const customMsg =
      this.error.trim() ||
      this.customValidityMessage.trim() ||
      this.validationErrorList[0] ||
      (this.invalid ? this.message('sliderInvalidInput') : '');
    if (customMsg) {
      this.internals.setValidity({ customError: true }, customMsg, anchor);
      return;
    }
    this.internals.setValidity({});
  }

  /** Synchronously checks constraint validity and emits `war-slider-invalid` when invalid. */
  checkValidity(): boolean {
    this.syncValidity();
    const valid =
      !this.invalid &&
      this.activeErrorMessages.length === 0 &&
      (this.internals ? this.internals.checkValidity() : true);
    if (!valid) {
      this.dispatchInvalidEvent();
    }
    return valid;
  }

  /** Checks validity, reveals validation messages, and focuses the thumb if invalid. */
  reportValidity(): boolean {
    this.validationShown = true;
    this.syncValidity();
    this.syncHostAttrs();
    this.requestUpdate();
    const valid = this.checkValidity();
    if (!valid && this.isConnected) {
      const msg = this.activeErrorMessages[0] || this.message('sliderInvalidInput');
      this.enqueueAnnouncement('error', msg);
      this.internals?.reportValidity?.();
    }
    return valid;
  }

  /** Runs required + sync/async custom `validators`, updating errors, warnings, and `ElementInternals`. */
  async validate(options?: { show?: boolean; silent?: boolean }): Promise<boolean> {
    const token = ++this.validationToken;
    const show = options?.show ?? true;
    const silent = options?.silent ?? false;
    if (show) {
      this.validationShown = true;
    }

    const errors: string[] = [];
    const warnings: string[] = [];
    const validators = this.validators ?? [];

    if (validators.length > 0) {
      this.validating = true;
      this.requestUpdate();
    }

    const currentExternal = this.getValue();
    const currentRaw = this.internalRaw;

    try {
      const results = await Promise.all(
        validators.map(async (fn) => {
          try {
            return await fn(currentExternal, currentRaw, this);
          } catch (err) {
            const msg =
              err instanceof Error && err.message
                ? err.message
                : this.message('sliderInvalidInput');
            return { valid: false, message: msg, severity: 'error' as const };
          }
        }),
      );

      // Discard stale async validation results if a newer run started.
      if (token !== this.validationToken) {
        return this.activeErrorMessages.length === 0 && !this.invalid;
      }

      for (const res of results) {
        if (res === true || res === null || res === undefined || res === '') {
          continue;
        }
        if (res === false) {
          errors.push(this.message('sliderInvalidInput'));
        } else if (typeof res === 'string') {
          errors.push(res);
        } else if (typeof res === 'object') {
          const obj = res as Partial<WarSliderValidationResult>;
          if (obj.valid === false) {
            const msg = obj.message || this.message('sliderInvalidInput');
            if (obj.severity === 'warning') {
              warnings.push(msg);
            } else {
              errors.push(msg);
            }
          }
        }
      }
    } finally {
      if (token === this.validationToken) {
        this.validating = false;
      }
    }

    if (token !== this.validationToken) {
      return this.activeErrorMessages.length === 0 && !this.invalid;
    }

    this.validationErrorList = errors;
    this.validationWarningList = warnings;
    this.syncValidity();
    this.syncHostAttrs();
    this.requestUpdate();

    const allErrors = this.activeErrorMessages;
    const valid = !this.invalid && allErrors.length === 0;
    if (!valid) {
      this.dispatchInvalidEvent();
      if (!silent && this.isConnected && allErrors[0]) {
        this.enqueueAnnouncement('error', allErrors[0]);
      }
    }
    return valid;
  }

  private dispatchInvalidEvent(): void {
    const errors = this.activeErrorMessages;
    this.dispatchEvent(
      new CustomEvent<WarSliderInvalidDetail>('war-slider-invalid', {
        detail: {
          value: this.getValue(),
          rawValue: this.internalRaw,
          errors,
          message: errors[0] || this.message('sliderInvalidInput'),
        },
        bubbles: true,
        composed: true,
      }),
    );
  }

  /** Applies a preset by index, label, or `WarSliderPreset` object. */
  applyPreset(target: number | string | WarSliderPreset): boolean {
    if (this.isInteractionLocked) return false;
    const list = this.effectivePresets;
    let preset: WarSliderPreset | undefined;
    let index = -1;

    if (typeof target === 'number') {
      preset = list[target];
      index = target;
    } else if (typeof target === 'string') {
      index = list.findIndex((p) => p.label === target);
      preset = index >= 0 ? list[index] : undefined;
    } else if (target && typeof target === 'object') {
      preset = target;
      index = list.indexOf(target);
    }

    if (!preset || preset.disabled) return false;
    const parsed = this.parseExternalInput(preset.value);
    if (!parsed) return false;

    this.isTouched = true;
    const prevExternal = this.getValue();
    const prevRaw = this.internalRaw;
    const moved = this.applyRawChange(parsed.raw, {
      programmatic: false,
      source: 'user',
      cause: 'preset',
      emitInput: true,
      emitChange: true,
      feedback: true,
    });

    if (!moved && Math.abs(parsed.raw - prevRaw) < 1e-6) {
      this.recordInteraction(
        'preset',
        this.getValue(),
        this.internalRaw,
        prevExternal,
        0,
      );
    }

    this.dispatchEvent(
      new CustomEvent<WarSliderPresetDetail>('war-slider-preset-select', {
        detail: {
          preset,
          index,
          value: this.getValue(),
          rawValue: this.internalRaw,
        },
        bubbles: true,
        composed: true,
      }),
    );
    return true;
  }

  /** Confirms/acknowledges the active soft-limit warning until the value changes again. */
  confirmWarning(): void {
    const warnings = this.activeWarningMessages;
    if (warnings.length === 0) return;
    this.warningConfirmed = true;
    this.syncHostAttrs();
    this.requestUpdate();
    this.dispatchEvent(
      new CustomEvent<WarSliderWarningConfirmDetail>(
        'war-slider-warning-confirm',
        {
          detail: {
            value: this.getValue(),
            rawValue: this.internalRaw,
            message: warnings[0]!,
          },
          bubbles: true,
          composed: true,
        },
      ),
    );
    if (this.isConnected) {
      this.enqueueAnnouncement('status', this.message('sliderWarningConfirmed'));
    }
  }

  private checkWarnTransition(): void {
    const warnings = this.activeWarningMessages;
    const active = warnings.length > 0 && !this.warningConfirmed;
    if (active && !this.lastWarnActive && this.isConnected && warnings[0]) {
      this.enqueueAnnouncement('error', warnings[0]);
    }
    this.lastWarnActive = active;
  }

  // --- Linked sliders (SLID-A05-F08) ---

  private registerLinkGroup(): void {
    this.unregisterLinkGroup();
    const rawGroup = this.link.trim();
    if (!rawGroup || !this.isConnected) return;
    const prefix = this.tagPrefix?.trim();
    const groupName = prefix ? `${prefix}:${rawGroup}` : rawGroup;
    const root = this.getRootNode();
    let rootMap = LINKED_SLIDER_GROUPS.get(root);
    if (!rootMap) {
      rootMap = new Map();
      LINKED_SLIDER_GROUPS.set(root, rootMap);
    }
    let set = rootMap.get(groupName);
    if (!set) {
      set = new Set();
      rootMap.set(groupName, set);
    }
    set.add(this);
    this.registeredLinkGroup = groupName;
    this.registeredLinkRoot = root;
  }

  private unregisterLinkGroup(): void {
    if (!this.registeredLinkGroup || !this.registeredLinkRoot) return;
    const rootMap = LINKED_SLIDER_GROUPS.get(this.registeredLinkRoot);
    const set = rootMap?.get(this.registeredLinkGroup);
    if (set) {
      set.delete(this);
      if (set.size === 0) {
        rootMap?.delete(this.registeredLinkGroup);
      }
    }
    this.registeredLinkGroup = '';
    this.registeredLinkRoot = null;
  }

  private getLinkedPeers(): WarSlider[] {
    const rawGroup = this.link.trim();
    if (!rawGroup) return [];
    const prefix = this.tagPrefix?.trim();
    const groupName = prefix ? `${prefix}:${rawGroup}` : rawGroup;
    const root = this.registeredLinkRoot ?? this.getRootNode();
    const set = LINKED_SLIDER_GROUPS.get(root)?.get(groupName);
    if (!set) return [];
    const peers: WarSlider[] = [];
    for (const member of set) {
      if (member !== this && member.isConnected) {
        peers.push(member);
      }
    }
    return peers;
  }

  private computeLinkedRebalance(desiredRaw: number): {
    activeValue: number;
    peerUpdates: Array<{ peer: WarSlider; value: number }>;
    constrained: boolean;
  } | null {
    const total = this.total;
    if (total === null || !Number.isFinite(total)) return null;
    const peers = this.getLinkedPeers();
    if (peers.length === 0) return null;

    const specs: LinkedPeerSpec[] = peers.map((peer) => {
      const b = peer.bounds;
      return {
        value: peer.internalRaw,
        min: b.min,
        max: b.max,
        step: peer.effectiveStep,
        precision: peer.effectivePrecision,
        locked: peer.linkLocked || peer.disabled || peer.readOnly,
      };
    });

    const { min, max } = this.bounds;
    const result = rebalanceLinkedValues(
      desiredRaw,
      min,
      max,
      this.effectiveStep,
      this.effectivePrecision,
      specs,
      total,
    );

    const peerUpdates = peers.map((peer, idx) => ({
      peer,
      value: result.peerValues[idx]!,
    }));

    return {
      activeValue: result.activeValue,
      peerUpdates,
      constrained: result.constrained,
    };
  }

  private applyLinkedPeerUpdates(
    updates: Array<{ peer: WarSlider; value: number }>,
  ): void {
    const total = this.total;
    if (total === null || !Number.isFinite(total)) return;
    let anyChanged = false;
    const values: number[] = [this.internalRaw];

    for (const { peer, value } of updates) {
      values.push(value);
      if (Math.abs(peer.internalRaw - value) < 1e-9) continue;
      anyChanged = true;
      const prevExternal = peer.getValue();
      peer.rebalancing = true;
      try {
        peer.internalRaw = value;
        peer.hasExplicitValue = true;
        peer.value = peer.toExternalValue(value);
        peer.syncFormValue();
        peer.syncValidity();
        peer.syncHostAttrs();
        peer.syncToLinked();
        peer.requestUpdate();
        peer.dispatchSliderEvent('war-slider-change', {
          value: peer.getValue(),
          rawValue: value,
          previousValue: prevExternal,
          programmatic: true,
          source: 'sync',
          cause: 'sync',
        });
      } finally {
        peer.rebalancing = false;
      }
    }

    if (anyChanged) {
      this.dispatchEvent(
        new CustomEvent<WarSliderLinkUpdateDetail>('war-slider-link-update', {
          detail: {
            link: this.link,
            total,
            values,
            constrained: this.linkMessage.length > 0,
          },
          bubbles: true,
          composed: true,
        }),
      );
      if (this.isConnected) {
        this.enqueueAnnouncement(
          'status',
          this.linkMessage ||
            this.message('sliderLinkAdjusted', { total: String(total) }),
        );
      }
    }
  }

  // --- Submission & busy state (SLID-A05-F09) ---

  /** Runs validation and submits the current value through `onSubmit` with busy locking and retry support. */
  async submit(): Promise<boolean> {
    if (this.submitting || this.busy || this.disabled) return false;

    const token = ++this.submitToken;
    this.submitting = true;
    this.submitStatus = 'pending';
    this.submitMessage = '';
    this.syncHostAttrs();
    this.requestUpdate();

    const valid = await this.validate({ show: true });
    if (token !== this.submitToken) return false;
    if (!valid) {
      this.submitting = false;
      this.submitStatus = 'idle';
      this.syncHostAttrs();
      this.requestUpdate();
      return false;
    }

    const value = this.getValue();
    const rawValue = this.internalRaw;

    const allowed = this.dispatchEvent(
      new CustomEvent<WarSliderSubmitDetail>('war-slider-submit', {
        detail: { value, rawValue, status: 'pending' },
        bubbles: true,
        composed: true,
        cancelable: true,
      }),
    );
    if (!allowed) {
      this.submitting = false;
      this.submitStatus = 'idle';
      this.syncHostAttrs();
      this.requestUpdate();
      return false;
    }

    if (this.isConnected) {
      this.enqueueAnnouncement(
        'status',
        this.loadingLabel || this.message('sliderLoading'),
      );
    }

    try {
      if (typeof this.onSubmit === 'function') {
        await this.onSubmit(value, rawValue, this);
      }
      if (token !== this.submitToken) return false;
      this.submitting = false;
      this.submitStatus = 'success';
      this.submitMessage = this.message('sliderSubmitSuccess');
      this.recordInteraction('submit', value, rawValue, value, 0);
      this.syncHostAttrs();
      this.requestUpdate();
      this.dispatchEvent(
        new CustomEvent<WarSliderSubmitDetail>('war-slider-submit-success', {
          detail: {
            value,
            rawValue,
            status: 'success',
            message: this.submitMessage,
          },
          bubbles: true,
          composed: true,
        }),
      );
      if (this.isConnected) {
        this.enqueueAnnouncement('status', this.submitMessage);
      }
      return true;
    } catch (err) {
      if (token !== this.submitToken) return false;
      const errMsg =
        err instanceof Error && err.message
          ? err.message
          : this.message('sliderSubmitError');
      this.submitting = false;
      this.submitStatus = 'error';
      this.submitMessage = errMsg;
      this.lastFailedSource = 'handler';
      this.syncHostAttrs();
      this.requestUpdate();
      this.dispatchEvent(
        new CustomEvent<WarSliderSubmitDetail>('war-slider-submit-error', {
          detail: {
            value,
            rawValue,
            status: 'error',
            message: errMsg,
            error: err,
          },
          bubbles: true,
          composed: true,
        }),
      );
      this.dispatchEvent(
        new CustomEvent<WarSliderErrorDetail>('war-slider-error', {
          detail: {
            source: 'handler',
            message: errMsg,
            error: err,
            value,
            rawValue,
            attempts: 1,
            recoverable: true,
          },
          bubbles: true,
          composed: true,
        }),
      );
      if (this.isConnected) {
        this.enqueueAnnouncement('error', errMsg);
      }
      return false;
    }
  }

  /** Cancels any in-flight `submit()` operation and unlocks the slider. */
  cancelSubmit(): void {
    if (!this.submitting) return;
    this.submitToken += 1;
    this.submitting = false;
    this.submitStatus = 'idle';
    this.submitMessage = '';
    this.syncHostAttrs();
    this.requestUpdate();
    this.dispatchEvent(
      new CustomEvent<WarSliderSubmitDetail>('war-slider-submit-cancel', {
        detail: {
          value: this.getValue(),
          rawValue: this.internalRaw,
          status: 'canceled',
        },
        bubbles: true,
        composed: true,
      }),
    );
  }

  // --- Persistence (SLID-A05-F10) ---

  private getPersistStorageArea(): Storage | null {
    if (!this.persistKey.trim() || this.persistStorage === 'none') return null;
    try {
      const area =
        this.persistStorage === 'session'
          ? globalThis.sessionStorage
          : globalThis.localStorage;
      return area ?? null;
    } catch {
      return null;
    }
  }

  private persistCurrentValue(): void {
    const key = this.persistKey.trim();
    const area = this.getPersistStorageArea();
    if (!key || !area) return;
    try {
      const now = Date.now();
      const ttl =
        this.persistTtl !== null &&
        Number.isFinite(this.persistTtl) &&
        this.persistTtl > 0
          ? this.persistTtl
          : null;
      const payload = {
        v: Number.isFinite(this.persistVersion) ? this.persistVersion : 1,
        raw: this.internalRaw,
        value:
          this.getValue() instanceof Date
            ? (this.getValue() as Date).toISOString()
            : this.getValue(),
        savedAt: now,
        expiresAt: ttl !== null ? now + ttl : null,
      };
      area.setItem(key, JSON.stringify(payload));
    } catch {
      // Ignore storage quota or disabled-storage errors.
    }
  }

  /** Restores a previously persisted value under `persistKey`, clamping to current bounds. */
  restorePersistedValue(): boolean {
    const key = this.persistKey.trim();
    const area = this.getPersistStorageArea();
    if (!key || !area) return false;
    try {
      const rawJson = area.getItem(key);
      if (!rawJson) return false;
      const parsed = JSON.parse(rawJson) as {
        v?: number;
        raw?: number;
        value?: number | string;
        savedAt?: number;
        expiresAt?: number | null;
      };
      const expectedVersion = Number.isFinite(this.persistVersion)
        ? this.persistVersion
        : 1;
      if (parsed.v !== expectedVersion) {
        area.removeItem(key);
        return false;
      }
      if (
        typeof parsed.expiresAt === 'number' &&
        Date.now() > parsed.expiresAt
      ) {
        area.removeItem(key);
        return false;
      }
      const candidate =
        typeof parsed.raw === 'number' && Number.isFinite(parsed.raw)
          ? parsed.raw
          : parsed.value !== undefined
            ? this.parseExternalInput(parsed.value)?.raw ?? null
            : null;
      if (candidate === null) return false;

      this.hasExplicitValue = true;
      this.reconcileFromRaw(candidate, false);
      this.value = this.toExternalValue(this.internalRaw);
      this.syncFormValue();
      this.syncValidity();
      this.syncHostAttrs();
      this.requestUpdate();

      const savedAt = typeof parsed.savedAt === 'number' ? parsed.savedAt : Date.now();
      this.dispatchEvent(
        new CustomEvent<WarSliderRestoreDetail>('war-slider-restore', {
          detail: {
            key,
            value: this.getValue(),
            rawValue: this.internalRaw,
            savedAt,
          },
          bubbles: true,
          composed: true,
        }),
      );
      if (this.isConnected && this.restoredPersistKey !== key) {
        this.restoredPersistKey = key;
        this.enqueueAnnouncement(
          'status',
          this.message('sliderRestored', {
            value: this.getFormattedValue(true),
          }),
        );
      }
      return true;
    } catch {
      return false;
    }
  }

  /** Removes the persisted value stored under `persistKey`. */
  clearPersistedValue(): void {
    const key = this.persistKey.trim();
    const area = this.getPersistStorageArea();
    if (!key || !area) return;
    try {
      area.removeItem(key);
    } catch {
      // Ignore storage errors.
    }
    if (this.restoredPersistKey === key) {
      this.restoredPersistKey = '';
    }
  }

  // --- Analytics-free local usage hooks (SLID-A05-F12) ---

  private recordInteraction(
    type: WarSliderInteractionDetail['type'],
    value: number | string | Date,
    rawValue: number,
    previousValue: number | string | Date,
    delta: number,
  ): void {
    if (this.disabled) return;
    const now = Date.now();
    this.stats.interactions += 1;
    if (type === 'drag' || type === 'track' || type === 'hold') {
      this.stats.drags += 1;
    } else if (type === 'keyboard') {
      this.stats.keyPresses += 1;
    } else if (type === 'wheel') {
      this.stats.wheelSteps += 1;
    } else if (type === 'button') {
      this.stats.buttonClicks += 1;
    } else if (type === 'preset') {
      this.stats.presetSelections += 1;
    } else if (type === 'reset') {
      this.stats.resets += 1;
    }
    this.stats.minValue =
      this.stats.minValue === null
        ? rawValue
        : Math.min(this.stats.minValue, rawValue);
    this.stats.maxValue =
      this.stats.maxValue === null
        ? rawValue
        : Math.max(this.stats.maxValue, rawValue);
    this.stats.lastValue = rawValue;
    this.stats.lastInteractionAt = now;

    this.dispatchEvent(
      new CustomEvent<WarSliderInteractionDetail>('war-slider-interaction', {
        detail: {
          type,
          value,
          rawValue,
          previousValue,
          delta,
          timestamp: now,
        },
        bubbles: true,
        composed: true,
      }),
    );
  }

  /** Returns a plain clone of local in-memory interaction statistics (nothing is sent anywhere). */
  getStats(): WarSliderStats {
    return { ...this.stats };
  }

  /** Resets all local in-memory interaction statistics back to zero. */
  resetStats(): void {
    this.stats = {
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
  }

  // --- Haptic and sound feedback (SLID-A02-F08) ---

  private maybeTriggerFeedback(value: number, min: number, max: number): void {
    if (!this.haptics && !this.sound) return;
    const now = this.now();
    if (now - this.lastFeedbackAt < 30) return;

    const atLimit = value <= min || value >= max;
    const atStop = this.normalizedStops.length > 0;
    const atMark = this.normalizedMarks.some(
      (m) => Math.abs(m.rawValue - value) < 1e-6,
    );
    if (!atLimit && !atStop && !atMark) return;

    this.lastFeedbackAt = now;
    const kind = atLimit ? 'limit' : 'step';

    if (this.haptics) {
      try {
        if (
          typeof navigator !== 'undefined' &&
          typeof navigator.vibrate === 'function'
        ) {
          navigator.vibrate(kind === 'limit' ? 18 : 8);
        }
      } catch {
        // Ignore unsupported vibration APIs.
      }
    }

    if (this.sound) {
      this.playFeedbackTone(kind);
    }
  }

  private playFeedbackTone(kind: 'step' | 'limit'): void {
    try {
      const AudioCtor =
        globalThis.AudioContext ??
        (globalThis as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtor) return;
      if (!this.audioCtx) {
        this.audioCtx = new AudioCtor();
      }
      if (this.audioCtx.state === 'suspended') {
        void this.audioCtx.resume().catch(() => {});
      }
      const osc = this.audioCtx.createOscillator();
      const gain = this.audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.value = kind === 'limit' ? 660 : 440;
      gain.gain.value = 0.03;
      osc.connect(gain);
      gain.connect(this.audioCtx.destination);
      const t = this.audioCtx.currentTime;
      osc.start(t);
      osc.stop(t + 0.018);
    } catch {
      // Fail silently when Web Audio is unavailable or blocked.
    }
  }

  // --- Linked value display (SLID-A01-F12) ---

  private resolveLinkedTarget(): HTMLElement | null {
    if (!this.syncWith) return null;
    if (this.syncWith instanceof HTMLElement) return this.syncWith;
    if (typeof this.syncWith === 'string') {
      const selector = this.syncWith.trim();
      if (!selector) return null;
      const root = this.getRootNode();
      const scope: Document | ShadowRoot =
        root instanceof ShadowRoot ? root : this.ownerDocument;
      if (!selector.startsWith('#') && !selector.startsWith('.')) {
        const byId =
          'getElementById' in scope
            ? scope.getElementById(selector)
            : this.ownerDocument.getElementById(selector);
        if (byId) return byId;
      }
      try {
        return scope.querySelector<HTMLElement>(selector);
      } catch {
        return null;
      }
    }
    return null;
  }

  private attachLinkedElement(): void {
    const next = this.resolveLinkedTarget();
    if (next === this.linkedEl) {
      this.syncToLinked();
      return;
    }
    this.detachLinkedElement();
    this.linkedEl = next;
    if (this.linkedEl) {
      this.linkedEl.addEventListener('input', this.onLinkedInput);
      this.linkedEl.addEventListener('change', this.onLinkedChange);
      this.syncToLinked();
    }
  }

  private detachLinkedElement(): void {
    if (!this.linkedEl) return;
    this.linkedEl.removeEventListener('input', this.onLinkedInput);
    this.linkedEl.removeEventListener('change', this.onLinkedChange);
    this.linkedEl = null;
  }

  private syncToLinked(): void {
    if (!this.linkedEl || this.syncing) return;
    this.syncing = true;
    try {
      if (this.linkedEl instanceof HTMLInputElement) {
        const nextText =
          this.linkedEl.type === 'number'
            ? String(this.internalRaw)
            : this.getFormattedValue(false);
        if (this.linkedEl.value !== nextText) {
          this.linkedEl.value = nextText;
        }
        this.linkedEl.removeAttribute('aria-invalid');
      } else {
        const nextText = this.getFormattedValue(false);
        if (this.linkedEl.textContent !== nextText) {
          this.linkedEl.textContent = nextText;
        }
      }
    } finally {
      this.syncing = false;
    }
  }

  private readonly onLinkedInput = (event: Event): void => {
    this.handleLinkedEvent(event, false);
  };

  private readonly onLinkedChange = (event: Event): void => {
    this.handleLinkedEvent(event, true);
  };

  private handleLinkedEvent(event: Event, commit: boolean): void {
    if (this.syncing || this.disabled || this.readOnly) return;
    const target = event.target;
    if (!(target instanceof HTMLInputElement)) return;
    const rawText = target.value;

    const parsed =
      this.effectiveType === 'number' && this.normalizedStops.length === 0
        ? parseLocaleNumber(rawText, this.resolvedLocale)
        : (this.parseExternalInput(rawText)?.raw ?? null);

    if (parsed === null) {
      target.setAttribute('aria-invalid', 'true');
      this.dispatchEvent(
        new CustomEvent<WarSliderSyncErrorDetail>('war-slider-sync-error', {
          detail: {
            rawInput: rawText,
            message: this.message('sliderInvalidInput'),
          },
          bubbles: true,
          composed: true,
        }),
      );
      return;
    }

    target.removeAttribute('aria-invalid');
    this.syncing = true;
    try {
      this.applyRawChange(parsed, {
        programmatic: false,
        source: 'sync',
        cause: 'sync',
        emitInput: true,
        emitChange: commit,
      });
    } finally {
      this.syncing = false;
    }
    if (commit) {
      this.syncToLinked();
    }
  }

  // --- Magnet snapping helper (SLID-A02-F06) ---

  private applyPointerMagnet(raw: number): number {
    const { min, max } = this.bounds;
    const targets: NormalizedSliderMark[] = [];
    if (this.zoom) {
      const zCfg = resolveZoomConfig(
        this.zoom,
        min,
        max,
        this.resolveDefaultRaw(),
      );
      for (const lvl of zCfg.snapLevels) {
        targets.push({ rawValue: lvl, label: `${lvl}%` });
      }
      if (targets.length > 0) {
        const snappedZoom = applyMagnetSnap(raw, targets, zCfg.snapRadius);
        if (snappedZoom.snapped) return snappedZoom.value;
      }
    }
    if (this.magnet) {
      targets.push(...this.normalizedMarks);
      for (const marker of this.normalizedMarkers) {
        targets.push({ rawValue: marker.rawValue, label: marker.label });
      }
      if (targets.length === 0 && this.defaultValue !== null) {
        targets.push({ rawValue: this.resolveDefaultRaw(), label: '' });
      }
    } else {
      for (const marker of this.normalizedMarkers) {
        if (marker.snap) {
          targets.push({ rawValue: marker.rawValue, label: marker.label });
        }
      }
    }
    if (targets.length === 0) return raw;
    const span = max - min;
    const radius =
      typeof this.magnetRadius === 'number' &&
      Number.isFinite(this.magnetRadius) &&
      this.magnetRadius > 0
        ? this.magnetRadius
        : span > 0
          ? span * 0.05
          : 0;
    return applyMagnetSnap(raw, targets, radius).value;
  }

  // --- Pointer, track click, touch gesture, and precision drag (SLID-A02-F01, F02, F05, F06, F07) ---

  private rawFromPointer(
    clientX: number,
    clientY: number,
    offsetPx = 0,
  ): number | null {
    const { min, max } = this.bounds;
    const shape = this.effectiveShape;
    if (shape === 'arc' || shape === 'circle') {
      const arcEl = this.activeRenderRoot?.querySelector<HTMLElement>('.arc-wrap');
      if (!arcEl) return null;
      this.perfLayoutReadCount += 1;
      const rect = arcEl.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return null;
      const angles = resolveArcAngles(shape, this.startAngle, this.endAngle);
      const ratio = pointerToArcRatio(
        clientX,
        clientY,
        rect,
        angles.startDeg,
        angles.endDeg,
        this.isVisuallyReversed,
      );
      return ratioToValue(
        ratio,
        min,
        max,
        this.effectiveScale,
        this.scaleExponent,
        this.scaleFn,
      );
    }
    let rect = this.dragTrackRect;
    if (!rect) {
      const track = this.activeRenderRoot?.querySelector<HTMLElement>(
        '.track, .compare-stage',
      );
      if (!track) return null;
      this.perfLayoutReadCount += 1;
      rect = track.getBoundingClientRect();
    }
    let ratio: number;
    if (this.effectiveOrientation === 'vertical') {
      if (rect.height <= 0) return null;
      const fromTop = (clientY - offsetPx - rect.top) / rect.height;
      ratio = this.isVisuallyReversed ? fromTop : 1 - fromTop;
    } else {
      if (rect.width <= 0) return null;
      const fromLeft = (clientX - offsetPx - rect.left) / rect.width;
      ratio = this.isVisuallyReversed ? 1 - fromLeft : fromLeft;
    }
    const clampedRatio = Math.min(1, Math.max(0, ratio));
    return ratioToValue(
      clampedRatio,
      min,
      max,
      this.effectiveScale,
      this.scaleExponent,
      this.scaleFn,
    );
  }

  private triggerJumpAnimation(): void {
    if (!this.animateTrackClick || !this.animateChanges || this.effectiveReducedMotion) return;
    if (this.jumpTimer !== null) {
      this.clearScheduledTimeout(this.jumpTimer);
    }
    this.jumping = true;
    this.jumpTimer = this.scheduleTimeout(() => {
      this.jumping = false;
      this.jumpTimer = null;
    }, 180);
  }

  private clearJumpAnimation(): void {
    if (this.jumpTimer !== null) {
      this.clearScheduledTimeout(this.jumpTimer);
      this.jumpTimer = null;
    }
    this.jumping = false;
  }

  private onTrackPointerDown(event: PointerEvent): void {
    if (this.isInteractionLocked || this.pointerDisabled) return;
    if (event.button !== 0 && event.pointerType === 'mouse') return;

    const track = event.currentTarget as HTMLElement;
    this.focus();

    if (this.holdToFill) {
      this.pressed = true;
      this.startHold('pointer', event.pointerId, track);
      return;
    }

    const thumb = this.activeRenderRoot?.querySelector<HTMLElement>('.thumb');
    const onThumb = thumb ? event.composedPath().includes(thumb) : false;

    if (!this.trackClick && !onThumb) {
      return;
    }

    const cause: WarSliderInteractionCause = onThumb ? 'pointer' : 'track';

    // Defer touch value mutation when track allows page scrolling until horizontal/vertical intent is clear.
    if (
      event.pointerType === 'touch' &&
      this.effectiveTouchAction !== 'none' &&
      !onThumb
    ) {
      this.pressed = true;
      this.touchPending = {
        pointerId: event.pointerId,
        startX: event.clientX,
        startY: event.clientY,
        track,
        cause,
      };
      return;
    }

    let offsetPx = 0;
    if (onThumb && thumb) {
      this.perfLayoutReadCount += 1;
      const thumbRect = thumb.getBoundingClientRect();
      if (thumbRect.width > 0 && thumbRect.height > 0) {
        offsetPx =
          this.effectiveOrientation === 'vertical'
            ? event.clientY - (thumbRect.top + thumbRect.height / 2)
            : event.clientX - (thumbRect.left + thumbRect.width / 2);
      }
    }

    this.beginPointerDrag(
      event.pointerId,
      event.clientX,
      event.clientY,
      track,
      offsetPx,
      cause,
      !onThumb,
    );
  }

  private beginPointerDrag(
    pointerId: number,
    clientX: number,
    clientY: number,
    track: HTMLElement,
    offsetPx: number,
    cause: WarSliderInteractionCause,
    jumpToPointer: boolean,
  ): void {
    const startAllowed = this.dispatchSliderEvent('war-slider-input-start', {
      value: this.getValue(),
      rawValue: this.internalRaw,
      previousValue: this.getValue(),
      programmatic: false,
      source: 'user',
      cause,
    });
    if (!startAllowed) return;

    this.activePointerId = pointerId;
    this.dragging = true;
    this.pressed = true;
    if (this.perf && this.perfPendingRequestsInCycle > 0) {
      this.perfYieldedToInputCount += 1;
    }
    if (this.effectiveShape === 'linear') {
      this.perfLayoutReadCount += 1;
      this.dragTrackRect = track.getBoundingClientRect();
    }
    this.dragStartRaw = this.internalRaw;
    this.dragStartExternal = this.getValue();
    this.dragStartClientX = clientX;
    this.dragStartClientY = clientY;
    this.dragOffsetPx = offsetPx;
    this.dragCause = cause;
    this.dragChanged = false;
    this.precisionAnchorRaw = null;

    if (jumpToPointer) {
      this.triggerJumpAnimation();
    } else {
      this.clearJumpAnimation();
    }

    try {
      track.setPointerCapture?.(pointerId);
    } catch {
      // Synthetic pointer events in test environments may not support capture.
    }

    const raw = this.rawFromPointer(clientX, clientY, offsetPx);
    if (raw !== null) {
      const candidate = this.applyPointerMagnet(raw);
      const moved = this.applyRawChange(candidate, {
        programmatic: false,
        source: 'user',
        cause,
        emitInput: true,
        emitChange: false,
        feedback: true,
      });
      if (moved) this.dragChanged = true;
    }
  }

  private onTrackPointerMove(event: PointerEvent): void {
    if (this.seek && !this.dragging) {
      const hoverRaw = this.rawFromPointer(event.clientX, event.clientY, 0);
      if (hoverRaw !== null) {
        this.scrubHoverRaw = hoverRaw;
      }
    }
    if (this.isInteractionLocked) return;

    if (this.touchPending && this.touchPending.pointerId === event.pointerId) {
      const dx = Math.abs(event.clientX - this.touchPending.startX);
      const dy = Math.abs(event.clientY - this.touchPending.startY);
      const vertical = this.effectiveOrientation === 'vertical';
      const primary = vertical ? dy : dx;
      const cross = vertical ? dx : dy;
      if (primary > 6 && primary >= cross) {
        const pending = this.touchPending;
        this.touchPending = null;
        this.beginPointerDrag(
          event.pointerId,
          event.clientX,
          event.clientY,
          pending.track,
          0,
          pending.cause,
          true,
        );
      }
      return;
    }

    if (!this.dragging || this.activePointerId !== event.pointerId) {
      return;
    }

    this.clearJumpAnimation();

    const vertical = this.effectiveOrientation === 'vertical';
    const crossDelta = vertical
      ? event.clientX - this.dragStartClientX
      : event.clientY - this.dragStartClientY;
    const fineActive = event.altKey || Math.abs(crossDelta) > 48;
    const coarseActive = !fineActive && event.shiftKey;
    this.activeStepMode = fineActive
      ? 'fine'
      : coarseActive
        ? 'coarse'
        : 'normal';

    let candidate: number | null = null;
    let stepOverride: number | undefined;

    if (fineActive) {
      const pos = vertical ? event.clientY : event.clientX;
      if (this.precisionAnchorRaw === null) {
        this.precisionAnchorRaw = this.internalRaw;
        this.precisionAnchorPos = pos;
      }
      const track = event.currentTarget as HTMLElement;
      const rect = this.dragTrackRect ?? (() => {
        this.perfLayoutReadCount += 1;
        return track.getBoundingClientRect();
      })();
      const trackLen = vertical ? rect.height : rect.width;
      if (trackLen > 0) {
        const { min, max } = this.bounds;
        const deltaPx = pos - this.precisionAnchorPos;
        const signedPx =
          (vertical
            ? this.isVisuallyReversed
              ? deltaPx
              : -deltaPx
            : this.isVisuallyReversed
              ? -deltaPx
              : deltaPx) * 0.25;
        candidate =
          this.precisionAnchorRaw + (signedPx / trackLen) * (max - min);
        stepOverride = this.effectiveFineStep;
      }
    } else {
      this.precisionAnchorRaw = null;
      const raw = this.rawFromPointer(
        event.clientX,
        event.clientY,
        this.dragOffsetPx,
      );
      if (raw !== null) {
        candidate = coarseActive ? raw : this.applyPointerMagnet(raw);
        if (coarseActive) stepOverride = this.effectiveCoarseStep;
      }
    }

    if (candidate !== null) {
      const moved = this.applyRawChange(candidate, {
        programmatic: false,
        source: 'user',
        cause: this.dragCause,
        emitInput: true,
        emitChange: false,
        stepOverride,
        feedback: true,
      });
      if (moved) this.dragChanged = true;
    }
  }

  private onTrackPointerUp(event: PointerEvent): void {
    if (this.holding && this.holdSource === 'pointer') {
      if (this.holdPointerId === event.pointerId) {
        this.cancelHold(true);
      }
      return;
    }

    if (this.touchPending && this.touchPending.pointerId === event.pointerId) {
      const pending = this.touchPending;
      this.touchPending = null;
      this.pressed = false;
      if (this.trackClick) {
        this.beginPointerDrag(
          event.pointerId,
          event.clientX,
          event.clientY,
          pending.track,
          0,
          'track',
          true,
        );
        this.finishPointerDrag(pending.track, event.pointerId);
      }
      return;
    }

    if (!this.dragging || this.activePointerId !== event.pointerId) return;
    this.finishPointerDrag(event.currentTarget as HTMLElement, event.pointerId);
  }

  private onTrackLostPointerCapture(event: PointerEvent): void {
    if (this.holding && this.holdSource === 'pointer') {
      if (this.holdPointerId === event.pointerId) {
        this.cancelHold(true);
      }
      return;
    }
    if (!this.dragging || this.activePointerId !== event.pointerId) return;
    this.finishPointerDrag(event.currentTarget as HTMLElement, event.pointerId);
  }

  private finishPointerDrag(track: HTMLElement, pointerId: number): void {
    try {
      if (track.hasPointerCapture?.(pointerId)) {
        track.releasePointerCapture(pointerId);
      } else {
        track.releasePointerCapture?.(pointerId);
      }
    } catch {
      // Ignore if capture was not set.
    }

    const wasChanged =
      this.dragChanged || this.internalRaw !== this.dragStartRaw;
    const startRaw = this.dragStartRaw;
    const startExternal = this.dragStartExternal;
    const cause = this.dragCause;

    this.dragging = false;
    this.pressed = false;
    this.activePointerId = null;
    this.dragTrackRect = null;
    this.dragChanged = false;
    this.precisionAnchorRaw = null;
    this.activeStepMode = 'normal';

    this.dispatchSliderEvent('war-slider-input-end', {
      value: this.getValue(),
      rawValue: this.internalRaw,
      previousValue: startExternal,
      programmatic: false,
      source: 'user',
      cause,
    });

    if (wasChanged) {
      const committed = this.scheduleOrDispatchChange({
        value: this.getValue(),
        rawValue: this.internalRaw,
        previousValue: startExternal,
        programmatic: false,
        source: 'user',
        cause,
      });
      if (!committed && !this.controlled) {
        this.internalRaw = startRaw;
        this.value = startExternal;
        this.syncFormValue();
        this.syncHostAttrs();
        this.syncToLinked();
        this.requestUpdate();
        return;
      }
      if (this.isConnected && this.effectiveDebounce === 0) {
        this.announceValueChangeIfEnabled();
      }
    } else if (this.pendingStreamRaw !== null && !this.controlled) {
      const deferred = this.pendingStreamRaw;
      this.pendingStreamRaw = null;
      this.applyStreamRaw(deferred);
    }
  }

  private cancelDrag(): void {
    this.dragging = false;
    this.pressed = false;
    this.activePointerId = null;
    this.dragTrackRect = null;
    this.dragChanged = false;
    this.touchPending = null;
    this.precisionAnchorRaw = null;
    this.activeStepMode = 'normal';
    this.clearJumpAnimation();
  }

  // --- Mouse wheel adjustment (SLID-A02-F04) ---

  private isEventInsideBase(event: Event): boolean {
    const base = this.activeRenderRoot?.querySelector('.base');
    return base ? event.composedPath().includes(base) : false;
  }

  private readonly onHostWheel = (event: WheelEvent): void => {
    if (!this.wheel || this.isInteractionLocked || this.holdToFill) {
      return;
    }
    const modifier = this.effectiveWheelModifier;
    if (!matchesWheelModifier(event, modifier)) {
      return;
    }
    if (
      !this.focused &&
      !this.hovering &&
      !this.getShadowActiveElement() &&
      !this.isEventInsideBase(event)
    ) {
      return;
    }

    const delta = normalizeWheelDelta(event, this.isVisuallyReversed);
    if (delta === 0) return;

    event.preventDefault();

    this.wheelDeltaAcc += delta;
    if (this.wheelResetTimer !== null) {
      this.clearScheduledTimeout(this.wheelResetTimer);
    }
    this.wheelResetTimer = this.scheduleTimeout(() => {
      this.wheelDeltaAcc = 0;
      this.wheelResetTimer = null;
    }, 150);

    const threshold = 12;
    if (Math.abs(this.wheelDeltaAcc) < threshold) return;

    const steps = Math.trunc(this.wheelDeltaAcc / threshold);
    this.wheelDeltaAcc -= steps * threshold;

    const useFine = modifier !== 'alt' && event.altKey;
    const useCoarse = modifier !== 'shift' && !useFine && event.shiftKey;
    const stepSize = useFine
      ? this.effectiveFineStep
      : useCoarse
        ? this.effectiveCoarseStep
        : this.effectiveStep;

    const prevExternal = this.getValue();
    const startAllowed = this.dispatchSliderEvent('war-slider-input-start', {
      value: prevExternal,
      rawValue: this.internalRaw,
      previousValue: prevExternal,
      programmatic: false,
      source: 'user',
      cause: 'wheel',
    });
    if (!startAllowed) return;

    const moved = this.applyRawChange(this.internalRaw + steps * stepSize, {
      programmatic: false,
      source: 'user',
      cause: 'wheel',
      emitInput: true,
      emitChange: false,
      stepOverride: useFine ? stepSize : undefined,
      feedback: true,
    });

    this.dispatchSliderEvent('war-slider-input-end', {
      value: this.getValue(),
      rawValue: this.internalRaw,
      previousValue: prevExternal,
      programmatic: false,
      source: 'user',
      cause: 'wheel',
    });

    if (moved) {
      const committed = this.scheduleOrDispatchChange({
        value: this.getValue(),
        rawValue: this.internalRaw,
        previousValue: prevExternal,
        programmatic: false,
        source: 'user',
        cause: 'wheel',
      });
      if (!committed && !this.controlled) {
        const parsedPrev = this.parseExternalInput(prevExternal);
        if (parsedPrev) {
          this.internalRaw = parsedPrev.raw;
          this.value = prevExternal;
          this.syncFormValue();
          this.syncHostAttrs();
          this.syncToLinked();
          this.requestUpdate();
        }
        return;
      }
      if (this.isConnected && this.effectiveDebounce === 0) {
        this.announceValueChangeIfEnabled();
      }
    } else if (this.pendingStreamRaw !== null && !this.controlled) {
      const deferred = this.pendingStreamRaw;
      this.pendingStreamRaw = null;
      this.applyStreamRaw(deferred);
    }
  };

  // --- Keyboard interaction (SLID-A02-F03, F05, F11, F12) ---

  private syncKeyboardStepMode(event: KeyboardEvent): void {
    if (event.altKey) this.activeStepMode = 'fine';
    else if (event.shiftKey) this.activeStepMode = 'coarse';
    else this.activeStepMode = 'normal';
  }

  private onThumbKeyDown(event: KeyboardEvent): void {
    if (this.isInteractionLocked) return;
    if (event.isComposing || event.key === 'Process' || event.keyCode === 229) {
      return;
    }

    if (
      event.key === 'Shift' ||
      event.key === 'Alt' ||
      event.key === 'Control' ||
      event.key === 'Meta'
    ) {
      this.syncKeyboardStepMode(event);
      return;
    }

    // Never intercept browser shortcuts when Ctrl or Meta is held unless explicitly mapped.
    const hasCustomBinding = Boolean(this.keymap?.[event.key]);
    if ((event.ctrlKey || event.metaKey) && !hasCustomBinding) {
      return;
    }

    if (event.key === 'Escape' && !hasCustomBinding) {
      if (this.holding && this.holdSource === 'keyboard') {
        event.preventDefault();
        event.stopPropagation();
        this.pressed = false;
        this.cancelHold(true);
        return;
      }
      if (this.isTooltipVisible) {
        event.preventDefault();
        event.stopPropagation();
        this.dismissTooltip(true);
        return;
      }
      return;
    }

    if (this.holdToFill && (event.key === ' ' || event.key === 'Enter')) {
      event.preventDefault();
      if (!event.repeat) {
        this.pressed = true;
        this.startHold('keyboard');
      }
      return;
    }

    const vertical = this.effectiveOrientation === 'vertical';
    const action = resolveKeyAction(
      event.key,
      this.keymap,
      vertical,
      this.isVisuallyReversed,
    );
    if (!action) return;

    event.preventDefault();
    this.syncKeyboardStepMode(event);
    this.dispatchEvent(
      new CustomEvent<WarSliderKeymapActionDetail>('war-slider-keymap-action', {
        detail: { key: event.key, action },
        bubbles: true,
        composed: true,
      }),
    );

    if (action === 'dismiss') {
      this.dismissTooltip(true);
      return;
    }
    if (action === 'tooltip') {
      this.toggleTooltipByKey();
      return;
    }
    if (action === 'reset') {
      this.reset();
      return;
    }

    const { min, max } = this.bounds;
    const isPage = action === 'pageUp' || action === 'pageDown';
    const useFine = !isPage && event.altKey;
    const useCoarse = isPage || event.shiftKey;
    const stepSize = useFine
      ? this.effectiveFineStep
      : useCoarse
        ? this.effectiveCoarseStep
        : this.effectiveStep;

    let nextRaw: number;
    const nonLinear = this.effectiveScale !== 'linear';
    if (action === 'min') {
      nextRaw = min;
    } else if (action === 'max') {
      nextRaw = max;
    } else if (nonLinear) {
      const dir = action === 'increment' || action === 'pageUp' ? 1 : -1;
      const currentRatio = valueToRatio(
        this.internalRaw,
        min,
        max,
        this.effectiveScale,
        this.scaleExponent,
        this.scaleFn,
      );
      const ratioStep = useFine ? 0.01 : useCoarse ? 0.2 : 0.05;
      const nextRatio = Math.min(1, Math.max(0, currentRatio + dir * ratioStep));
      nextRaw = ratioToValue(
        nextRatio,
        min,
        max,
        this.effectiveScale,
        this.scaleExponent,
        this.scaleFn,
      );
    } else {
      switch (action) {
        case 'increment':
        case 'pageUp':
          nextRaw = this.internalRaw + stepSize;
          break;
        case 'decrement':
        case 'pageDown':
          nextRaw = this.internalRaw - stepSize;
          break;
      }
    }

    if (!event.repeat && !this.keyRepeating) {
      const prevExternal = this.getValue();
      const startAllowed = this.dispatchSliderEvent('war-slider-input-start', {
        value: prevExternal,
        rawValue: this.internalRaw,
        previousValue: prevExternal,
        programmatic: false,
        source: 'user',
        cause: 'keyboard',
      });
      if (!startAllowed) return;

      this.keyRepeatStartRaw = this.internalRaw;
      this.keyRepeatStartExternal = prevExternal;
      this.keyRepeatChanged = false;
    }

    if (event.repeat) {
      this.keyRepeating = true;
      const moved = this.applyRawChange(nextRaw, {
        programmatic: false,
        source: 'user',
        cause: 'keyboard',
        emitInput: true,
        emitChange: false,
        stepOverride: useFine ? stepSize : undefined,
        feedback: true,
      });
      if (moved) this.keyRepeatChanged = true;
      return;
    }

    const prevRaw = this.internalRaw;
    const prevExternal = this.getValue();
    const moved = this.applyRawChange(nextRaw, {
      programmatic: false,
      source: 'user',
      cause: 'keyboard',
      emitInput: true,
      emitChange: false,
      stepOverride: useFine ? stepSize : undefined,
      feedback: true,
    });

    this.dispatchSliderEvent('war-slider-input-end', {
      value: this.getValue(),
      rawValue: this.internalRaw,
      previousValue: prevExternal,
      programmatic: false,
      source: 'user',
      cause: 'keyboard',
    });

    if (moved) {
      if (this.effectiveCommitOn === 'release') {
        if (!this.keyReleasePending) {
          this.keyReleasePending = true;
          this.keyReleaseStartRaw = prevRaw;
          this.keyReleaseStartExternal = prevExternal;
        }
        return;
      }
      const committed = this.scheduleOrDispatchChange({
        value: this.getValue(),
        rawValue: this.internalRaw,
        previousValue: prevExternal,
        programmatic: false,
        source: 'user',
        cause: 'keyboard',
      });
      if (!committed && !this.controlled) {
        this.internalRaw = prevRaw;
        this.value = prevExternal;
        this.syncFormValue();
        this.syncHostAttrs();
        this.syncToLinked();
        this.requestUpdate();
        return;
      }
      if (this.isConnected && this.effectiveDebounce === 0) {
        this.announceValueChangeIfEnabled();
      }
    } else if (this.pendingStreamRaw !== null && !this.controlled) {
      const deferred = this.pendingStreamRaw;
      this.pendingStreamRaw = null;
      this.applyStreamRaw(deferred);
    }
  }

  private flushPendingKeyRelease(): void {
    if (!this.keyReleasePending) return;
    const startRaw = this.keyReleaseStartRaw;
    const startExternal = this.keyReleaseStartExternal;
    this.keyReleasePending = false;
    const committed = this.scheduleOrDispatchChange({
      value: this.getValue(),
      rawValue: this.internalRaw,
      previousValue: startExternal,
      programmatic: false,
      source: 'user',
      cause: 'keyboard',
    });
    if (!committed && !this.controlled) {
      this.internalRaw = startRaw;
      this.value = startExternal;
      this.syncFormValue();
      this.syncHostAttrs();
      this.syncToLinked();
      this.requestUpdate();
    } else if (this.isConnected && this.effectiveDebounce === 0) {
      this.announceValueChangeIfEnabled();
    }
  }

  private onThumbKeyUp(event: KeyboardEvent): void {
    this.syncKeyboardStepMode(event);

    if (
      this.holding &&
      this.holdSource === 'keyboard' &&
      (event.key === ' ' || event.key === 'Enter')
    ) {
      this.pressed = false;
      this.cancelHold(true);
      return;
    }

    this.flushPendingKeyRelease();
    this.finishKeyRepeat();
  }

  private finishKeyRepeat(): void {
    if (!this.keyRepeating) return;
    const startRaw = this.keyRepeatStartRaw;
    const startExternal = this.keyRepeatStartExternal;
    const wasChanged =
      this.keyRepeatChanged || this.internalRaw !== startRaw;

    this.keyRepeating = false;
    this.keyRepeatChanged = false;

    this.dispatchSliderEvent('war-slider-input-end', {
      value: this.getValue(),
      rawValue: this.internalRaw,
      previousValue: startExternal,
      programmatic: false,
      source: 'user',
      cause: 'keyboard',
    });

    if (wasChanged) {
      const committed = this.scheduleOrDispatchChange({
        value: this.getValue(),
        rawValue: this.internalRaw,
        previousValue: startExternal,
        programmatic: false,
        source: 'user',
        cause: 'keyboard',
      });
      if (!committed && !this.controlled) {
        this.internalRaw = startRaw;
        this.value = startExternal;
        this.syncFormValue();
        this.syncHostAttrs();
        this.syncToLinked();
        this.requestUpdate();
      } else if (this.isConnected && this.effectiveDebounce === 0) {
        this.announceValueChangeIfEnabled();
      }
    }
  }

  // --- Increment / decrement buttons (SLID-A02-F09) ---

  private stepByButton(dir: -1 | 1): boolean {
    const { min, max } = this.bounds;
    const next = this.internalRaw + dir * this.effectiveStep;
    const moved = this.applyRawChange(next, {
      programmatic: false,
      source: 'user',
      cause: 'button',
      emitInput: true,
      emitChange: false,
      feedback: true,
    });
    if (
      (dir === -1 && this.internalRaw <= min) ||
      (dir === 1 && this.internalRaw >= max)
    ) {
      this.clearRepeatTimers();
    }
    return moved;
  }

  private onStepButtonPointerDown(dir: -1 | 1, event: PointerEvent): void {
    if (this.isInteractionLocked) return;
    if (event.button !== 0 && event.pointerType === 'mouse') return;

    const { min, max } = this.bounds;
    if (
      (dir === -1 && this.internalRaw <= min) ||
      (dir === 1 && this.internalRaw >= max)
    ) {
      return;
    }

    const startAllowed = this.dispatchSliderEvent('war-slider-input-start', {
      value: this.getValue(),
      rawValue: this.internalRaw,
      previousValue: this.getValue(),
      programmatic: false,
      source: 'user',
      cause: 'button',
    });
    if (!startAllowed) return;

    this.buttonPointerHandled = true;
    this.buttonActiveDir = dir;
    this.buttonStartRaw = this.internalRaw;
    this.buttonStartExternal = this.getValue();
    this.buttonChanged = false;

    const btn = event.currentTarget as HTMLElement;
    try {
      btn.setPointerCapture?.(event.pointerId);
    } catch {
      // Ignore capture errors in synthetic test environments.
    }

    if (this.stepByButton(dir)) {
      this.buttonChanged = true;
    }

    if (this.repeat) {
      const delay = Math.max(50, Number(this.repeatDelay) || 400);
      const interval = Math.max(16, Number(this.repeatInterval) || 80);
      this.clearRepeatTimers();
      this.repeatDelayTimer = this.scheduleTimeout(() => {
        this.repeatDelayTimer = null;
        this.repeatIntervalTimer = this.scheduleIntervalTimer(() => {
          if (this.isInteractionLocked || this.buttonActiveDir !== dir) {
            this.finishButtonRepeat();
            return;
          }
          if (this.stepByButton(dir)) {
            this.buttonChanged = true;
          }
        }, interval);
      }, delay);
    }
  }

  private onStepButtonPointerUp(): void {
    this.finishButtonRepeat();
  }

  private onStepButtonClick(dir: -1 | 1): void {
    if (this.buttonPointerHandled) {
      this.buttonPointerHandled = false;
      return;
    }
    if (this.isInteractionLocked) return;
    const { min, max } = this.bounds;
    if (
      (dir === -1 && this.internalRaw <= min) ||
      (dir === 1 && this.internalRaw >= max)
    ) {
      return;
    }

    const prevRaw = this.internalRaw;
    const prevExternal = this.getValue();
    const startAllowed = this.dispatchSliderEvent('war-slider-input-start', {
      value: prevExternal,
      rawValue: prevRaw,
      previousValue: prevExternal,
      programmatic: false,
      source: 'user',
      cause: 'button',
    });
    if (!startAllowed) return;

    const moved = this.stepByButton(dir);

    this.dispatchSliderEvent('war-slider-input-end', {
      value: this.getValue(),
      rawValue: this.internalRaw,
      previousValue: prevExternal,
      programmatic: false,
      source: 'user',
      cause: 'button',
    });

    if (moved) {
      const committed = this.scheduleOrDispatchChange({
        value: this.getValue(),
        rawValue: this.internalRaw,
        previousValue: prevExternal,
        programmatic: false,
        source: 'user',
        cause: 'button',
      });
      if (!committed && !this.controlled) {
        this.internalRaw = prevRaw;
        this.value = prevExternal;
        this.syncFormValue();
        this.syncHostAttrs();
        this.syncToLinked();
        this.requestUpdate();
      } else if (this.isConnected && this.effectiveDebounce === 0) {
        this.announceValueChangeIfEnabled();
      }
    }
  }

  private clearRepeatTimers(): void {
    if (this.repeatDelayTimer !== null) {
      this.clearScheduledTimeout(this.repeatDelayTimer);
      this.repeatDelayTimer = null;
    }
    if (this.repeatIntervalTimer !== null) {
      this.clearScheduledInterval(this.repeatIntervalTimer);
      this.repeatIntervalTimer = null;
    }
  }

  private finishButtonRepeat(): void {
    this.clearRepeatTimers();
    if (this.buttonActiveDir === null) return;

    const startRaw = this.buttonStartRaw;
    const startExternal = this.buttonStartExternal;
    const wasChanged = this.buttonChanged || this.internalRaw !== startRaw;

    this.buttonActiveDir = null;
    this.buttonChanged = false;

    this.dispatchSliderEvent('war-slider-input-end', {
      value: this.getValue(),
      rawValue: this.internalRaw,
      previousValue: startExternal,
      programmatic: false,
      source: 'user',
      cause: 'button',
    });

    if (wasChanged) {
      const committed = this.scheduleOrDispatchChange({
        value: this.getValue(),
        rawValue: this.internalRaw,
        previousValue: startExternal,
        programmatic: false,
        source: 'user',
        cause: 'button',
      });
      if (!committed && !this.controlled) {
        this.internalRaw = startRaw;
        this.value = startExternal;
        this.syncFormValue();
        this.syncHostAttrs();
        this.syncToLinked();
        this.requestUpdate();
      } else if (this.isConnected && this.effectiveDebounce === 0) {
        this.announceValueChangeIfEnabled();
      }
    }
  }

  // --- Hold to fill and long press (SLID-A02-F12) ---

  private startHold(
    source: 'pointer' | 'keyboard',
    pointerId?: number,
    captureEl?: HTMLElement,
  ): void {
    if (this.holding || this.disabled || this.readOnly) return;

    const startAllowed = this.dispatchSliderEvent('war-slider-input-start', {
      value: this.getValue(),
      rawValue: this.internalRaw,
      previousValue: this.getValue(),
      programmatic: false,
      source: 'user',
      cause: 'hold',
    });
    if (!startAllowed) {
      this.pressed = false;
      return;
    }

    if (source === 'pointer' && captureEl && pointerId !== undefined) {
      try {
        captureEl.setPointerCapture?.(pointerId);
      } catch {
        // Ignore capture errors in synthetic tests.
      }
    }

    const duration = Math.max(100, Number(this.holdDuration) || 1500);
    this.holding = true;
    this.holdSource = source;
    this.holdPointerId = pointerId ?? null;
    this.holdStartRaw = this.internalRaw;
    this.holdStartExternal = this.getValue();
    this.holdStartedAt = this.now();
    this.holdLastMilestone = 0;

    this.holdTimer = this.scheduleIntervalTimer(() => {
      if (!this.holding || this.disabled || this.readOnly) {
        this.cancelHold(false);
        return;
      }
      const { min, max } = this.bounds;
      const elapsed = this.now() - this.holdStartedAt;
      const progress = Math.min(1, Math.max(0, elapsed / duration));
      const targetRaw =
        this.holdStartRaw + progress * (max - this.holdStartRaw);

      if (progress >= 1) {
        this.completeHold(max, elapsed);
        return;
      }

      const span = max - min;
      const pct =
        span > 0 ? Math.round(((targetRaw - min) / span) * 100) : 100;
      const milestone = Math.floor(pct / 25) * 25;
      if (milestone >= 25 && milestone > this.holdLastMilestone && milestone < 100) {
        this.holdLastMilestone = milestone;
        if (this.isConnected) {
          this.enqueueAnnouncement(
            'status',
            this.message('sliderHoldProgress', { percent: milestone }),
          );
        }
      }

      this.applyRawChange(targetRaw, {
        programmatic: false,
        source: 'user',
        cause: 'hold',
        emitInput: true,
        emitChange: false,
        skipSnap: true,
        feedback: false,
      });
    }, 16);
  }

  private completeHold(maxRaw: number, elapsed: number): void {
    this.clearHoldTimer();
    const startExternal = this.holdStartExternal;
    this.holding = false;
    this.pressed = false;
    this.holdSource = null;
    this.holdPointerId = null;

    this.applyRawChange(maxRaw, {
      programmatic: false,
      source: 'user',
      cause: 'hold',
      emitInput: true,
      emitChange: false,
      feedback: true,
    });

    this.dispatchSliderEvent('war-slider-input-end', {
      value: this.getValue(),
      rawValue: this.internalRaw,
      previousValue: startExternal,
      programmatic: false,
      source: 'user',
      cause: 'hold',
    });

    const committed = this.scheduleOrDispatchChange({
      value: this.getValue(),
      rawValue: this.internalRaw,
      previousValue: startExternal,
      programmatic: false,
      source: 'user',
      cause: 'hold',
    });

    if (committed || this.controlled) {
      this.dispatchHoldEvent('war-slider-hold-complete', {
        value: this.getValue(),
        rawValue: this.internalRaw,
        previousValue: startExternal,
        duration: elapsed,
      });
      if (this.isConnected) {
        this.enqueueAnnouncement(
          'status',
          this.message('sliderHoldComplete', {
            value: this.getFormattedValue(true),
          }),
        );
      }
    }
  }

  private cancelHold(announce: boolean): void {
    if (!this.holding) return;
    this.clearHoldTimer();
    const elapsed = this.now() - this.holdStartedAt;
    const startRaw = this.holdStartRaw;
    const startExternal = this.holdStartExternal;

    this.holding = false;
    this.pressed = false;
    this.holdSource = null;
    this.holdPointerId = null;

    if (this.holdResetOnRelease && !this.controlled) {
      this.internalRaw = startRaw;
      this.value = startExternal;
      this.syncFormValue();
      this.syncHostAttrs();
      this.syncToLinked();
      this.requestUpdate();
    }

    this.dispatchHoldEvent('war-slider-hold-cancel', {
      value: this.getValue(),
      rawValue: this.internalRaw,
      previousValue: startExternal,
      duration: elapsed,
    });

    this.dispatchSliderEvent('war-slider-input-end', {
      value: this.getValue(),
      rawValue: this.internalRaw,
      previousValue: startExternal,
      programmatic: false,
      source: 'user',
      cause: 'hold',
    });

    if (announce && this.isConnected) {
      this.enqueueAnnouncement('status', this.message('sliderHoldCanceled'));
    }
  }

  private clearHoldTimer(): void {
    if (this.holdTimer !== null) {
      this.clearScheduledInterval(this.holdTimer);
      this.holdTimer = null;
    }
  }

  private cancelAllInteractions(): void {
    this.cancelDrag();
    this.finishKeyRepeat();
    this.clearRepeatTimers();
    this.buttonActiveDir = null;
    this.buttonChanged = false;
    this.cancelHold(false);
    if (this.wheelResetTimer !== null) {
      this.clearScheduledTimeout(this.wheelResetTimer);
      this.wheelResetTimer = null;
    }
    this.wheelDeltaAcc = 0;
  }

  /** Dispatches `war-slider-retry` and recovers from a submission or boundary error. */
  retry(): void {
    const failedSource = this.lastFailedSource;
    this.clearBoundaryError();
    this.dispatchEvent(
      new CustomEvent<WarSliderRetryDetail>('war-slider-retry', {
        detail: { value: this.getValue(), rawValue: this.internalRaw },
        bubbles: true,
        composed: true,
      }),
    );
    if (this.submitStatus === 'error' && typeof this.onSubmit === 'function') {
      void this.submit();
      return;
    }
    if (failedSource === 'adapter' && this.adapter && this.model !== undefined) {
      this.applyModelWithAdapter(this.model, false);
    } else {
      this.requestUpdate();
    }
  }

  /** Opens the floating popover panel (when `floating` is enabled). */
  openPopover(): void {
    if (!this.floating || this.disabled || this.popoverOpen) return;
    this.popoverOpen = true;
    this.dispatchEvent(
      new CustomEvent<WarSliderPopoverDetail>('war-slider-popover-open', {
        detail: {
          open: true,
          value: this.getValue(),
          rawValue: this.internalRaw,
        },
        bubbles: true,
        composed: true,
      }),
    );
    void this.updateComplete.then(() => {
      const thumb = this.activeRenderRoot?.querySelector<HTMLElement>('.thumb');
      thumb?.focus();
    });
  }

  /** Closes the floating popover panel and optionally restores focus to the trigger button. */
  closePopover(restoreFocus = true): void {
    if (!this.popoverOpen) return;
    this.popoverOpen = false;
    this.dispatchEvent(
      new CustomEvent<WarSliderPopoverDetail>('war-slider-popover-close', {
        detail: {
          open: false,
          value: this.getValue(),
          rawValue: this.internalRaw,
        },
        bubbles: true,
        composed: true,
      }),
    );
    if (restoreFocus) {
      void this.updateComplete.then(() => {
        const trigger =
          this.shadowRoot?.querySelector<HTMLButtonElement>('.popover-trigger');
        trigger?.focus();
      });
    }
  }

  private togglePopoverPanel(): void {
    if (this.popoverOpen) {
      this.closePopover(true);
    } else {
      this.openPopover();
    }
  }

  private onPopoverApply(): void {
    this.dispatchEvent(
      new CustomEvent<WarSliderPopoverDetail>('war-slider-popover-apply', {
        detail: {
          open: false,
          value: this.getValue(),
          rawValue: this.internalRaw,
        },
        bubbles: true,
        composed: true,
      }),
    );
    this.closePopover(true);
  }

  private onPopoverKeyDown(event: KeyboardEvent): void {
    if (event.key === 'Escape' && this.popoverOpen) {
      event.preventDefault();
      event.stopPropagation();
      this.closePopover(true);
    }
  }

  private readonly onDocumentPointerDown = (event: PointerEvent): void => {
    if (!this.popoverOpen) return;
    const path = event.composedPath();
    if (
      !path.includes(this) &&
      (!this.portalHostEl || !path.includes(this.portalHostEl))
    ) {
      this.closePopover(false);
    }
  };

  private bindPopoverOutside(): void {
    if (this.popoverOutsideBound) return;
    const doc = this.ownerDocument;
    if (!doc) return;
    doc.addEventListener('pointerdown', this.onDocumentPointerDown, true);
    this.popoverOutsideBound = true;
  }

  private unbindPopoverOutside(): void {
    if (!this.popoverOutsideBound) return;
    const doc = this.ownerDocument;
    doc?.removeEventListener('pointerdown', this.onDocumentPointerDown, true);
    this.popoverOutsideBound = false;
  }

  private onThumbFocus(): void {
    this.focused = true;
    this.tooltipDismissed = false;
    const thumb = this.activeRenderRoot?.querySelector<HTMLElement>('.thumb');
    let fv = false;
    try {
      fv = Boolean(thumb?.matches(':focus-visible'));
    } catch {
      fv = true;
    }
    this.focusVisible = fv;
    this.syncHostAttrs();
    this.dispatchEvent(
      new CustomEvent<WarSliderFocusDetail>('war-slider-focus', {
        detail: { value: this.getValue(), rawValue: this.internalRaw },
        bubbles: true,
        composed: true,
      }),
    );
  }

  private onThumbBlur(): void {
    this.focused = false;
    this.focusVisible = false;
    this.tooltipDismissed = false;
    this.tooltipPinnedByKey = false;
    this.activeStepMode = 'normal';
    this.flushPendingKeyRelease();
    this.finishKeyRepeat();
    if (this.holding && this.holdSource === 'keyboard') {
      this.cancelHold(true);
    }
    this.markTouched();
    this.syncHostAttrs();
    this.dispatchEvent(
      new CustomEvent<WarSliderFocusDetail>('war-slider-blur', {
        detail: { value: this.getValue(), rawValue: this.internalRaw },
        bubbles: true,
        composed: true,
      }),
    );
  }

  // --- Area 06: Media volume, video seek, preview effect, zoom, streaming, smart devices, schedule, compare, rating, speed, SSR, debug ---

  private resolveMediaTarget(): HTMLMediaElement | null {
    if (!this.media) return null;
    if (typeof HTMLMediaElement !== 'undefined' && this.media instanceof HTMLMediaElement) {
      return this.media;
    }
    if (typeof this.media === 'object' && this.media !== null && 'volume' in this.media) {
      return this.media;
    }
    if (typeof this.media === 'string') {
      const selector = this.media.trim();
      if (!selector) return null;
      const root = this.getRootNode();
      const scope: Document | ShadowRoot =
        root instanceof ShadowRoot ? root : this.ownerDocument;
      try {
        const found =
          !selector.startsWith('#') && !selector.startsWith('.')
            ? ('getElementById' in scope
                ? scope.getElementById(selector)
                : this.ownerDocument.getElementById(selector)) ??
              scope.querySelector(selector)
            : scope.querySelector(selector);
        if (found && ('volume' in found || 'currentTime' in found)) {
          return found as HTMLMediaElement;
        }
      } catch {
        return null;
      }
    }
    return null;
  }

  private attachMediaElement(): void {
    const next = this.resolveMediaTarget();
    if (next === this.boundMediaEl) {
      if (next) {
        if (this.seek) this.syncFromMediaPlayback();
        else this.syncToMediaVolume();
      }
      return;
    }
    this.detachMediaElement();
    this.boundMediaEl = next;
    if (!next) return;
    next.addEventListener('volumechange', this.onMediaVolumeChange);
    next.addEventListener('timeupdate', this.onMediaTimeUpdate);
    next.addEventListener('progress', this.onMediaProgress);
    next.addEventListener('loadedmetadata', this.onMediaDurationChange);
    next.addEventListener('durationchange', this.onMediaDurationChange);

    if (this.seek) {
      this.syncFromMediaPlayback();
    } else if (this.hasExplicitValue) {
      this.syncToMediaVolume();
    } else {
      this.syncFromMediaVolume();
    }
  }

  private detachMediaElement(): void {
    if (!this.boundMediaEl) return;
    this.boundMediaEl.removeEventListener('volumechange', this.onMediaVolumeChange);
    this.boundMediaEl.removeEventListener('timeupdate', this.onMediaTimeUpdate);
    this.boundMediaEl.removeEventListener('progress', this.onMediaProgress);
    this.boundMediaEl.removeEventListener('loadedmetadata', this.onMediaDurationChange);
    this.boundMediaEl.removeEventListener('durationchange', this.onMediaDurationChange);
    this.boundMediaEl = null;
  }

  private readonly onMediaVolumeChange = (): void => {
    if (this.mediaSyncing || this.seek) return;
    this.syncFromMediaVolume();
  };

  private readonly onMediaTimeUpdate = (): void => {
    if (this.mediaSyncing || !this.seek || this.dragging) return;
    this.syncFromMediaPlayback();
  };

  private readonly onMediaProgress = (): void => {
    if (!this.boundMediaEl || !this.seek) return;
    try {
      const tr = this.boundMediaEl.buffered;
      if (!tr || typeof tr.length !== 'number') return;
      const ranges: WarSliderBufferedRange[] = [];
      for (let i = 0; i < tr.length; i += 1) {
        ranges.push({ start: tr.start(i), end: tr.end(i) });
      }
      this.mediaBuffered = ranges;
    } catch {
      // Ignore media TimeRanges errors.
    }
  };

  private readonly onMediaDurationChange = (): void => {
    if (!this.seek) return;
    this.reconcileModel(false);
    this.syncFromMediaPlayback();
    this.requestUpdate();
  };

  private syncFromMediaVolume(): void {
    const media = this.boundMediaEl;
    if (!media || this.mediaSyncing) return;
    this.mediaSyncing = true;
    try {
      const { min, max } = this.bounds;
      const vol = typeof media.volume === 'number' ? media.volume : 1;
      const ratio = volumeToSliderRatio(vol, this.effectiveVolumeCurve);
      const raw = min + ratio * (max - min);
      this.reconcileFromRaw(raw, false);
      this.value = this.toExternalValue(this.internalRaw);
      this.muted = Boolean(media.muted);
      this.syncFormValue();
      this.syncHostAttrs();
      this.requestUpdate();
    } finally {
      this.mediaSyncing = false;
    }
  }

  private syncToMediaVolume(): void {
    const media = this.boundMediaEl;
    if (!media || this.seek || this.mediaSyncing) return;
    this.mediaSyncing = true;
    try {
      const { min, max } = this.bounds;
      const span = max - min;
      const ratio = span > 0 ? (this.internalRaw - min) / span : 0;
      const vol = sliderRatioToVolume(ratio, this.effectiveVolumeCurve);
      try {
        media.volume = vol;
        media.muted = this.muted;
      } catch {
        // Guard against read-only or autoplay-restricted media errors.
      }
    } finally {
      this.mediaSyncing = false;
    }
  }

  private syncMutedToMedia(): void {
    const media = this.boundMediaEl;
    if (!media || this.mediaSyncing) return;
    this.mediaSyncing = true;
    try {
      try {
        media.muted = this.muted;
      } catch {
        // Ignore restricted media errors.
      }
    } finally {
      this.mediaSyncing = false;
    }
  }

  private syncFromMediaPlayback(): void {
    const media = this.boundMediaEl;
    if (!media || this.dragging || this.mediaSyncing) return;
    this.mediaSyncing = true;
    try {
      this.onMediaProgress();
      if (typeof media.currentTime === 'number' && Number.isFinite(media.currentTime)) {
        this.reconcileFromRaw(media.currentTime, false);
        this.value = this.toExternalValue(this.internalRaw);
        this.syncFormValue();
        this.syncHostAttrs();
        this.requestUpdate();
      }
    } finally {
      this.mediaSyncing = false;
    }
  }

  private commitMediaSeek(targetSeconds: number): void {
    const media = this.boundMediaEl;
    if (media && !this.mediaSyncing) {
      this.mediaSyncing = true;
      try {
        const canSeek =
          Number.isFinite(media.duration) ||
          (media.seekable && media.seekable.length > 0);
        if (canSeek && !this.liveStream) {
          media.currentTime = targetSeconds;
        }
      } catch {
        // Ignore seek errors on unbuffered/live media.
      } finally {
        this.mediaSyncing = false;
      }
    }
    const chapter = findActiveChapter(targetSeconds, this.normalizedChapters);
    this.dispatchEvent(
      new CustomEvent<WarSliderSeekDetail>('war-slider-seek', {
        detail: {
          time: targetSeconds,
          value: this.getValue(),
          rawValue: this.internalRaw,
          buffered: this.normalizedBuffered,
          chapter,
        },
        bubbles: true,
        composed: true,
      }),
    );
  }

  /** Programmatically seeks to `timeSeconds` when in seek mode. */
  seekTo(timeSeconds: number): boolean {
    if (!Number.isFinite(timeSeconds)) return false;
    return this.applyRawChange(timeSeconds, {
      programmatic: true,
      source: 'programmatic',
      cause: 'programmatic',
      emitInput: true,
      emitChange: true,
    });
  }

  /** Toggles audio mute state and synchronizes any attached `media` element. */
  toggleMute(): boolean {
    return this.setMuted(!this.muted, true);
  }

  /** Sets audio mute state explicitly and dispatches `war-slider-mute-change`. */
  setMuted(nextMuted: boolean, announce = true): boolean {
    if (this.disabled) return false;
    const prev = this.muted;
    this.muted = Boolean(nextMuted);
    this.syncMutedToMedia();
    this.syncHostAttrs();
    this.requestUpdate();

    if (prev !== this.muted) {
      const { min, max } = this.bounds;
      const span = max - min;
      const ratio = span > 0 ? (this.internalRaw - min) / span : 0;
      const volume = this.muted
        ? 0
        : sliderRatioToVolume(ratio, this.effectiveVolumeCurve);
      this.dispatchEvent(
        new CustomEvent<WarSliderMuteDetail>('war-slider-mute-change', {
          detail: {
            muted: this.muted,
            volume,
            value: this.getValue(),
            rawValue: this.internalRaw,
          },
          bubbles: true,
          composed: true,
        }),
      );
      if (announce && this.isConnected) {
        this.enqueueAnnouncement(
          'status',
          this.muted
            ? this.message('sliderMuted')
            : `${this.message('sliderUnmute')}, ${this.getFormattedValue(true)}`,
        );
      }
    }
    return this.muted;
  }

  private getMediaIconName(pct: number): 'volume-mute' | 'volume-low' | 'volume-high' {
    if (this.muted || pct <= 0) return 'volume-mute';
    return pct < 50 ? 'volume-low' : 'volume-high';
  }

  private syncPreviewEffectTarget(): void {
    const effect = this.effectivePreviewEffect;
    if (!effect || !effect.target) return;
    let targetEl: HTMLElement | null = null;
    if (typeof effect.target === 'string') {
      const root = this.getRootNode();
      const scope: Document | ShadowRoot =
        root instanceof ShadowRoot ? root : this.ownerDocument;
      try {
        targetEl = scope?.querySelector<HTMLElement>(effect.target) ?? null;
      } catch {
        targetEl = null;
      }
    } else if (effect.target instanceof HTMLElement) {
      targetEl = effect.target;
    }
    if (!targetEl) return;
    const { min, max } = this.bounds;
    const cssRes = resolvePreviewEffectCss(
      effect.mode,
      this.internalRaw,
      min,
      max,
      effect.filter,
    );
    if (effect.cssProperty) {
      targetEl.style.setProperty(
        effect.cssProperty,
        effect.mode === 'opacity' ? cssRes.opacity : cssRes.filter,
      );
      return;
    }
    if (effect.mode === 'opacity') {
      targetEl.style.opacity = cssRes.opacity;
    } else {
      targetEl.style.filter = cssRes.filter;
    }
  }

  /** Zooms to the configured fit level when `zoom` is enabled. */
  fitZoom(): boolean {
    if (this.isInteractionLocked) return false;
    const { min, max } = this.bounds;
    const cfg = resolveZoomConfig(this.zoom, min, max, this.resolveDefaultRaw());
    const moved = this.applyRawChange(cfg.fitValue, {
      programmatic: false,
      source: 'user',
      cause: 'button',
      emitInput: true,
      emitChange: true,
    });
    this.dispatchEvent(
      new CustomEvent<WarSliderZoomDetail>('war-slider-zoom-fit', {
        detail: {
          action: 'fit',
          value: this.getValue(),
          rawValue: this.internalRaw,
        },
        bubbles: true,
        composed: true,
      }),
    );
    if (this.isConnected) {
      this.enqueueAnnouncement(
        'status',
        this.message('sliderZoomLevel', { level: this.getFormattedValue(true) }),
      );
    }
    return moved;
  }

  /** Resets zoom level back to the configured default zoom level. */
  resetZoom(): boolean {
    if (this.isInteractionLocked) return false;
    const { min, max } = this.bounds;
    const cfg = resolveZoomConfig(this.zoom, min, max, this.resolveDefaultRaw());
    const moved = this.applyRawChange(cfg.defaultValue, {
      programmatic: false,
      source: 'reset',
      cause: 'reset',
      emitInput: true,
      emitChange: true,
    });
    this.dispatchEvent(
      new CustomEvent<WarSliderZoomDetail>('war-slider-zoom-reset', {
        detail: {
          action: 'reset',
          value: this.getValue(),
          rawValue: this.internalRaw,
        },
        bubbles: true,
        composed: true,
      }),
    );
    if (this.isConnected) {
      this.enqueueAnnouncement(
        'status',
        this.message('sliderZoomLevel', { level: this.getFormattedValue(true) }),
      );
    }
    return moved;
  }

  /** Pushes a live streaming value with throttling, batching, and drag-lock protection. */
  pushStreamValue(next: number | string | Date): boolean {
    const parsed = this.parseExternalInput(next);
    if (parsed === null) return false;

    if (this.paused || (this.lockWhileDragging && this.dragging)) {
      this.pendingStreamRaw = parsed.raw;
      if (this.lockWhileDragging && this.dragging) {
        this.streamDroppedWhileDragging += 1;
      } else {
        this.streamBatchedCount += 1;
      }
      return false;
    }

    const throttleMs =
      Number.isFinite(this.throttle) && this.throttle > 0
        ? Math.round(this.throttle)
        : 0;
    const isHidden =
      typeof document !== 'undefined' && document.hidden === true;

    if (throttleMs <= 0 && !isHidden) {
      return this.applyStreamRaw(parsed.raw);
    }

    const now = this.now();
    const elapsed = now - this.lastStreamAppliedAt;

    if (!isHidden && elapsed >= throttleMs && this.throttleTimer === null) {
      return this.applyStreamRaw(parsed.raw);
    }

    this.pendingStreamRaw = parsed.raw;
    this.streamBatchedCount += 1;
    if (this.throttleTimer === null) {
      const waitMs = Math.max(16, throttleMs - elapsed);
      this.throttleTimer = this.scheduleTimeout(() => {
        this.throttleTimer = null;
        this.flushStreamUpdates();
      }, waitMs);
    }
    return true;
  }

  /** Flushes any throttled/batched live stream value immediately (respecting drag lock). */
  flushStreamUpdates(): boolean {
    if (this.pendingStreamRaw === null) return false;
    if (this.paused || (this.lockWhileDragging && this.dragging)) return false;
    const nextRaw = this.pendingStreamRaw;
    this.pendingStreamRaw = null;
    return this.applyStreamRaw(nextRaw);
  }

  /** Cancels any pending throttled stream timer. */
  cancelStreamThrottle(): void {
    if (this.throttleTimer !== null) {
      this.clearScheduledTimeout(this.throttleTimer);
      this.throttleTimer = null;
    }
    this.pendingStreamRaw = null;
    this.streamBatchedCount = 0;
  }

  private applyStreamRaw(raw: number): boolean {
    const batched = Math.max(1, this.streamBatchedCount || 1);
    const dropped = this.streamDroppedWhileDragging;
    this.streamBatchedCount = 0;
    this.streamDroppedWhileDragging = 0;
    this.lastStreamAppliedAt = this.now();

    this.reconcileFromRaw(raw, false);
    this.value = this.toExternalValue(this.internalRaw);
    this.syncPreviewEffectTarget();
    this.syncFormValue();
    this.syncHostAttrs();
    this.syncToLinked();
    this.requestUpdate();

    this.dispatchEvent(
      new CustomEvent<WarSliderStreamDetail>('war-slider-stream-update', {
        detail: {
          value: this.getValue(),
          rawValue: this.internalRaw,
          batchedCount: batched,
          droppedWhileDragging: dropped,
        },
        bubbles: true,
        composed: true,
      }),
    );
    return true;
  }

  private triggerDeviceConfirmation(detail: WarSliderEventDetail): void {
    const token = ++this.deviceToken;
    this.internalPending = true;
    this.pendingTargetRaw = detail.rawValue;
    this.deviceErrorText = '';
    this.syncHostAttrs();
    this.requestUpdate();
    if (this.isConnected) {
      this.enqueueAnnouncement('status', this.message('sliderPending'));
    }

    if (typeof this.confirm === 'function') {
      let result: boolean | Promise<boolean>;
      try {
        result = this.confirm(
          detail.value,
          detail.rawValue,
          this,
        );
      } catch (err: unknown) {
        const msg =
          err instanceof Error && err.message ? err.message : undefined;
        this.rejectPending(msg);
        return;
      }
      Promise.resolve(result).then(
        (ok) => {
          if (token !== this.deviceToken) return;
          if (ok === false) {
            this.rejectPending();
          } else {
            this.confirmPending(detail.rawValue);
          }
        },
        (err: unknown) => {
          if (token !== this.deviceToken) return;
          const msg =
            err instanceof Error && err.message ? err.message : undefined;
          this.rejectPending(msg);
        },
      );
    }
  }

  /** Confirms a pending smart-device update and clears the local pending marker. */
  confirmPending(confirmedValue?: number | string | Date): boolean {
    if (confirmedValue !== undefined) {
      const parsed = this.parseExternalInput(confirmedValue);
      if (parsed !== null) {
        this.reconcileFromRaw(parsed.raw, false);
        this.value = this.toExternalValue(this.internalRaw);
      }
    }
    this.confirmedRaw = this.internalRaw;
    this.internalPending = false;
    this.pending = false;
    this.pendingTargetRaw = null;
    this.deviceErrorText = '';
    this.syncFormValue();
    this.syncHostAttrs();
    this.syncToLinked();
    this.requestUpdate();
    this.dispatchEvent(
      new CustomEvent<WarSliderDeviceConfirmDetail>('war-slider-device-confirm', {
        detail: {
          value: this.getValue(),
          rawValue: this.internalRaw,
          confirmedValue: this.confirmedRaw,
        },
        bubbles: true,
        composed: true,
      }),
    );
    if (this.isConnected) {
      this.enqueueAnnouncement('status', this.message('sliderConfirmed'));
    }
    return true;
  }

  /** Rejects a pending smart-device update, reverting to the last confirmed value. */
  rejectPending(errorMessage?: string): boolean {
    const revertRaw =
      this.confirmedRaw !== null ? this.confirmedRaw : this.resolveDefaultRaw();
    this.internalPending = false;
    this.pending = false;
    this.pendingTargetRaw = null;
    this.reconcileFromRaw(revertRaw, false);
    this.value = this.toExternalValue(this.internalRaw);
    this.deviceErrorText =
      errorMessage?.trim() || this.message('sliderDeviceError');
    this.syncFormValue();
    this.syncHostAttrs();
    this.syncToLinked();
    this.requestUpdate();
    this.dispatchEvent(
      new CustomEvent<WarSliderDeviceErrorDetail>('war-slider-device-error', {
        detail: {
          value: this.getValue(),
          rawValue: this.internalRaw,
          revertedTo: revertRaw,
          error: this.deviceErrorText,
        },
        bubbles: true,
        composed: true,
      }),
    );
    if (this.isConnected) {
      this.enqueueAnnouncement('error', this.deviceErrorText);
    }
    return true;
  }

  private resolveScheduleRule(
    ruleOrIndex?: WarSliderScheduleRule | number,
  ): WarSliderScheduleRule | null {
    if (ruleOrIndex && typeof ruleOrIndex === 'object') {
      return ruleOrIndex;
    }
    if (Array.isArray(this.schedule)) {
      const idx = typeof ruleOrIndex === 'number' ? ruleOrIndex : 0;
      return (this.schedule[idx] as WarSliderScheduleRule | undefined) ?? null;
    }
    if (this.schedule && typeof this.schedule === 'object') {
      return this.schedule as WarSliderScheduleRule;
    }
    return null;
  }

  private maybeAutoStartSchedule(): void {
    if (this.scheduleAutoStarted || !this.schedule) return;
    if (
      !Array.isArray(this.schedule) &&
      typeof this.schedule === 'object' &&
      (this.schedule as WarSliderScheduleRule).autoStart
    ) {
      this.scheduleAutoStarted = true;
      this.startSchedule(this.schedule as WarSliderScheduleRule);
    }
  }

  /** Activates a time-limited schedule rule and starts the automatic return timer. */
  startSchedule(ruleOrIndex?: WarSliderScheduleRule | number): boolean {
    const rule = this.resolveScheduleRule(ruleOrIndex);
    if (!rule) return false;
    let durationMs =
      typeof rule.durationMs === 'number' && Number.isFinite(rule.durationMs)
        ? Math.max(0, rule.durationMs)
        : 0;
    if (durationMs <= 0 && rule.endAt !== undefined) {
      const endMs =
        rule.endAt instanceof Date
          ? rule.endAt.getTime()
          : typeof rule.endAt === 'number'
            ? rule.endAt
            : Date.parse(String(rule.endAt));
      const startMs =
        rule.startAt !== undefined
          ? rule.startAt instanceof Date
            ? rule.startAt.getTime()
            : typeof rule.startAt === 'number'
              ? rule.startAt
              : Date.parse(String(rule.startAt))
          : this.now();
      if (Number.isFinite(endMs) && Number.isFinite(startMs)) {
        durationMs = Math.max(0, endMs - startMs);
      }
    }
    if (durationMs <= 0) return false;

    this.clearScheduleTimers();
    this.activeScheduleRule = rule;
    this.scheduleReturnExternal =
      rule.returnTo !== undefined ? rule.returnTo : this.getValue();
    this.scheduleLabel = rule.label ?? '';
    this.scheduleTotalMs = durationMs;
    this.scheduleRemainingMs = durationMs;
    this.scheduleEndsAt = this.now() + durationMs;
    this.scheduleActive = true;

    if (rule.value !== undefined) {
      const parsed = this.parseExternalInput(rule.value);
      if (parsed !== null) {
        this.applyRawChange(parsed.raw, {
          programmatic: true,
          source: 'programmatic',
          cause: 'programmatic',
          emitInput: true,
          emitChange: true,
        });
      }
    }

    this.scheduleInterval = this.scheduleIntervalTimer(() => {
      const rem = Math.max(0, this.scheduleEndsAt - this.now());
      this.scheduleRemainingMs = rem;
      if (rem <= 0) {
        this.completeSchedule();
      }
    }, Math.min(1000, Math.max(100, Math.floor(durationMs / 4))));

    this.scheduleTimer = this.scheduleTimeout(() => {
      this.completeSchedule();
    }, durationMs);

    this.dispatchEvent(
      new CustomEvent<WarSliderScheduleDetail>('war-slider-schedule-start', {
        detail: {
          active: true,
          value: this.getValue(),
          rawValue: this.internalRaw,
          returnTo: this.scheduleReturnExternal,
          remainingMs: this.scheduleRemainingMs,
          label: this.scheduleLabel,
        },
        bubbles: true,
        composed: true,
      }),
    );
    if (this.isConnected) {
      this.enqueueAnnouncement(
        'status',
        this.message('sliderScheduleActive', {
          remaining: formatRemainingDuration(this.scheduleRemainingMs),
        }),
      );
    }
    return true;
  }

  private completeSchedule(): void {
    if (!this.scheduleActive) return;
    this.clearScheduleTimers();
    const returnVal = this.scheduleReturnExternal;
    const label = this.scheduleLabel;
    this.scheduleActive = false;
    this.scheduleRemainingMs = 0;

    if (returnVal !== null && returnVal !== undefined) {
      const parsed = this.parseExternalInput(returnVal);
      if (parsed !== null) {
        this.applyRawChange(parsed.raw, {
          programmatic: true,
          source: 'programmatic',
          cause: 'programmatic',
          emitInput: true,
          emitChange: true,
        });
      }
    }
    this.dispatchEvent(
      new CustomEvent<WarSliderScheduleDetail>('war-slider-schedule-end', {
        detail: {
          active: false,
          value: this.getValue(),
          rawValue: this.internalRaw,
          returnTo: returnVal,
          remainingMs: 0,
          label,
        },
        bubbles: true,
        composed: true,
      }),
    );
    if (this.isConnected) {
      this.enqueueAnnouncement(
        'status',
        this.message('sliderScheduleEnded', {
          value: this.getFormattedValue(true),
        }),
      );
    }
  }

  /** Cancels the active schedule timer and optionally reverts to the saved return value. */
  cancelSchedule(revert = true): boolean {
    if (!this.scheduleActive) return false;
    this.clearScheduleTimers();
    const returnVal = this.scheduleReturnExternal;
    const label = this.scheduleLabel;
    this.scheduleActive = false;
    this.scheduleRemainingMs = 0;
    if (revert && returnVal !== null && returnVal !== undefined) {
      const parsed = this.parseExternalInput(returnVal);
      if (parsed !== null) {
        this.applyRawChange(parsed.raw, {
          programmatic: true,
          source: 'programmatic',
          cause: 'programmatic',
          emitInput: true,
          emitChange: true,
        });
      }
    }
    this.dispatchEvent(
      new CustomEvent<WarSliderScheduleDetail>('war-slider-schedule-cancel', {
        detail: {
          active: false,
          value: this.getValue(),
          rawValue: this.internalRaw,
          returnTo: returnVal,
          remainingMs: 0,
          label,
        },
        bubbles: true,
        composed: true,
      }),
    );
    return true;
  }

  /** Restarts the active or configured schedule from full duration. */
  restartSchedule(): boolean {
    const rule = this.activeScheduleRule ?? this.resolveScheduleRule(0);
    if (!rule) return false;
    const prevReturn = this.scheduleActive
      ? this.scheduleReturnExternal
      : rule.returnTo;
    const nextRule: WarSliderScheduleRule = {
      ...rule,
      returnTo: prevReturn ?? undefined,
    };
    return this.startSchedule(nextRule);
  }

  /** Returns the current schedule timer state. */
  getScheduleState(): WarSliderScheduleState {
    const remaining = this.scheduleActive
      ? Math.max(0, this.scheduleEndsAt - this.now())
      : 0;
    return {
      active: this.scheduleActive,
      remainingMs: remaining,
      totalMs: this.scheduleTotalMs,
      returnTo: this.scheduleReturnExternal,
      label: this.scheduleLabel,
      timeZone: this.activeScheduleRule?.timeZone ?? this.timeZone ?? '',
    };
  }

  private clearScheduleTimers(): void {
    if (this.scheduleTimer !== null) {
      this.clearScheduledTimeout(this.scheduleTimer);
      this.scheduleTimer = null;
    }
    if (this.scheduleInterval !== null) {
      this.clearScheduledInterval(this.scheduleInterval);
      this.scheduleInterval = null;
    }
  }

  /** Returns the rating as a number once touched/selected, or `null` when `neutralStart` is untouched. */
  getRatingValue(): number | null {
    if (this.isNeutralUntouched) return null;
    return this.internalRaw;
  }

  /** Clears a selected rating back to the untouched neutral starting state. */
  clearRating(): void {
    const { min, max } = this.bounds;
    const mid = snapAndClamp(
      (min + max) / 2,
      min,
      max,
      this.effectiveStep,
      this.effectivePrecision,
    ).value;
    this.hasExplicitValue = false;
    this.isDirty = false;
    this.internalRaw = mid;
    if (!this.controlled) {
      this.value = null;
    }
    this.syncFormValue();
    this.syncValidity();
    this.syncHostAttrs();
    this.requestUpdate();
  }

  private selectRatingStop(val: number): void {
    if (this.isInteractionLocked) return;
    this.isTouched = true;
    this.applyRawChange(val, {
      programmatic: false,
      source: 'user',
      cause: 'preset',
      emitInput: true,
      emitChange: true,
      feedback: true,
    });
  }

  private get effectiveReducedMotion(): boolean {
    if (this.motion === 'reduce') return true;
    if (this.motion === 'full') return false;
    return this.reducedMotion;
  }

  private get effectiveForcedColors(): boolean {
    if (this.forcedColors === 'active') return true;
    if (this.forcedColors === 'none') return false;
    return this.forcedColorsMedia;
  }

  private get isTooltipVisible(): boolean {
    const tooltipMode = this.effectiveTooltipMode;
    return (
      !this.disabled &&
      !this.print &&
      !this.tooltipDismissed &&
      tooltipMode !== 'never' &&
      (tooltipMode === 'always' ||
        this.hovering ||
        this.hoveringTooltip ||
        this.pressed ||
        (this.focused && this.showOnFocus) ||
        this.tooltipPinnedByKey ||
        this.dragging ||
        this.holding)
    );
  }

  private dismissTooltip(announce = false): void {
    if (!this.isTooltipVisible) return;
    this.tooltipDismissed = true;
    this.tooltipPinnedByKey = false;
    this.hoveringTooltip = false;
    if (announce && this.isConnected) {
      this.enqueueAnnouncement('status', this.message('sliderTooltipDismissed'));
    }
  }

  private toggleTooltipByKey(): void {
    if (this.effectiveTooltipMode === 'never') return;
    if (this.isTooltipVisible) {
      this.dismissTooltip(true);
    } else {
      this.tooltipDismissed = false;
      this.tooltipPinnedByKey = true;
    }
  }

  private syncReducedMotionPreference(): void {
    try {
      const mq = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
      this.reducedMotion = Boolean(mq?.matches);
      if (mq && mq !== this.reducedMotionMq) {
        this.reducedMotionMq?.removeEventListener?.(
          'change',
          this.onReducedMotionChange,
        );
        this.reducedMotionMq = mq;
        mq.addEventListener?.('change', this.onReducedMotionChange);
      }
    } catch {
      this.reducedMotion = false;
    }
  }

  private syncForcedColorsPreference(): void {
    try {
      const mq = globalThis.matchMedia?.('(forced-colors: active)');
      this.forcedColorsMedia = Boolean(mq?.matches);
      if (mq && mq !== this.forcedColorsMq) {
        this.forcedColorsMq?.removeEventListener?.(
          'change',
          this.onForcedColorsChange,
        );
        this.forcedColorsMq = mq;
        mq.addEventListener?.('change', this.onForcedColorsChange);
      }
    } catch {
      this.forcedColorsMedia = false;
    }
  }

  private teardownMediaQueryListeners(): void {
    this.reducedMotionMq?.removeEventListener?.(
      'change',
      this.onReducedMotionChange,
    );
    this.reducedMotionMq = null;
    this.forcedColorsMq?.removeEventListener?.(
      'change',
      this.onForcedColorsChange,
    );
    this.forcedColorsMq = null;
  }

  /** Toggles pause/resume when `speed` mode is active. */
  togglePause(): boolean {
    if (this.isInteractionLocked) return this.speedPaused;
    if (this.speedPaused) {
      this.speedPaused = false;
      const target = this.lastNonZeroSpeed > 0 ? this.lastNonZeroSpeed : 1;
      if (this.internalRaw <= 0) {
        this.applyRawChange(target, {
          programmatic: false,
          source: 'user',
          cause: 'button',
          emitInput: true,
          emitChange: true,
        });
      } else {
        this.dispatchSpeedChange();
      }
    } else {
      if (this.internalRaw > 0) {
        this.lastNonZeroSpeed = this.internalRaw;
      }
      this.speedPaused = true;
      if (this.effectiveSpeedConfig.allowPause && this.bounds.min <= 0) {
        this.applyRawChange(0, {
          programmatic: false,
          source: 'user',
          cause: 'button',
          emitInput: true,
          emitChange: true,
        });
      } else {
        this.dispatchSpeedChange();
      }
    }
    return this.speedPaused;
  }

  /** Resets playback speed back to the configured default speed (typically `1x`). */
  resetSpeed(): boolean {
    this.speedPaused = false;
    const def = this.effectiveSpeedConfig.defaultSpeed;
    const moved = this.applyRawChange(def, {
      programmatic: false,
      source: 'reset',
      cause: 'reset',
      emitInput: true,
      emitChange: true,
    });
    if (!moved) {
      this.dispatchSpeedChange();
    }
    return moved;
  }

  private dispatchSpeedChange(): void {
    const cfg = this.effectiveSpeedConfig;
    const currentSpeed = this.speedPaused ? 0 : this.internalRaw;
    const preset = cfg.presets.find(
      (p) => Math.abs(p.value - currentSpeed) < 1e-6,
    );
    const label =
      preset?.label ??
      formatSpeedValue(currentSpeed, this.message('sliderSpeedPaused'));
    this.dispatchEvent(
      new CustomEvent<WarSliderSpeedDetail>('war-slider-speed-change', {
        detail: {
          speed: currentSpeed,
          paused: this.speedPaused || currentSpeed <= 0,
          label,
          reducedMotion:
            this.motion === 'reduce' ||
            (this.motion !== 'full' &&
              cfg.respectReducedMotion &&
              this.reducedMotion),
        },
        bubbles: true,
        composed: true,
      }),
    );
  }

  /** Returns server-safe static HTML markup for SSR pre-rendering. */
  getSsrMarkup(): string {
    const { min, max } = this.bounds;
    return renderSliderSsrMarkup({
      id: this.id || undefined,
      name: this.name || undefined,
      label: this.label || this.ariaLabel || undefined,
      value: this.internalRaw,
      defaultValue:
        this.defaultValue !== null &&
        this.defaultValue !== undefined &&
        typeof this.defaultValue !== 'object'
          ? this.defaultValue
          : undefined,
      min,
      max,
      step: this.effectiveStep,
      unit: this.unit || undefined,
      locale: this.locale || undefined,
      timeZone: this.timeZone || undefined,
      type: this.type,
      currency: this.currency || undefined,
      notation: this.notation,
      disabled: this.disabled,
      readOnly: this.readOnly,
      selected: this.selected,
      loading: this.loading || this.busy,
      empty: this.isEmptyState,
      theme: this.theme,
      density: this.effectiveDensity,
      orientation: this.effectiveOrientation,
      reverse: this.reverse,
    });
  }

  /** Public alias for `hydrateFromSsr(emitEvent)` to finalize client hydration. */
  hydrate(emitEvent = true): boolean {
    return this.hydrateFromSsr(emitEvent);
  }

  /** Hydrates SSR-rendered attributes/fallbacks smoothly without value jump. */
  hydrateFromSsr(emitEvent = true): boolean {
    const ssrState = extractSliderSsrState(this);
    const isSsrElement =
      this.ssr ||
      this.hasAttribute('data-ssr-value') ||
      Boolean(this.querySelector('[data-ssr-fallback]'));
    let matched = true;
    if (ssrState) {
      if (ssrState.locale && !this.locale) {
        this.locale = ssrState.locale;
      }
      if (ssrState.timeZone && !this.timeZone) {
        this.timeZone = ssrState.timeZone;
      }
      if (ssrState.min !== null && this.min === null) {
        this.min = ssrState.min;
      }
      if (ssrState.max !== null && this.max === null) {
        this.max = ssrState.max;
      }
      if (ssrState.step !== null && this.step === null) {
        this.step = ssrState.step;
      }
      if (ssrState.value !== null && !this.hasExplicitValue) {
        this.hasExplicitValue = true;
        this.reconcileFromRaw(ssrState.value, false);
        this.value = this.toExternalValue(this.internalRaw);
      } else if (ssrState.value !== null) {
        matched = Math.abs(ssrState.value - this.internalRaw) < 1e-6;
      }
    }
    this.ssrHydrateMatched = matched;
    const fallback = this.querySelector('[data-ssr-fallback]');
    if (fallback) {
      fallback.remove();
    }
    if (isSsrElement) {
      this.hydrated = true;
      this.syncHostAttrs();
    }
    if (emitEvent) {
      this.ssrHydrateNotified = true;
      this.emitHydrateEvent(matched);
    }
    return matched;
  }

  // --- Data adapters (SLID-A10-F09) ---

  private applyModelWithAdapter(
    model: unknown,
    syncModelProp: boolean,
  ): number | string | Date | null {
    if (syncModelProp) {
      this.model = model;
    }
    const adapter = this.adapter;
    if (!adapter) {
      if (
        typeof model === 'number' ||
        typeof model === 'string' ||
        model instanceof Date
      ) {
        this.value = model;
        return this.getValue();
      }
      return null;
    }
    if (model === null || model === undefined) {
      return null;
    }
    try {
      const extractedBounds = adapter.extractBounds?.(model);
      if (extractedBounds) {
        if (typeof extractedBounds.min === 'number') this.min = extractedBounds.min;
        if (typeof extractedBounds.max === 'number') this.max = extractedBounds.max;
        if (typeof extractedBounds.step === 'number') this.step = extractedBounds.step;
      }
      const extractedStops = adapter.extractStops?.(model);
      if (extractedStops) {
        this.stops = extractedStops;
      }
      const converted = adapter.fromModel(model);
      if (converted === null || converted === undefined) {
        return null;
      }
      const parsed = this.parseExternalInput(converted);
      if (parsed === null) return null;
      this.hasExplicitValue = true;
      this.valueKind = parsed.kind;
      this.reconcileFromRaw(parsed.raw, false);
      this.value = this.toExternalValue(this.internalRaw);
      this.lastGoodRawValue = this.internalRaw;
      this.lastGoodExternalValue = this.getValue();
      this.syncFormValue();
      this.syncValidity();
      this.syncHostAttrs();
      this.requestUpdate();
      return this.getValue();
    } catch (err) {
      this.captureBoundaryError('adapter', err);
      return this.lastGoodExternalValue;
    }
  }

  /** Converts an external domain/API model into the slider value via `adapter` and applies it. */
  fromModel<TModel = unknown>(model: TModel): number | string | Date | null {
    return this.applyModelWithAdapter(model, true);
  }

  /** Converts the current slider value back into the external domain/API shape via `adapter`. */
  toModel<TModel = unknown>(previousModel?: TModel): TModel {
    const current = this.getValue();
    if (!this.adapter) {
      return current as unknown as TModel;
    }
    const base = previousModel !== undefined ? previousModel : this.model;
    return this.adapter.toModel(current, base) as TModel;
  }

  /** Returns the current slider value converted through `adapter` (or raw external value if no adapter). */
  getModel<TModel = unknown>(): TModel {
    return this.toModel<TModel>();
  }

  // --- Portal container management (SLID-A10-F10) ---

  private resolvePortalContainer(): HTMLElement | null {
    if (!this.container) return null;
    if (typeof this.container === 'string') {
      const sel = this.container.trim();
      if (!sel) return null;
      const root = this.getRootNode();
      if (root instanceof ShadowRoot || root instanceof Document) {
        const scoped = root.querySelector<HTMLElement>(sel);
        if (scoped) return scoped;
      }
      return this.ownerDocument?.querySelector<HTMLElement>(sel) ?? null;
    }
    if (typeof (this.container).appendChild === 'function') {
      return this.container;
    }
    return null;
  }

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

  private syncPortal(): void {
    const target =
      this.floating && this.popoverOpen ? this.resolvePortalContainer() : null;
    if (!target || !this.isConnected) {
      this.cleanupPortal();
      return;
    }
    const doc = this.ownerDocument;
    if (!doc) return;
    if (!this.portalHostEl || !this.portalShadowRoot) {
      const host = doc.createElement('div');
      host.setAttribute('data-war-slider-portal', '');
      const shadow = host.attachShadow({ mode: 'open' });
      const styleEl = doc.createElement('style');
      styleEl.setAttribute('data-war-slider-portal-styles', '');
      styleEl.textContent = WarSlider.collectPortalCssText();
      shadow.appendChild(styleEl);
      this.portalHostEl = host;
      this.portalShadowRoot = shadow;
    }
    if (this.portalTargetContainer !== target || !this.portalHostEl.isConnected) {
      target.appendChild(this.portalHostEl);
      this.portalTargetContainer = target;
    }
    this.portalCleanupTheme?.();
    this.portalCleanupTheme = this.inheritThemeTo(this.portalHostEl);
    this.portalHostEl.setAttribute('dir', this.resolvedDirection);
    const prefix = this.tagPrefix?.trim();
    if (prefix) {
      this.portalHostEl.setAttribute('data-tag-prefix', prefix);
    } else {
      this.portalHostEl.removeAttribute('data-tag-prefix');
    }
    render(this.lastPortalPopoverTemplate, this.portalShadowRoot, { host: this });
  }

  private cleanupPortal(): void {
    if (this.portalShadowRoot) {
      render(nothing, this.portalShadowRoot, { host: this });
    }
    this.portalCleanupTheme?.();
    this.portalCleanupTheme = null;
    if (this.portalHostEl) {
      this.portalHostEl.remove();
    }
    this.portalHostEl = null;
    this.portalShadowRoot = null;
    this.portalTargetContainer = null;
    this.lastPortalPopoverTemplate = nothing;
  }

  private emitHydrateEvent(matched: boolean): void {
    const { min, max } = this.bounds;
    this.dispatchEvent(
      new CustomEvent<WarSliderHydrateDetail>('war-slider-hydrate', {
        detail: {
          value: this.getValue(),
          rawValue: this.internalRaw,
          min,
          max,
          matched,
        },
        bubbles: true,
        composed: true,
      }),
    );
  }

  /** Returns a plain JSON-serializable snapshot of the slider's full model, bounds, and interaction state. */
  getState(): WarSliderDebugState {
    const { min, max } = this.bounds;
    const pct = Math.round(
      scaledValueToPercent(
        this.internalRaw,
        min,
        max,
        this.effectiveScale,
        this.scaleExponent,
        this.scaleFn,
      ) * 100,
    ) / 100;
    return {
      value: this.getValue(),
      rawValue: this.internalRaw,
      defaultValue: this.getDefaultValue(),
      min,
      max,
      step: this.effectiveStep,
      precision: this.effectivePrecision,
      percent: pct,
      type: this.effectiveType,
      scale: this.effectiveScale,
      orientation: this.effectiveOrientation,
      direction: this.resolvedDirection,
      disabled: this.disabled,
      readOnly: this.readOnly,
      controlled: this.controlled,
      dirty: this.isDirty,
      touched: this.isTouched,
      valid: !this.isCurrentlyInvalid,
      invalid: this.isCurrentlyInvalid,
      busy: this.isBusy,
      pending: this.isPendingState,
      dragging: this.dragging,
      hovering: this.hovering,
      pressed: this.pressed,
      focused: this.focused,
      muted: this.muted,
      scheduleActive: this.scheduleActive,
      stats: this.getStats(),
      loading: this.loading,
      errorState: this.errorState || this.boundaryErrorState !== null,
      empty: this.isEmptyState,
      paused: this.paused,
      animate: this.effectiveAnimate,
      locale: this.resolvedLocale,
      clockTime: this.now(),
      eventLogCount: this.eventLogEntries.length,
      perf: this.getPerfMetrics(),
      dataSummary: this.getDataSummary(),
      lazyFeatures: { ...this.lazyFeatureStatuses },
    };
  }

  // --- Area 11: Performance, reliability, determinism, test hooks, and diagnostics ---

  private get effectiveAnimate(): boolean {
    return this.animateChanges !== false && !this.effectiveReducedMotion;
  }

  private get effectiveTestHooks(): boolean {
    return WarSlider.testHooksEnabled && this.testHooks !== false;
  }

  private get effectiveSamplingMethod(): WarSliderSamplingMethod {
    if (
      this.sampling === 'uniform' ||
      this.sampling === 'aggregate' ||
      this.sampling === 'min-max' ||
      this.sampling === 'none'
    ) {
      return this.sampling;
    }
    return 'auto';
  }

  private tid(partName: string): string | typeof nothing {
    if (!this.effectiveTestHooks) return nothing;
    const hostTid = this.getAttribute('data-testid')?.trim();
    return hostTid ? `${hostTid}-${partName}` : `war-slider-${partName}`;
  }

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
        timestamp: this.now(),
      });
      if (this.eventLogEntries.length > 100) {
        this.eventLogEntries.shift();
      }
    }
    return super.dispatchEvent(event);
  }

  /** Returns the capped local log of emitted `war-slider-*` events (empty when test hooks are disabled). */
  get eventLog(): readonly WarSliderEventLogEntry[] {
    if (!this.effectiveTestHooks) return [];
    return this.eventLogEntries.slice();
  }

  /** Clears the in-memory `eventLog` buffer. */
  clearEventLog(): void {
    this.eventLogEntries = [];
    this.diagnosticsNonce += 1;
  }

  private recordDiagnosticWarning(warning: string): void {
    if (!warning) return;
    this.diagnosticWarnings.push(warning);
    if (this.diagnosticWarnings.length > 50) {
      this.diagnosticWarnings.shift();
    }
  }

  private captureBoundaryError(
    source: 'renderer' | 'adapter' | 'formatter' | 'handler',
    err: unknown,
  ): void {
    const message =
      err instanceof Error && err.message
        ? err.message
        : this.message('sliderErrorBoundary');
    const attempts = (this.boundaryErrorState?.attempts ?? 0) + 1;
    this.boundaryErrorState = {
      source,
      message,
      attempts,
      timestamp: this.now(),
      recovered: false,
    };
    this.lastFailedSource = source;
    this.errorState = true;
    this.recordDiagnosticWarning(`[${source}] ${message}`);
    this.syncHostAttrs();
    this.dispatchEvent(
      new CustomEvent<WarSliderErrorDetail>('war-slider-error', {
        detail: {
          source,
          message,
          error: err,
          value: this.getValue(),
          rawValue: this.internalRaw,
          attempts,
          recoverable: true,
        },
        bubbles: true,
        composed: true,
      }),
    );
    if (this.isConnected) {
      this.enqueueAnnouncement('error', message);
    }
  }

  private clearBoundaryError(): void {
    if (this.boundaryErrorState) {
      this.boundaryErrorState = null;
    }
    this.errorState = false;
    this.lastFailedSource = null;
    this.syncHostAttrs();
  }

  /** Applies incremental data updates, reusing existing DOM elements and queuing when paused or hidden. */
  applyIncrementalUpdate(
    patch: WarSliderIncrementalPatch | number | string | Date,
  ): boolean {
    const normalizedPatch: WarSliderIncrementalPatch =
      typeof patch === 'object' && patch !== null && !(patch instanceof Date)
        ? patch
        : { value: patch };

    const isHidden =
      typeof document !== 'undefined' && document.hidden === true;
    if (this.paused || isHidden) {
      this.pendingIncrementalPatch = {
        ...this.pendingIncrementalPatch,
        ...normalizedPatch,
      };
      return false;
    }

    let changed = false;
    if (normalizedPatch.min !== undefined && normalizedPatch.min !== this.min) {
      this.min = normalizedPatch.min;
      changed = true;
    }
    if (normalizedPatch.max !== undefined && normalizedPatch.max !== this.max) {
      this.max = normalizedPatch.max;
      changed = true;
    }
    if (normalizedPatch.step !== undefined && normalizedPatch.step !== this.step) {
      this.step = normalizedPatch.step;
      changed = true;
    }
    if (normalizedPatch.histogram !== undefined && normalizedPatch.histogram !== this.histogram) {
      this.histogram = normalizedPatch.histogram;
      changed = true;
    }
    if (normalizedPatch.marks !== undefined && normalizedPatch.marks !== this.marks) {
      this.marks = normalizedPatch.marks;
      changed = true;
    }
    if (normalizedPatch.stops !== undefined && normalizedPatch.stops !== this.stops) {
      this.stops = normalizedPatch.stops;
      changed = true;
    }
    if (normalizedPatch.value !== undefined) {
      const parsed = this.parseExternalInput(normalizedPatch.value);
      if (parsed !== null && parsed.raw !== this.internalRaw) {
        this.hasExplicitValue = true;
        this.valueKind = parsed.kind;
        this.reconcileFromRaw(parsed.raw, false);
        this.value = this.toExternalValue(this.internalRaw);
        this.lastGoodRawValue = this.internalRaw;
        this.lastGoodExternalValue = this.getValue();
        this.syncFormValue();
        this.syncValidity();
        this.syncHostAttrs();
        changed = true;
      }
    }
    if (!changed) {
      this.skippedNoopUpdates += 1;
      return false;
    }
    this.incrementalUpdateCount += 1;
    this.requestUpdate();
    return true;
  }

  /** Pauses or resumes incremental updates without tearing down element state. */
  pause(paused = true): boolean {
    const next = Boolean(paused);
    const prev = this.paused;
    this.paused = next;
    this.syncHostAttrs();
    if (prev !== next) {
      this.dispatchEvent(
        new CustomEvent<WarSliderPauseDetail>('war-slider-pause-change', {
          detail: {
            paused: next,
            pendingCount:
              (this.pendingIncrementalPatch ? 1 : 0) +
              (this.pendingStreamRaw !== null ? 1 : 0),
          },
          bubbles: true,
          composed: true,
        }),
      );
    }
    if (!next) {
      if (this.pendingIncrementalPatch) {
        const patch = this.pendingIncrementalPatch;
        this.pendingIncrementalPatch = null;
        this.applyIncrementalUpdate(patch);
      }
      if (this.pendingStreamRaw !== null) {
        this.flushStreamUpdates();
      }
    }
    return this.paused;
  }

  /** Resumes paused incremental and stream updates and flushes pending data. */
  resume(): boolean {
    return this.pause(false);
  }

  /** Lazily loads an optional feature module on demand with placeholder status and fallback handling. */
  async loadFeature(
    feature: WarSliderLazyFeature,
  ): Promise<WarSliderLazyFeatureStatus> {
    if (this.lazyFeatureStatuses[feature] === 'loaded') {
      this.dispatchEvent(
        new CustomEvent<WarSliderFeatureDetail>('war-slider-feature-load', {
          detail: { feature, status: 'loaded', cached: true },
          bubbles: true,
          composed: true,
        }),
      );
      return 'loaded';
    }
    const existing = this.lazyFeaturePromises.get(feature);
    if (existing) {
      return await existing;
    }
    this.lazyFeatureStatuses[feature] = 'loading';
    this.lazyFeatureLoading = feature;
    this.lazyFeatureStatusStamp += 1;
    if (this.isConnected) {
      this.enqueueAnnouncement(
        'status',
        this.message('sliderLazyLoading', { feature }),
      );
    }

    const promise = (async (): Promise<WarSliderLazyFeatureStatus> => {
      try {
        const mod = await loadSliderFeatureModule(feature, this.lazyLoader);
        this.lazyFeatureModules.set(feature, mod);
        this.lazyFeatureStatuses[feature] = 'loaded';
        if (this.lazyFeatureLoading === feature) {
          this.lazyFeatureLoading = null;
        }
        this.lazyFeatureStatusStamp += 1;
        this.dispatchEvent(
          new CustomEvent<WarSliderFeatureDetail>('war-slider-feature-load', {
            detail: { feature, status: 'loaded', cached: false },
            bubbles: true,
            composed: true,
          }),
        );
        return 'loaded';
      } catch (err) {
        this.lazyFeatureStatuses[feature] = 'fallback';
        if (this.lazyFeatureLoading === feature) {
          this.lazyFeatureLoading = null;
        }
        this.lazyFeatureStatusStamp += 1;
        const msg = this.message('sliderLazyFallback', { feature });
        this.recordDiagnosticWarning(msg);
        if (this.isConnected) {
          this.enqueueAnnouncement('status', msg);
        }
        this.dispatchEvent(
          new CustomEvent<WarSliderFeatureDetail>('war-slider-feature-error', {
            detail: { feature, status: 'fallback', cached: false, error: err },
            bubbles: true,
            composed: true,
          }),
        );
        return 'fallback';
      } finally {
        this.lazyFeaturePromises.delete(feature);
      }
    })();

    this.lazyFeaturePromises.set(feature, promise);
    return await promise;
  }

  /** Returns documented frame-budget and render performance metrics for this instance. */
  getPerfMetrics(): WarSliderPerfMetrics {
    const budget =
      Number.isFinite(this.renderBudget) && this.renderBudget > 0
        ? this.renderBudget
        : DEFAULT_SLIDER_RENDER_BUDGET_MS;
    const avg =
      this.perfRenderCount > 0
        ? this.perfTotalRenderMs / this.perfRenderCount
        : 0;
    return {
      renderCount: this.perfRenderCount,
      batchedCount: this.perfBatchedCount,
      lastRenderMs: this.perfLastRenderMs,
      maxRenderMs: this.perfMaxRenderMs,
      averageRenderMs: Number(avg.toFixed(3)),
      budgetMs: budget,
      withinBudget: this.perfLastRenderMs <= budget,
      budgetExceededCount: this.perfBudgetExceededCount,
      layoutReadCount: this.perfLayoutReadCount,
      yieldedToInputCount: this.perfYieldedToInputCount,
    };
  }

  /** Returns a summary of large-dataset sampling/windowing and accuracy rules. */
  getDataSummary(): WarSliderDataSummary {
    return { ...this.latestDataSummary };
  }

  /** Deterministically replays a seeded adjustment sequence for regression diagnosis. */
  replaySeed(seed: number | string = this.lastDiagnosticsSeed): WarSliderSeedReplayResult {
    const { min, max } = this.bounds;
    const res = replaySliderSeed(seed, min, max, this.effectiveStep);
    this.lastDiagnosticsSeed = res.seed;
    this.lastSeedReplay = res;
    this.diagnosticsNonce += 1;
    return res;
  }

  /** Returns a local-only diagnostics report (never transmits data externally; off by default in production). */
  diagnostics(options?: { seed?: number | string }): WarSliderDiagnosticsReport {
    const productionOff = !isDevMode() && !WarSlider.development && !this.diagnosticsPanel && !this.debug;
    if (options?.seed !== undefined) {
      this.replaySeed(options.seed);
    }
    return {
      localOnly: true,
      productionOff,
      enabled: this.diagnosticsPanel || this.debug || isDevMode() || WarSlider.development,
      seed: this.lastDiagnosticsSeed,
      timings: this.getPerfMetrics(),
      warnings: this.diagnosticWarnings.slice(),
      recentEvents: this.eventLog.slice(-20),
      resources: this.getResourceCounts(),
      observerStats: getSliderSharedObserverStats(),
      dataSummary: this.getDataSummary(),
      state: this.getState(),
    };
  }

  // --- Area 07: Accessibility (keyboard, screen reader, motion, forced colors, touch, change summary) ---

  private get effectiveAnnounceLevel(): WarSliderAnnounceLevel {
    if (
      this.announceLevel === 'off' ||
      this.announceLevel === 'minimal' ||
      this.announceLevel === 'normal' ||
      this.announceLevel === 'verbose'
    ) {
      return this.announceLevel;
    }
    return 'normal';
  }

  private clearAnnouncementTimers(): void {
    if (this.announceBurstTimer !== null) {
      this.clearScheduledTimeout(this.announceBurstTimer);
      this.announceBurstTimer = null;
    }
    this.announceQueue = [];
  }

  private announceValueChangeIfEnabled(): void {
    const level = this.effectiveAnnounceLevel;
    if (level === 'off') return;
    if (level === 'verbose') {
      this.enqueueAnnouncement('value', this.describe());
      return;
    }
    if (this.announceChange) {
      this.enqueueAnnouncement('value', this.getFormattedValue(true));
    }
  }

  private enqueueAnnouncement(
    category: WarSliderAnnouncementCategory,
    text: string,
  ): void {
    const clean = text.trim();
    if (!clean) return;
    const level = this.effectiveAnnounceLevel;
    if (level === 'off') return;
    if (level === 'minimal' && category === 'status') return;
    if (level === 'minimal' && category === 'value' && !this.announceChange) {
      return;
    }
    if (!this.isConnected) return;

    this.announceQueue.push({ category, text: clean });
    if (this.announceBurstTimer !== null) {
      this.clearScheduledTimeout(this.announceBurstTimer);
    }
    this.announceBurstTimer = this.scheduleTimeout(() => {
      this.flushAnnouncementBurst();
    }, 100);
  }

  private flushAnnouncementBurst(): void {
    this.announceBurstTimer = null;
    const queue = this.announceQueue;
    this.announceQueue = [];
    if (queue.length === 0) return;

    const grouped = groupAnnouncementMessages(queue);
    if (!grouped) return;

    this.live.announce(grouped);
    this.dispatchEvent(
      new CustomEvent<WarSliderAnnounceDetail>('war-slider-announce', {
        detail: {
          message: grouped,
          level: this.effectiveAnnounceLevel,
          grouped: queue.length > 1,
          count: queue.length,
        },
        bubbles: true,
        composed: true,
      }),
    );
  }

  /** Announces a custom message or the current slider state through the single polite live region. */
  announce(message?: string): string {
    if (this.effectiveAnnounceLevel === 'off') return '';
    const text =
      typeof message === 'string' && message.trim().length > 0
        ? message.trim()
        : this.effectiveAnnounceLevel === 'verbose'
          ? this.describe()
          : this.getFormattedValue(true);
    if (!text) return '';
    this.enqueueAnnouncement('custom', text);
    return text;
  }

  private resolveExternalAriaText(ids: string | null | undefined): string {
    if (!ids) return '';
    const root = this.getRootNode();
    const scope: Document | ShadowRoot | null =
      root instanceof ShadowRoot || root instanceof Document
        ? root
        : this.ownerDocument;
    if (!scope) return '';
    const parts: string[] = [];
    for (const rawId of ids.trim().split(/\s+/)) {
      if (!rawId) continue;
      const el = scope.getElementById(rawId);
      const txt = el?.textContent?.trim();
      if (txt) parts.push(txt);
    }
    return parts.join(' ');
  }

  /** Returns the computed accessible name for the slider thumb. */
  getAccessibleName(): string {
    if (this.ariaLabel?.trim()) return this.ariaLabel.trim();
    const externalLabel = this.resolveExternalAriaText(this.ariaLabelledby);
    if (externalLabel) return externalLabel;
    if (this.slottedLabelText) return this.slottedLabelText;
    if (this.label?.trim()) return this.label.trim();
    if (this.slottedHeaderText) return this.slottedHeaderText;
    const titleAttr = this.getAttribute('title')?.trim();
    if (titleAttr) return titleAttr;
    return this.message('sliderField');
  }

  /** Returns the readable text alternative summarizing value, bounds, marks, and tooltip. */
  describe(): string {
    const { min, max } = this.bounds;
    const name = this.getAccessibleName();
    const valueText = this.isNeutralUntouched
      ? this.message('sliderRatingUnselected')
      : this.getFormattedValue(true);
    const minText = this.formatRawValue(min, true);
    const maxText = this.formatRawValue(max, true);
    const summary = this.message('sliderDescriptionSummary', {
      name,
      value: valueText,
      min: minText,
      max: maxText,
    });
    const tooltipText =
      this.effectiveTooltipMode !== 'never' ? this.getTooltipText() : '';
    const extraNotes: string[] = [];
    if (this.activeZone?.label) {
      extraNotes.push(
        this.message('sliderZoneEntered', { zone: this.activeZone.label }),
      );
    }
    const externalDesc = this.resolveExternalAriaText(this.ariaDescribedby);
    if (externalDesc) extraNotes.push(externalDesc);

    return buildSliderTextAlternative({
      summary,
      marks: this.normalizedMarks,
      formatMarkValue: (raw) => this.formatRawValue(raw, false),
      marksTemplate: (marks) =>
        this.message('sliderDescriptionMarks', { marks }),
      moreMarksTemplate: (marks, count) =>
        this.message('sliderDescriptionMoreMarks', { marks, count }),
      noMarksLabel: this.message('sliderDescriptionNoMarks'),
      tooltipText,
      tooltipTemplate: (tooltip) =>
        this.message('sliderDescriptionTooltip', { tooltip }),
      extraNotes,
    });
  }

  /** Returns the full linked accessible description string attached via `aria-describedby`. */
  getAccessibleDescription(): string {
    return this.describe();
  }

  /** Returns documented keyboard shortcut entries for help panels and `aria-keyshortcuts`. */
  getKeymapEntries(): WarSliderKeymapEntry[] {
    return buildSliderKeymapEntries({
      customKeymap: this.keymap,
      vertical: this.effectiveOrientation === 'vertical',
      visuallyReversed: this.isVisuallyReversed,
      holdToFill: this.holdToFill,
      descriptions: {
        increment: this.message('sliderKeyIncrement'),
        decrement: this.message('sliderKeyDecrement'),
        pageUp: this.message('sliderKeyPageUp'),
        pageDown: this.message('sliderKeyPageDown'),
        min: this.message('sliderKeyMin'),
        max: this.message('sliderKeyMax'),
        fine: this.message('sliderKeyFine'),
        coarse: this.message('sliderKeyCoarse'),
        hold: this.message('sliderKeyHold'),
        dismiss: this.message('sliderKeyDismiss'),
        reset: this.message('sliderKeyReset'),
        tooltip: this.message('sliderKeyTooltip'),
      },
    });
  }

  /** Returns a readable plain-text summary of all keyboard shortcuts. */
  getKeymapHelpText(): string {
    return this.getKeymapEntries()
      .map((entry) => `${entry.key}: ${entry.description}`)
      .join('; ');
  }

  /** Returns an identifier for the currently focused sub-element inside the slider, or `null`. */
  getFocusedTarget(): string | null {
    const active = this.getShadowActiveElement();
    if (!active) return null;
    return (
      active.getAttribute('part') ||
      active.getAttribute('role') ||
      active.tagName.toLowerCase()
    );
  }

  /** Exposes item-level semantic metadata (name, value, position, size, state) in logical order. */
  getItemSemantics(): WarSliderItemSemantics[] {
    const stops = this.normalizedStops;
    if (stops.length > 0) {
      const currentIdx = Math.round(this.internalRaw);
      return stops.map((stop, idx) => ({
        index: idx,
        posinset: idx + 1,
        setsize: stops.length,
        role: 'slider-stop',
        name: stop.label,
        value: String(stop.key),
        rawValue: stop.index,
        selected: idx === currentIdx,
        disabled: this.disabled,
        hidden: false,
      }));
    }

    if (this.rating) {
      const rStops = this.normalizedRatingStops;
      return rStops.map((stop, idx) => ({
        index: idx,
        posinset: idx + 1,
        setsize: rStops.length,
        role: 'button',
        name: stop.label,
        value: String(stop.value),
        rawValue: stop.value,
        selected:
          !this.isNeutralUntouched &&
          Math.abs(stop.value - this.internalRaw) < 1e-6,
        disabled: this.isInteractionLocked,
        hidden: false,
      }));
    }

    if (this.presets && this.presets.length > 0) {
      return this.presets.map((preset, idx) => {
        const parsed = this.parseExternalInput(preset.value);
        const raw = parsed?.raw ?? idx;
        return {
          index: idx,
          posinset: idx + 1,
          setsize: this.presets!.length,
          role: 'button',
          name: preset.label,
          value: String(preset.value),
          rawValue: raw,
          selected: parsed !== null && Math.abs(raw - this.internalRaw) < 1e-6,
          disabled: this.isInteractionLocked || Boolean(preset.disabled),
          hidden: false,
        };
      });
    }

    const posinset =
      this.ariaPosinset !== null && Number.isFinite(this.ariaPosinset)
        ? Math.max(1, Math.round(this.ariaPosinset))
        : 1;
    const setsize =
      this.ariaSetsize !== null && Number.isFinite(this.ariaSetsize)
        ? Math.max(posinset, Math.round(this.ariaSetsize))
        : 1;
    return [
      {
        index: posinset - 1,
        posinset,
        setsize,
        role: 'slider',
        name: this.getAccessibleName(),
        value: this.getFormattedValue(true),
        rawValue: this.internalRaw,
        selected: this.focused,
        disabled: this.disabled,
        hidden: this.hasAttribute('hidden'),
      },
    ];
  }

  private buildChangeSummaryData(): {
    summary: string;
    delta: number;
    from: number | string | Date;
    to: number | string | Date;
    updates: number;
  } {
    const baseline = this.changeInitialized
      ? this.changeBaselineRaw
      : this.internalRaw;
    const delta = Number((this.internalRaw - baseline).toFixed(6));
    const fromExt = this.toExternalValue(baseline);
    const toExt = this.getValue();
    if (Math.abs(delta) < 1e-6) {
      return {
        summary: this.message('sliderChangeNone'),
        delta: 0,
        from: fromExt,
        to: toExt,
        updates: this.changeUpdateCount,
      };
    }
    const label = this.getAccessibleName();
    const fromText = this.formatRawValue(baseline, true);
    const toText = this.formatRawValue(this.internalRaw, true);
    const deltaAbs = Math.abs(delta);
    const baseSummary =
      delta > 0
        ? this.message('sliderChangeIncreased', {
            label,
            delta: String(deltaAbs),
            from: fromText,
            to: toText,
          })
        : this.message('sliderChangeDecreased', {
            label,
            delta: String(deltaAbs),
            from: fromText,
            to: toText,
          });
    const summary =
      this.changeUpdateCount > 1
        ? this.message('sliderChangeUpdatesCount', {
            summary: baseSummary,
            count: this.changeUpdateCount,
          })
        : baseSummary;
    return {
      summary,
      delta,
      from: fromExt,
      to: toExt,
      updates: this.changeUpdateCount,
    };
  }

  /** Concise summary of value changes since the initial or last acknowledged state. */
  get changeSummary(): string {
    return this.buildChangeSummaryData().summary;
  }

  /** Summarises what changed since the last baseline in words and optionally speaks it via the polite live region. */
  describeChanges(announce = true, resetBaseline = false): string {
    const data = this.buildChangeSummaryData();
    this.dispatchEvent(
      new CustomEvent<WarSliderChangeSummaryDetail>('war-slider-change-summary', {
        detail: data,
        bubbles: true,
        composed: true,
      }),
    );
    if (announce && this.isConnected) {
      this.enqueueAnnouncement('custom', data.summary);
    }
    if (resetBaseline) {
      this.changeBaselineRaw = this.internalRaw;
      this.changeUpdateCount = 0;
      this.changeInitialized = true;
    }
    return data.summary;
  }

  private renderThumbInner(formatted: string) {
    let text = '';
    let iconPath = '';
    let isStroke = false;
    if (typeof this.thumbTemplate === 'function') {
      try {
        text = String(this.thumbTemplate(this.getValue(), formatted) ?? '');
      } catch (err) {
        this.captureBoundaryError('renderer', err);
        text = formatted;
      }
    } else if (typeof this.thumbTemplate === 'string' && this.thumbTemplate) {
      const trimmed = this.thumbTemplate.trim();
      if (trimmed.startsWith('icon:')) {
        const iconName = trimmed.slice(5).trim();
        iconPath = BUILTIN_ICON_PATHS[iconName] ?? '';
        isStroke = STROKE_ICONS.has(iconName);
      } else {
        text = applyValueTemplate(trimmed, {
          value: formatted,
          raw: this.internalRaw,
        });
      }
    } else if (this.showThumbValue) {
      text = formatted;
    }

    const hasInner = Boolean(text || iconPath);
    return {
      hasInner,
      node: html`<span class="thumb-content" aria-hidden="true">
        ${iconPath
          ? html`<svg
              viewBox="0 0 24 24"
              fill=${isStroke ? 'none' : 'currentColor'}
              stroke=${isStroke ? 'currentColor' : 'none'}
              stroke-width=${isStroke ? '2' : '0'}
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <path d=${iconPath}></path>
            </svg>`
          : text
            ? text
            : nothing}
        <slot name="thumb"></slot>
      </span>`,
    };
  }

  private renderEndIcon(
    icon: string,
    label: string,
    partName: 'start-icon' | 'end-icon',
  ) {
    if (!icon) return nothing;
    const path = BUILTIN_ICON_PATHS[icon];
    const altText = label || icon;
    if (path) {
      const isStroke = STROKE_ICONS.has(icon);
      return html`<span
        class="end-icon"
        part=${partName}
        role="img"
        aria-label=${altText}
        ?data-mirror=${this.mirrorIcons}
      >
        <svg
          viewBox="0 0 24 24"
          aria-hidden="true"
          fill=${isStroke ? 'none' : 'currentColor'}
          stroke=${isStroke ? 'currentColor' : 'none'}
          stroke-width=${isStroke ? '2' : '0'}
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <path d=${path}></path>
        </svg>
      </span>`;
    }
    return html`<span
      class="end-icon"
      part=${partName}
      aria-label=${label || nothing}
      >${icon}</span
    >`;
  }

  override render() {
    const { min, max } = this.bounds;
    const scale = this.effectiveScale;
    const pct = scaledValueToPercent(
      this.internalRaw,
      min,
      max,
      scale,
      this.scaleExponent,
      this.scaleFn,
    );
    const direction = this.resolvedDirection;
    const orientation = this.effectiveOrientation;
    const reversed = this.isVisuallyReversed;
    const showHeavyParts = !this.lazyParts || this.visibleInViewport;
    const sizeTier = this.effectiveSizeTier;
    const allStops = this.normalizedStops;
    const allMarks = this.normalizedMarks;
    const samplingMethod = this.effectiveSamplingMethod;
    const sampledStopsRes = sampleSliderItems(
      allStops,
      this.maxPoints,
      samplingMethod,
      { windowing: this.windowing, activeValue: this.internalRaw },
    );
    const sampledMarksRes = sampleSliderItems(
      allMarks,
      this.maxPoints,
      samplingMethod,
      { windowing: this.windowing, activeValue: this.internalRaw },
    );
    const stops = sampledStopsRes.items;
    const marks = showHeavyParts && sizeTier !== 'minimal' ? sampledMarksRes.items : [];
    const zones = showHeavyParts ? this.normalizedZones : [];
    const markers = showHeavyParts ? this.normalizedMarkers : [];
    const rawTicks = showHeavyParts ? this.computedTicks : [];
    const ticks =
      sizeTier === 'minimal'
        ? []
        : sizeTier === 'compact'
          ? rawTicks.filter((t) => t.major)
          : rawTicks;
    const currentZone = this.activeZone;
    const formatted = this.getFormattedValue(false);
    const spoken = this.getFormattedValue(true);
    const tooltipText = this.getTooltipText();

    const accessibleName = this.getAccessibleName();

    const activeReason = this.disabled
      ? this.disabledReason
      : this.readOnly
        ? this.readOnlyReason
        : '';

    const showBubble = this.isTooltipVisible;
    const keymapEntries = this.showKeymap ? this.getKeymapEntries() : [];
    const keyShortcuts = this.getKeymapEntries()
      .filter((e) => !e.key.includes(' '))
      .map((e) => e.key)
      .join(' ');
    const textAlternativeMode =
      this.textAlternative === 'visible' || this.textAlternative === 'hidden'
        ? this.textAlternative
        : 'sr-only';
    const textAlternativeContent =
      textAlternativeMode !== 'hidden' ? this.describe() : '';
    const externalDescText = this.resolveExternalAriaText(this.ariaDescribedby);
    const thumbPosinset =
      this.ariaPosinset !== null && Number.isFinite(this.ariaPosinset)
        ? Math.max(1, Math.round(this.ariaPosinset))
        : stops.length > 0
          ? Math.max(1, Math.min(stops.length, Math.round(this.internalRaw) + 1))
          : nothing;
    const thumbSetsize =
      this.ariaSetsize !== null && Number.isFinite(this.ariaSetsize)
        ? Math.max(1, Math.round(this.ariaSetsize))
        : stops.length > 0
          ? stops.length
          : nothing;

    // Avoid clipping tooltip against track ends.
    const visualPct = reversed ? 100 - pct : pct;
    const bubbleEdge =
      visualPct <= 12 ? 'start' : visualPct >= 88 ? 'end' : null;

    const showHint =
      this.showStepHint || this.activeStepMode !== 'normal';
    const formatStepNum = (n: number): string => {
      try {
        return new Intl.NumberFormat(this.resolvedLocale, {
          ...(this.numberingSystem ? { numberingSystem: this.numberingSystem } : {}),
        }).format(n);
      } catch {
        return String(n);
      }
    };
    const hintText =
      this.activeStepMode === 'fine'
        ? this.visualMessage('sliderFineStep', {
            step: formatStepNum(this.effectiveFineStep),
          })
        : this.activeStepMode === 'coarse'
          ? this.visualMessage('sliderCoarseStep', {
              step: formatStepNum(this.effectiveCoarseStep),
            })
          : formatStepNum(this.effectiveStep);

    // Fill calculation: start, origin (between two values), or none.
    const fillMode = this.effectiveFill;
    let fillStartPct = 0;
    let fillEndPct = pct;
    if (fillMode === 'origin') {
      const originRaw =
        this.fillOrigin !== null && Number.isFinite(this.fillOrigin)
          ? Math.min(max, Math.max(min, this.fillOrigin))
          : min < 0 && max > 0
            ? 0
            : (min + max) / 2;
      const originPct = scaledValueToPercent(
        originRaw,
        min,
        max,
        scale,
        this.scaleExponent,
        this.scaleFn,
      );
      fillStartPct = Math.min(originPct, pct);
      fillEndPct = Math.max(originPct, pct);
    }
    const fillSpanPct = Math.max(0, fillEndPct - fillStartPct);
    const fillStyleMap: Record<string, string> =
      orientation === 'vertical'
        ? reversed
          ? { top: `${fillStartPct}%`, height: `${fillSpanPct}%` }
          : { bottom: `${fillStartPct}%`, height: `${fillSpanPct}%` }
        : reversed
          ? { right: `${fillStartPct}%`, width: `${fillSpanPct}%` }
          : { left: `${fillStartPct}%`, width: `${fillSpanPct}%` };

    const gradientAttr =
      this.effectiveGradient !== 'none' ? this.effectiveGradient : nothing;

    const thumbStyleMap: Record<string, string> =
      orientation === 'vertical'
        ? reversed
          ? { top: `${pct}%`, transform: 'translate(-50%, -50%)' }
          : { bottom: `${pct}%` }
        : reversed
          ? { left: `${100 - pct}%` }
          : { left: `${pct}%` };

    const trackTouchAction = this.effectiveTouchAction;
    const atMin = this.internalRaw <= min;
    const atMax = this.internalRaw >= max;

    const decDisabled = this.isInteractionLocked || atMin;
    const incDisabled = this.isInteractionLocked || atMax;

    const size = this.effectiveSize;
    const density = this.effectiveDensity;
    const variant = this.effectiveVariant;
    const thumbShape = this.effectiveThumbShape;
    const labelPos = this.effectiveLabelPosition;
    const shape = this.effectiveShape;
    const isArc = shape === 'arc' || shape === 'circle';
    const compact = this.isResponsiveCompact;
    const trackMedia = parseTrackImage(this.trackImage);
    const showCheckerboard =
      this.trackCheckerboard ||
      trackMedia.kind === 'opacity' ||
      trackMedia.kind === 'checkerboard';
    const thumbInner = this.renderThumbInner(formatted);
    const thumbHasContent =
      thumbInner.hasInner || this.showThumbValue || Boolean(this.thumbTemplate);
    const resolvedLoadingLabel =
      this.loadingLabel || this.message('sliderLoading');
    const hasLabelSlotOrText = Boolean(this.label || this.slottedLabel);
    const thumbLabelledBy =
      this.ariaLabelledby ||
      (hasLabelSlotOrText && !this.slottedHeader
        ? this.labelId
        : this.slottedHeader
          ? this.headerId
          : nothing);
    const resolvedTheme = this.resolvedTheme;
    const hasEmptyVisible = this.isEmptyState;
    const paletteAttr =
      typeof this.palette === 'string'
        ? this.palette
        : this.palette
          ? 'custom'
          : nothing;

    const previewEffect = this.effectivePreviewEffect;
    const previewEffectCss = previewEffect
      ? resolvePreviewEffectCss(
          previewEffect.mode,
          this.internalRaw,
          min,
          max,
          previewEffect.filter,
        )
      : null;

    // Histogram & preview data (sanitized, sampled, and windowed for large sets).
    const sanitizedHist = sanitizeSliderSeries(this.histogram);
    this.partialDataNotice = sanitizedHist.partial
      ? this.message('sliderPartialData', {
          invalid: sanitizedHist.invalidCount,
          total: sanitizedHist.totalCount,
        })
      : '';
    const sampledHistRes = sampleSliderSeries(
      sanitizedHist.validValues,
      this.maxPoints,
      samplingMethod,
      {
        windowing: this.windowing,
        focusRatio: pct / 100,
        defaultMethod: 'aggregate',
      },
    );
    const hist = normalizeHistogram(
      sampledHistRes.values.length > 0 ? sampledHistRes.values : null,
    );
    const hasHistogram = showHeavyParts && hist.heights.length > 0;
    const candidateSummaries = [
      sampledHistRes.summary,
      sampledMarksRes.summary,
      sampledStopsRes.summary,
    ];
    this.latestDataSummary = candidateSummaries.reduce((best, curr) =>
      curr.totalPoints > best.totalPoints ? curr : best,
    );
    const dataSummaryText =
      this.latestDataSummary.hiddenPoints > 0
        ? this.message('sliderDataSummarized', {
            shown: this.latestDataSummary.renderedPoints,
            total: this.latestDataSummary.totalPoints,
            hidden: this.latestDataSummary.hiddenPoints,
            method: this.latestDataSummary.method,
          })
        : '';
    const previewItems: readonly {
      label?: string;
      value?: number;
      image?: string;
    }[] = Array.isArray(this.preview)
      ? (this.preview as readonly {
          label?: string;
          value?: number;
          image?: string;
        }[])
      : [];
    const previewText =
      typeof this.preview === 'string' &&
      this.preview &&
      !isPreviewEffectMode(this.preview)
        ? this.preview
        : '';
    const hasPreview = showHeavyParts && (previewItems.length > 0 || Boolean(previewText));

    const resolvedPreviewSummary =
      this.previewSummary ||
      (hasHistogram
        ? this.message('sliderHistogramSummary', {
            count: hist.heights.length,
            peak: hist.peakIndex + 1,
          })
        : hasPreview
          ? previewText ||
            this.message('sliderPreviewSummary', { count: previewItems.length })
          : '');

    // End labels (SLID-A03-F11).
    const showEndLabels =
      this.endLabels || Boolean(this.minLabel) || Boolean(this.maxLabel);
    const minFormatted = this.formatRawValue(min, false);
    const maxFormatted = this.formatRawValue(max, false);
    const resolvedMinLabel = this.minLabel
      ? applyValueTemplate(this.minLabel, { value: minFormatted, raw: min })
      : minFormatted;
    const resolvedMaxLabel = this.maxLabel
      ? applyValueTemplate(this.maxLabel, { value: maxFormatted, raw: max })
      : maxFormatted;
    const startEndText = this.reverse ? resolvedMaxLabel : resolvedMinLabel;
    const endEndText = this.reverse ? resolvedMinLabel : resolvedMaxLabel;

    // Explicit timezone badge for date/time axes (SLID-A03-F09).
    const showTimeZone =
      this.effectiveAxis === 'date' ||
      this.effectiveAxis === 'time' ||
      this.effectiveAxis === 'datetime';
    const resolvedTz = this.timeZone || 'UTC';

    // Current value readout (SLID-A03-F12).
    const readoutPos =
      this.readout === 'start' ||
      this.readout === 'end' ||
      this.readout === 'top' ||
      this.readout === 'bottom'
        ? this.readout
        : 'none';
    const readoutNode =
      readoutPos !== 'none'
        ? html`<output
            class="readout"
            part="readout"
            id=${this.readoutId}
            data-position=${readoutPos}
            >${this.renderBidi(
              formatted,
              this.formatVisualText(formatted, { translated: true }),
            )}</output
          >`
        : nothing;

    // Collect aria-describedby targets.
    const isBusyState = this.isBusy;
    const isInvalidState = this.isCurrentlyInvalid;
    const rawShownErrors = isInvalidState ? this.activeErrorMessages : [];
    const shownErrors =
      isInvalidState && rawShownErrors.length === 0
        ? [
            this.message('sliderInvalidRangeHint', {
              min: this.formatRawValue(min, false),
              max: this.formatRawValue(max, false),
            }),
          ]
        : rawShownErrors;
    const activeWarnings =
      !this.warningConfirmed ? this.activeWarningMessages : [];
    const effectiveErrorText =
      this.boundaryErrorState?.message ||
      this.loadingError ||
      this.deviceErrorText ||
      (this.submitStatus === 'error' ? this.submitMessage : '') ||
      (this.errorState ? this.message('sliderErrorBoundary') : '');
    const describedByIds: string[] = [];
    if (activeReason) describedByIds.push(this.reasonId);
    if (isBusyState || effectiveErrorText) describedByIds.push(this.loadingId);
    if (this.isPendingState) describedByIds.push(this.pendingStatusId);
    if (this.scheduleActive) describedByIds.push(this.scheduleStatusId);
    if (shownErrors.length > 0) describedByIds.push(this.errorId);
    if (activeWarnings.length > 0) describedByIds.push(this.warningId);
    if (this.linkMessage) describedByIds.push(this.linkStatusId);
    if (dataSummaryText) describedByIds.push(this.dataSummaryId);
    if (readoutPos !== 'none') describedByIds.push(this.readoutId);
    if (resolvedPreviewSummary) describedByIds.push(this.previewSummaryId);
    if (showEndLabels) describedByIds.push(this.endLabelsId);
    if (showBubble) describedByIds.push(this.tooltipId);
    if (hasEmptyVisible) describedByIds.push(this.emptyId);
    if (textAlternativeContent) describedByIds.push(this.textAlternativeId);
    if (this.showKeymap) describedByIds.push(this.keymapId);
    if (this.ariaDescribedby && !externalDescText) {
      describedByIds.push(this.ariaDescribedby);
    }
    const describedBy =
      describedByIds.length > 0 ? describedByIds.join(' ') : nothing;

    const histogramNode = hasHistogram
      ? html`<div class="histogram" part="histogram" aria-hidden="true">
          <svg
            class="histogram-svg"
            viewBox=${`0 0 ${hist.heights.length * 10} 36`}
            preserveAspectRatio="none"
          >
            ${hist.heights.map((h, idx) => {
              const barPct = ((idx + 0.5) / hist.heights.length) * 100;
              const active = reversed ? 100 - barPct <= pct : barPct <= pct;
              const barH = Math.max(2, Math.round(h * 34));
              return html`<rect
                class="histogram-bar"
                part="histogram-bar"
                x=${idx * 10 + 1}
                y=${36 - barH}
                width="8"
                height=${barH}
                rx="1"
                ?data-active=${active}
              ></rect>`;
            })}
          </svg>
        </div>`
      : nothing;

    const previewNode = hasPreview
      ? html`<div class="preview" part="preview" aria-hidden="true">
          ${previewItems.length > 0
            ? previewItems.map((item, idx) => {
                const segStart = (idx / previewItems.length) * 100;
                const segEnd = ((idx + 1) / previewItems.length) * 100;
                const posPct = reversed ? 100 - pct : pct;
                const active =
                  posPct >= segStart &&
                  (posPct < segEnd ||
                    (idx === previewItems.length - 1 && posPct <= 100));
                return html`<span
                  class="preview-item"
                  part="preview-item"
                  ?data-active=${active}
                  title=${item.label || ''}
                >
                  ${item.image
                    ? html`<img
                        class="preview-img"
                        src=${item.image}
                        alt=""
                      />`
                    : html`<span class="preview-text"
                        >${item.label ?? ''}</span
                      >`}
                </span>`;
              })
            : html`<span class="preview-item" part="preview-item"
                ><span class="preview-text">${previewText}</span></span
              >`}
        </div>`
      : nothing;

    const tickLefts: string[] = [];
    const ticksNode =
      ticks.length > 0 && orientation === 'horizontal'
        ? html`<div
            class="ticks"
            part="ticks"
            data-position=${this.tickPosition === 'above' ? 'above' : 'below'}
            aria-hidden="true"
          >
            ${ticks.map((tick) => {
              const pos = reversed ? 100 - tick.percent : tick.percent;
              tickLefts.push(`${pos}%`);
              return html`<span
                class="tick"
                part="tick"
                ?data-minor=${!tick.major}
              >
                <span class="tick-line"></span>
                ${tick.major && tick.showLabel
                  ? html`<span class="tick-label" part="tick-label"
                      >${this.renderBidi(
                        tick.label,
                        this.formatVisualText(tick.label, { translated: true }),
                      )}</span
                    >`
                  : nothing}
              </span>`;
            })}
          </div>`
        : nothing;

    const zoneLabelLefts: string[] = [];
    const zoneLabelsNode =
      zones.some((z) => z.label) && orientation === 'horizontal'
        ? html`<div class="zone-labels" part="zone-labels" aria-hidden="true">
            ${zones.map((z) => {
              if (!z.label) return nothing;
              const fromPct = scaledValueToPercent(
                z.from,
                min,
                max,
                scale,
                this.scaleExponent,
                this.scaleFn,
              );
              const toPct = scaledValueToPercent(
                z.to,
                min,
                max,
                scale,
                this.scaleExponent,
                this.scaleFn,
              );
              const midPct = (fromPct + toPct) / 2;
              const pos = reversed ? 100 - midPct : midPct;
              const active = currentZone === z;
              zoneLabelLefts.push(`${pos}%`);
              return html`<span
                class="zone-label"
                part="zone-label"
                title=${z.label}
                ?data-active=${active}
                >${this.renderBidi(
                  z.label,
                  this.formatVisualText(z.label, { abbreviate: true }),
                )}</span
              >`;
            })}
          </div>`
        : nothing;

    const endLabelsNode =
      showEndLabels && orientation === 'horizontal' && sizeTier !== 'minimal'
        ? html`<div class="end-labels" part="end-labels" aria-hidden="true">
            <span class="min-label" part="min-label" title=${startEndText}
              >${this.renderBidi(
                startEndText,
                this.formatVisualText(startEndText, {
                  translated: !this.minLabel,
                }),
              )}</span
            >
            <span class="max-label" part="max-label" title=${endEndText}
              >${this.renderBidi(
                endEndText,
                this.formatVisualText(endEndText, {
                  translated: !this.maxLabel,
                }),
              )}</span
            >
          </div>`
        : nothing;

    const bufferedRanges = this.normalizedBuffered;
    const chapters = this.normalizedChapters;
    const scrubRaw =
      this.seek && this.scrubHoverRaw !== null && !this.dragging
        ? this.scrubHoverRaw
        : this.internalRaw;
    const activeChapter = this.seek
      ? findActiveChapter(scrubRaw, chapters)
      : null;
    const bubbleDisplay =
      this.seek && (this.hovering || this.dragging)
        ? html`${activeChapter?.thumbnail
              ? html`<img
                  class="scrub-thumb"
                  src=${activeChapter.thumbnail}
                  alt=""
                />`
              : nothing}${formatMediaTime(scrubRaw)}${activeChapter?.label
              ? html` · ${activeChapter.label}`
              : nothing}`
        : this.renderBidi(
            tooltipText,
            this.formatVisualText(tooltipText, { translated: true }),
          );

    const showPendingMarker =
      this.isPendingState &&
      this.confirmedRaw !== null &&
      Math.abs(this.confirmedRaw - this.internalRaw) > 1e-6;
    const confirmedMarkerPct = showPendingMarker
      ? scaledValueToPercent(
          this.confirmedRaw!,
          min,
          max,
          scale,
          this.scaleExponent,
          this.scaleFn,
        )
      : 0;
    const pendingMarkerLeft = showPendingMarker
      ? `${reversed ? 100 - confirmedMarkerPct : confirmedMarkerPct}%`
      : '';

    const isCompare = Boolean(this.compareImages);
    const compareCfg: WarSliderCompareConfig =
      typeof this.compareImages === 'object' && this.compareImages !== null
        ? this.compareImages
        : {};
    const compareDividerPos = reversed ? 100 - pct : pct;
    const compareAfterClip = reversed
      ? `inset(0 ${100 - compareDividerPos}% 0 0)`
      : `inset(0 0 0 ${compareDividerPos}%)`;
    const compareBeforeAlt =
      compareCfg.beforeAlt ||
      compareCfg.beforeLabel ||
      this.message('sliderCompareBefore');
    const compareAfterAlt =
      compareCfg.afterAlt ||
      compareCfg.afterLabel ||
      this.message('sliderCompareAfter');
    const compareBeforeLabel =
      compareCfg.beforeLabel ?? this.message('sliderCompareBefore');
    const compareAfterLabel =
      compareCfg.afterLabel ?? this.message('sliderCompareAfter');

    const thumbElementNode = html`<div
      class="thumb"
      part="thumb"
      data-testid=${this.tid('thumb')}
      role="slider"
      data-shape=${thumbShape}
      ?data-has-content=${thumbHasContent}
      tabindex=${this.disabled || this.print ? -1 : 0}
      aria-label=${this.ariaLabelledby ? nothing : accessibleName}
      aria-labelledby=${thumbLabelledBy}
      aria-describedby=${describedBy}
      aria-valuemin=${min}
      aria-valuemax=${max}
      aria-valuenow=${this.internalRaw}
      aria-valuetext=${spoken}
      aria-orientation=${orientation}
      aria-disabled=${this.disabled ? 'true' : nothing}
      aria-readonly=${this.readOnly ? 'true' : nothing}
      aria-required=${this.required ? 'true' : nothing}
      aria-invalid=${isInvalidState ? 'true' : nothing}
      aria-busy=${isBusyState ? 'true' : nothing}
      aria-posinset=${thumbPosinset}
      aria-setsize=${thumbSetsize}
      aria-keyshortcuts=${keyShortcuts || nothing}
      @focus=${() => this.onThumbFocus()}
      @blur=${() => this.onThumbBlur()}
      @keydown=${(e: KeyboardEvent) => this.onThumbKeyDown(e)}
      @keyup=${(e: KeyboardEvent) => this.onThumbKeyUp(e)}
    >
      ${thumbInner.node}
      ${showBubble
        ? html`<span
            class="bubble"
            part="bubble tooltip"
            data-testid=${this.tid('tooltip')}
            id=${this.tooltipId}
            role="tooltip"
            data-edge=${bubbleEdge || nothing}
            @pointerenter=${() => {
              this.hoveringTooltip = true;
            }}
            @pointerleave=${() => {
              this.hoveringTooltip = false;
            }}
            ><slot name="tooltip" @slotchange=${(e: Event) => this.onSlotChange(e)}
              >${bubbleDisplay}</slot
            ></span
          >`
        : nothing}
    </div>`;

    const bufferedStyles: Record<string, string>[] = [];
    const zoneStyles: Record<string, string>[] = [];
    const chapterLefts: string[] = [];
    const markStyles: Record<string, string>[] = [];
    const markerStyles: Record<string, string>[] = [];
    const railMediaImage =
      trackMedia.kind === 'url' ? `url("${trackMedia.url}")` : '';

    const trackNode = isCompare
      ? html`<div class="track-column">
          <div
            class="compare-stage"
            part="compare"
            @pointerenter=${() => {
              this.hovering = true;
            }}
            @pointerleave=${() => {
              this.hovering = false;
            }}
            @pointerdown=${(e: PointerEvent) => this.onTrackPointerDown(e)}
            @pointermove=${(e: PointerEvent) => this.onTrackPointerMove(e)}
            @pointerup=${(e: PointerEvent) => this.onTrackPointerUp(e)}
            @lostpointercapture=${(e: PointerEvent) =>
              this.onTrackLostPointerCapture(e)}
            @pointercancel=${() => {
              this.cancelDrag();
              this.cancelHold(true);
            }}
          >
            <div class="compare-layer" part="compare-before">
              <slot name="before">
                ${compareCfg.beforeSrc
                  ? html`<img
                      src=${compareCfg.beforeSrc}
                      alt=${compareBeforeAlt}
                    />`
                  : nothing}
              </slot>
            </div>
            <div
              class="compare-layer"
              part="compare-after"
            >
              <slot name="after">
                ${compareCfg.afterSrc
                  ? html`<img
                      src=${compareCfg.afterSrc}
                      alt=${compareAfterAlt}
                    />`
                  : nothing}
              </slot>
            </div>
            <span
              class="compare-label"
              part="compare-before-label"
              data-side="before"
              >${compareBeforeLabel}</span
            >
            <span
              class="compare-label"
              part="compare-after-label"
              data-side="after"
              >${compareAfterLabel}</span
            >
            <div
              class="compare-divider"
              part="compare-divider"
            >
              ${thumbElementNode}
            </div>
          </div>
        </div>`
      : html`
      <div class="track-column">
        ${histogramNode}
        ${previewNode}
        ${this.tickPosition === 'above' ? ticksNode : nothing}
        <div
          class="track"
          part="track"
          data-testid=${this.tid('track')}
          @pointerenter=${() => {
            this.hovering = true;
          }}
          @pointerleave=${() => {
            this.hovering = false;
            this.scrubHoverRaw = null;
          }}
          @pointerdown=${(e: PointerEvent) => this.onTrackPointerDown(e)}
          @pointermove=${(e: PointerEvent) => this.onTrackPointerMove(e)}
          @pointerup=${(e: PointerEvent) => this.onTrackPointerUp(e)}
          @lostpointercapture=${(e: PointerEvent) =>
            this.onTrackLostPointerCapture(e)}
          @pointercancel=${() => {
            this.cancelDrag();
            this.cancelHold(true);
          }}
        >
          <div
            class="rail"
            part="rail"
            ?data-checkerboard=${showCheckerboard}
          >
            ${trackMedia.kind !== 'none' && trackMedia.kind !== 'checkerboard'
              ? html`<div
                  class="rail-media"
                  data-kind=${trackMedia.kind}
                  aria-hidden="true"
                ></div>`
              : nothing}
            ${bufferedRanges.length > 0
              ? html`<div class="buffered-ranges" part="buffered" aria-hidden="true">
                  ${bufferedRanges.map((b) => {
                    const startPct = scaledValueToPercent(
                      b.start,
                      min,
                      max,
                      scale,
                      this.scaleExponent,
                      this.scaleFn,
                    );
                    const endPct = scaledValueToPercent(
                      b.end,
                      min,
                      max,
                      scale,
                      this.scaleExponent,
                      this.scaleFn,
                    );
                    const spanPct = Math.max(0, endPct - startPct);
                    const bStyleMap: Record<string, string> =
                      orientation === 'vertical'
                        ? reversed
                          ? { top: `${startPct}%`, height: `${spanPct}%` }
                          : { bottom: `${startPct}%`, height: `${spanPct}%` }
                        : reversed
                          ? { right: `${startPct}%`, width: `${spanPct}%` }
                          : { left: `${startPct}%`, width: `${spanPct}%` };
                    bufferedStyles.push(bStyleMap);
                    return html`<span
                      class="buffered-range"
                      part="buffered-range"
                    ></span>`;
                  })}
                </div>`
              : nothing}
            ${zones.length > 0
              ? html`<div class="zones" part="zones" aria-hidden="true">
                  ${zones.map((z) => {
                    const fromPct = scaledValueToPercent(
                      z.from,
                      min,
                      max,
                      scale,
                      this.scaleExponent,
                      this.scaleFn,
                    );
                    const toPct = scaledValueToPercent(
                      z.to,
                      min,
                      max,
                      scale,
                      this.scaleExponent,
                      this.scaleFn,
                    );
                    const spanPct = Math.max(0, toPct - fromPct);
                    const zStyleMap: Record<string, string> =
                      orientation === 'vertical'
                        ? reversed
                          ? { top: `${fromPct}%`, height: `${spanPct}%` }
                          : { bottom: `${fromPct}%`, height: `${spanPct}%` }
                        : reversed
                          ? { right: `${fromPct}%`, width: `${spanPct}%` }
                          : { left: `${fromPct}%`, width: `${spanPct}%` };
                    zoneStyles.push(zStyleMap);
                    return html`<span
                      class="zone"
                      part="zone"
                      data-tone=${z.tone}
                      title=${z.label}
                    ></span>`;
                  })}
                </div>`
              : nothing}
            ${fillMode !== 'none'
              ? html`<div
                  class="fill"
                  part="fill"
                  data-testid=${this.tid('fill')}
                  data-gradient=${gradientAttr}
                ></div>`
              : nothing}
          </div>
          ${chapters.length > 0
            ? html`<div class="chapters" part="chapters" aria-hidden="true">
                ${chapters.map((ch) => {
                  const cPct = scaledValueToPercent(
                    ch.time,
                    min,
                    max,
                    scale,
                    this.scaleExponent,
                    this.scaleFn,
                  );
                  const pos = reversed ? 100 - cPct : cPct;
                  chapterLefts.push(`${pos}%`);
                  return html`<span
                    class="chapter"
                    part="chapter"
                    title=${ch.label}
                  ></span>`;
                })}
              </div>`
            : nothing}
          ${marks.length > 0
            ? html`<div class="marks" part="marks" aria-hidden="true">
                ${marks.map((mark) => {
                  const mPct = scaledValueToPercent(
                    mark.rawValue,
                    min,
                    max,
                    scale,
                    this.scaleExponent,
                    this.scaleFn,
                  );
                  const markStyleMap: Record<string, string> =
                    orientation === 'vertical'
                      ? reversed
                        ? { top: `${mPct}%`, transform: 'translate(-50%, -50%)' }
                        : { bottom: `${mPct}%` }
                      : reversed
                        ? { left: `${100 - mPct}%` }
                        : { left: `${mPct}%` };
                  markStyles.push(markStyleMap);
                  return html`<span
                    class="mark"
                    part="mark"
                    title=${mark.label || this.formatRawValue(mark.rawValue, false)}
                  ></span>`;
                })}
              </div>`
            : nothing}
          ${markers.length > 0
            ? html`<div class="markers" part="markers" aria-hidden="true">
                ${markers.map((marker) => {
                  const mPct = scaledValueToPercent(
                    marker.rawValue,
                    min,
                    max,
                    scale,
                    this.scaleExponent,
                    this.scaleFn,
                  );
                  const markerStyleMap: Record<string, string> =
                    orientation === 'vertical'
                      ? reversed
                        ? { top: `${mPct}%`, transform: 'translate(-50%, -50%)' }
                        : { bottom: `${mPct}%` }
                      : reversed
                        ? { left: `${100 - mPct}%` }
                        : { left: `${mPct}%` };
                  markerStyles.push(markerStyleMap);
                  return html`<span
                    class="marker"
                    part="marker"
                    data-kind=${marker.kind}
                    title=${marker.label || String(marker.rawValue)}
                  >
                    <span class="marker-pin"></span>
                    ${marker.label
                      ? html`<span
                          class="marker-label"
                          part="marker-label"
                          title=${marker.label}
                          >${this.renderBidi(
                            marker.label,
                            this.formatVisualText(marker.label, {
                              abbreviate: true,
                            }),
                          )}</span
                        >`
                      : nothing}
                  </span>`;
                })}
              </div>`
            : nothing}
          ${showPendingMarker
            ? html`<span
                class="pending-marker"
                part="pending-marker"
                aria-hidden="true"
              ></span>`
            : nothing}
          ${thumbElementNode}
        </div>
        ${this.tickPosition !== 'above' ? ticksNode : nothing}
        ${zoneLabelsNode}
        ${endLabelsNode}
      </div>
    `;

    // Arc / circular slider node (SLID-A04-F09).
    let arcNode: unknown = nothing;
    let arcSizePx = 160;
    let arcThumbStyleMap: Record<string, string> = {};
    if (isArc) {
      const angles = resolveArcAngles(shape, this.startAngle, this.endAngle);
      const ratio = pct / 100;
      const visualRatio = reversed ? 1 - ratio : ratio;
      const cx = 50;
      const cy = 50;
      const radius = 40;
      const railPath = describeArcPath(
        cx,
        cy,
        radius,
        angles.startDeg,
        angles.endDeg,
      );
      const activeDeg = angles.startDeg + visualRatio * angles.sweepDeg;
      const fillStartDeg = reversed ? activeDeg : angles.startDeg;
      const fillEndDeg = reversed ? angles.endDeg : activeDeg;
      const fillPath =
        fillMode !== 'none'
          ? describeArcPath(cx, cy, radius, fillStartDeg, fillEndDeg)
          : '';
      const thumbPt = polarToCartesian(cx, cy, radius, activeDeg);
      arcSizePx =
        Number.isFinite(this.arcSize) && this.arcSize > 0 ? this.arcSize : 160;
      const strokeW = size === 'sm' ? 5 : size === 'lg' ? 10 : 7;
      arcThumbStyleMap = { left: `${thumbPt.x}%`, top: `${thumbPt.y}%` };

      arcNode = html`
        <div
          class="arc-wrap"
          part="arc"
          @pointerenter=${() => {
            this.hovering = true;
          }}
          @pointerleave=${() => {
            this.hovering = false;
          }}
          @pointerdown=${(e: PointerEvent) => this.onTrackPointerDown(e)}
          @pointermove=${(e: PointerEvent) => this.onTrackPointerMove(e)}
          @pointerup=${(e: PointerEvent) => this.onTrackPointerUp(e)}
          @lostpointercapture=${(e: PointerEvent) =>
            this.onTrackLostPointerCapture(e)}
          @pointercancel=${() => {
            this.cancelDrag();
            this.cancelHold(true);
          }}
        >
          <svg
            class="arc-svg"
            viewBox="0 0 100 100"
            aria-hidden="true"
          >
            <path
              class="arc-rail"
              part="arc-rail"
              d=${railPath}
              stroke-width=${strokeW}
            ></path>
            ${fillPath
              ? html`<path
                  class="arc-fill"
                  part="arc-fill"
                  d=${fillPath}
                  stroke-width=${strokeW}
                ></path>`
              : nothing}
          </svg>
          <div class="arc-readout" part="arc-readout" aria-hidden="true">
            <span class="arc-value">${formatted}</span>
            ${this.label
              ? html`<span class="arc-label">${this.label}</span>`
              : nothing}
          </div>
          <div
            class="thumb"
            part="thumb"
            data-testid=${this.tid('thumb')}
            role="slider"
            data-shape=${thumbShape}
            ?data-has-content=${thumbHasContent}
            tabindex=${this.disabled || this.print ? -1 : 0}
            aria-label=${this.ariaLabelledby ? nothing : accessibleName}
            aria-labelledby=${thumbLabelledBy}
            aria-describedby=${describedBy}
            aria-valuemin=${min}
            aria-valuemax=${max}
            aria-valuenow=${this.internalRaw}
            aria-valuetext=${spoken}
            aria-disabled=${this.disabled ? 'true' : nothing}
            aria-readonly=${this.readOnly ? 'true' : nothing}
            aria-required=${this.required ? 'true' : nothing}
            aria-invalid=${isInvalidState ? 'true' : nothing}
            aria-busy=${isBusyState ? 'true' : nothing}
            aria-posinset=${thumbPosinset}
            aria-setsize=${thumbSetsize}
            aria-keyshortcuts=${keyShortcuts || nothing}
            @focus=${() => this.onThumbFocus()}
            @blur=${() => this.onThumbBlur()}
            @keydown=${(e: KeyboardEvent) => this.onThumbKeyDown(e)}
            @keyup=${(e: KeyboardEvent) => this.onThumbKeyUp(e)}
          >
            ${thumbInner.node}
          </div>
        </div>
      `;
    }

    const headerNode =
      hasLabelSlotOrText ||
      this.slottedHeader ||
      this.showValue ||
      showHint ||
      showTimeZone
        ? html`<div class="header" part="header" id=${this.headerId}>
            <slot name="header" @slotchange=${(e: Event) => this.onSlotChange(e)}>
              ${hasLabelSlotOrText
                ? html`<span
                    class="label"
                    part="label"
                    data-testid=${this.tid('label')}
                    id=${this.labelId}
                    title=${this.label || nothing}
                    ><slot
                      name="label"
                      @slotchange=${(e: Event) => this.onSlotChange(e)}
                      >${this.renderBidi(
                        this.label,
                        this.formatVisualText(this.label),
                      )}</slot
                    ></span
                  >`
                : html`<span></span>`}
              <span class="header-meta">
                ${showTimeZone
                  ? html`<span
                      class="timezone"
                      part="timezone"
                      title=${this.message('sliderTimeZone', {
                        timeZone: resolvedTz,
                      })}
                      >${resolvedTz}</span
                    >`
                  : nothing}
                ${showHint
                  ? html`<span class="step-hint" part="step-hint"
                      >${hintText}</span
                    >`
                  : nothing}
                ${this.showValue
                  ? html`<span class="value" part="value" data-testid=${this.tid('value')}
                      >${this.renderBidi(
                        formatted,
                        this.formatVisualText(formatted, { translated: true }),
                      )}</span
                    >`
                  : nothing}
              </span>
            </slot>
          </div>`
        : nothing;

    const showMuteControl =
      !isArc && (this.muteButton || (Boolean(this.media) && !this.seek));
    const mediaIconName = this.getMediaIconName(pct);
    const mediaIconPath = BUILTIN_ICON_PATHS[mediaIconName] ?? '';

    const needsControlRow =
      !isArc &&
      (showMuteControl ||
        this.buttons ||
        Boolean(this.startIcon) ||
        Boolean(this.endIcon) ||
        readoutPos === 'start' ||
        readoutPos === 'end');

    const primaryControl = isArc
      ? arcNode
      : needsControlRow
        ? html`<div class="control-row" part="control-row">
            ${readoutPos === 'start' ? readoutNode : nothing}
            ${showMuteControl
              ? html`<button
                  type="button"
                  class="icon-btn"
                  part="mute-button"
                  aria-pressed=${this.muted ? 'true' : 'false'}
                  aria-label=${this.muted
                    ? this.message('sliderUnmute')
                    : this.message('sliderMute')}
                  ?disabled=${this.disabled}
                  @click=${() => this.toggleMute()}
                >
                  <svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">
                    <path d=${mediaIconPath}></path>
                  </svg>
                </button>`
              : nothing}
            ${this.renderEndIcon(
              this.startIcon,
              this.startIconLabel,
              'start-icon',
            )}
            ${this.buttons
              ? html`<button
                  type="button"
                  class="step-btn"
                  part="decrement-button"
                  data-testid=${this.tid('decrement')}
                  tabindex=${this.keyboardAlternatives ? '0' : '-1'}
                  aria-label=${this.message('sliderDecrease')}
                  ?disabled=${decDisabled}
                  @pointerdown=${(e: PointerEvent) =>
                    this.onStepButtonPointerDown(-1, e)}
                  @pointerup=${() => this.onStepButtonPointerUp()}
                  @pointercancel=${() => this.finishButtonRepeat()}
                  @lostpointercapture=${() => this.finishButtonRepeat()}
                  @click=${() => this.onStepButtonClick(-1)}
                >
                  &minus;
                </button>`
              : nothing}
            ${trackNode}
            ${this.buttons
              ? html`<button
                  type="button"
                  class="step-btn"
                  part="increment-button"
                  data-testid=${this.tid('increment')}
                  tabindex=${this.keyboardAlternatives ? '0' : '-1'}
                  aria-label=${this.message('sliderIncrease')}
                  ?disabled=${incDisabled}
                  @pointerdown=${(e: PointerEvent) =>
                    this.onStepButtonPointerDown(1, e)}
                  @pointerup=${() => this.onStepButtonPointerUp()}
                  @pointercancel=${() => this.finishButtonRepeat()}
                  @lostpointercapture=${() => this.finishButtonRepeat()}
                  @click=${() => this.onStepButtonClick(1)}
                >
                  +
                </button>`
              : nothing}
            ${this.renderEndIcon(
              this.endIcon,
              this.endIconLabel,
              'end-icon',
            )}
            ${readoutPos === 'end' ? readoutNode : nothing}
          </div>`
        : trackNode;

    const printSummaryText = this.message('sliderPrintSummary', {
      label: accessibleName,
      value: formatted,
      min: resolvedMinLabel,
      max: resolvedMaxLabel,
    });

    const sliderBody = html`
      <div
        class="base"
        part="base"
        data-testid=${this.tid('base')}
        data-animate=${this.effectiveAnimate ? 'true' : 'false'}
        data-size-tier=${sizeTier}
        data-lazy-parts=${this.lazyParts
          ? this.visibleInViewport
            ? 'hydrated'
            : 'pending'
          : nothing}
        ?data-paused=${this.paused}
        ?data-error-state=${this.errorState || this.boundaryErrorState !== null}
        dir=${direction}
        data-dir=${direction}
        data-bidi=${this.effectiveBidi}
        data-writing-mode=${this.effectiveWritingMode}
        ?data-has-line-height=${this.lineHeight !== null &&
        this.lineHeight !== undefined &&
        String(this.lineHeight).trim() !== ''}
        data-pseudo-locale=${this.isPseudoActive()
          ? String(this.pseudoLocale)
          : nothing}
        data-orientation=${orientation}
        data-scale=${scale}
        data-size=${size}
        data-density=${density}
        data-variant=${variant}
        data-label-position=${labelPos}
        data-shape=${shape}
        data-theme=${resolvedTheme}
        data-palette=${paletteAttr}
        ?data-reverse=${this.reverse}
        ?data-disabled=${this.disabled}
        ?data-readonly=${this.readOnly}
        ?data-loading=${this.loading}
        ?data-print=${this.print}
        ?data-responsive=${this.responsive}
        ?data-compact=${compact}
        ?data-dragging=${this.dragging}
        ?data-hover=${this.hovering}
        ?data-pressed=${this.pressed}
        ?data-focused=${this.focused}
        ?data-jumping=${this.jumping}
        ?data-holding=${this.holding}
        data-step-mode=${this.activeStepMode}
        ?data-invalid=${isInvalidState}
        ?data-warning=${activeWarnings.length > 0}
        ?data-busy=${isBusyState}
        ?data-muted=${this.muted}
        ?data-pending=${this.isPendingState}
        ?data-untouched=${this.isNeutralUntouched}
        ?data-hydrated=${this.hydrated}
        ?data-reduced-motion=${this.effectiveReducedMotion}
        data-motion=${this.motion}
        ?data-forced-colors=${this.effectiveForcedColors}
        data-forced-colors-mode=${this.forcedColors}
        data-touch-targets=${this.touchTargets}
        aria-busy=${isBusyState ? 'true' : nothing}
      >
        ${labelPos !== 'bottom' ? headerNode : nothing}

        ${previewEffect && previewEffectCss
          ? html`<div
              class="effect-preview"
              part="effect-preview"
            >
              <span
                >${previewEffect.label ||
                this.message('sliderPreviewEffect', {
                  effect: previewEffect.mode,
                })}</span
              >
              <span>${formatted}</span>
            </div>`
          : nothing}

        ${readoutPos === 'top' ? readoutNode : nothing}

        ${primaryControl}

        ${readoutPos === 'bottom' ? readoutNode : nothing}

        ${(() => {
          const stopLefts: string[] = [];
          const speedDurations: string[] = [];
          const stopsBlock =
            stops.length > 0 && orientation === 'horizontal' && !isArc
              ? html`<div class="stops" part="stops" aria-hidden="true">
                  ${stops.map((stop) => {
                    const stopPct = scaledValueToPercent(
                      stop.index,
                      min,
                      max,
                      scale,
                      this.scaleExponent,
                      this.scaleFn,
                    );
                    const pos = reversed ? 100 - stopPct : stopPct;
                    const active = Math.round(this.internalRaw) === stop.index;
                    stopLefts.push(`${pos}%`);
                    return html`<span
                      class="stop"
                      part="stop"
                      title=${stop.label}
                      ?data-active=${active}
                      >${this.renderBidi(
                        stop.label,
                        this.formatVisualText(stop.label, { abbreviate: true }),
                      )}</span
                    >`;
                  })}
                </div>`
              : nothing;

          const speedBlock = this.speed
            ? (() => {
                const sCfg = this.effectiveSpeedConfig;
                const currentSpeed = this.speedPaused ? 0 : this.internalRaw;
                const isPaused = this.speedPaused || currentSpeed <= 0;
                const isReduced =
                  this.motion === 'reduce' ||
                  (this.motion !== 'full' &&
                    sCfg.respectReducedMotion &&
                    this.reducedMotion);
                const animDur =
                  !isPaused && currentSpeed > 0
                    ? `${Math.max(0.15, 1 / currentSpeed).toFixed(2)}s`
                    : '1s';
                speedDurations.push(animDur);
                return html`<div
                  class="speed-controls"
                  part="speed-presets"
                  role="group"
                  aria-label=${accessibleName}
                >
                  ${sCfg.presets.map((p) => {
                    const active =
                      !isPaused && Math.abs(p.value - this.internalRaw) < 1e-6;
                    return html`<button
                      type="button"
                      class="speed-btn"
                      part="speed-preset"
                      aria-pressed=${active ? 'true' : 'false'}
                      ?data-active=${active}
                      ?disabled=${this.isInteractionLocked}
                      @click=${() => {
                        this.speedPaused = false;
                        this.applyRawChange(p.value, {
                          programmatic: false,
                          source: 'user',
                          cause: 'preset',
                          emitInput: true,
                          emitChange: true,
                        });
                      }}
                    >
                      ${p.label}
                    </button>`;
                  })}
                  ${sCfg.allowPause
                    ? html`<button
                        type="button"
                        class="action-btn"
                        part="speed-pause"
                        aria-pressed=${isPaused ? 'true' : 'false'}
                        ?disabled=${this.isInteractionLocked}
                        @click=${() => this.togglePause()}
                      >
                        ${isPaused
                          ? this.message('sliderSpeedResume')
                          : this.message('sliderSpeedPause')}
                      </button>`
                    : nothing}
                  <button
                    type="button"
                    class="action-btn"
                    part="speed-reset"
                    ?disabled=${this.isInteractionLocked}
                    @click=${() => this.resetSpeed()}
                  >
                    ${this.message('sliderResetButton')}
                  </button>
                  <span
                    class="speed-preview"
                    part="speed-preview"
                    ?data-paused=${isPaused}
                    ?data-reduced-motion=${isReduced}
                  >
                    <span class="speed-dot" aria-hidden="true"></span>
                    <span
                      >${isReduced
                        ? this.message('sliderReducedMotion')
                        : formatSpeedValue(
                            currentSpeed,
                            this.message('sliderSpeedPaused'),
                          )}</span
                    >
                  </span>
                </div>`;
              })()
            : nothing;

          this.pendingShadowStyles = {
            trackTouchAction,
            compareRatio: compareCfg.aspectRatio ?? '',
            arcSizePx,
            thumbStyle: isCompare ? {} : thumbStyleMap,
            arcThumbStyle: arcThumbStyleMap,
            fillStyle: fillStyleMap,
            railMediaImage,
            bufferedStyles,
            zoneStyles,
            chapterLefts,
            markStyles,
            markerStyles,
            pendingMarkerLeft,
            tickLefts,
            zoneLabelLefts,
            stopLefts,
            compareClip: isCompare ? compareAfterClip : '',
            compareDividerLeft: isCompare ? `${compareDividerPos}%` : '',
            effectFilter: previewEffectCss?.filter ?? '',
            effectOpacity: previewEffectCss?.opacity ?? '',
            speedDur: speedDurations[0] ?? '',
          };

          return html`
            ${stopsBlock}
            ${labelPos === 'bottom' ? headerNode : nothing}
            ${this.rating
              ? (() => {
                  const rStops = this.normalizedRatingStops;
                  return html`<div
                    class="rating-stops"
                    part="rating-stops"
                    role="group"
                    aria-label=${accessibleName}
                  >
                    ${rStops.map((stop, idx) => {
                      const active =
                        !this.isNeutralUntouched &&
                        Math.abs(stop.value - this.internalRaw) < 1e-6;
                      return html`<button
                        type="button"
                        class="rating-stop"
                        part="rating-stop"
                        aria-pressed=${active ? 'true' : 'false'}
                        aria-posinset=${idx + 1}
                        aria-setsize=${rStops.length}
                        ?data-active=${active}
                        ?disabled=${this.isInteractionLocked}
                        @click=${() => this.selectRatingStop(stop.value)}
                      >
                        ${stop.emoji
                          ? html`<span aria-hidden="true">${stop.emoji} </span>`
                          : nothing}
                        <span>${stop.label}</span>
                      </button>`;
                    })}
                    ${this.neutralStart && !this.isNeutralUntouched
                      ? html`<button
                          type="button"
                          class="action-btn"
                          part="rating-clear"
                          ?disabled=${this.isInteractionLocked}
                          @click=${() => this.clearRating()}
                        >
                          ${this.message('sliderRatingClear')}
                        </button>`
                      : nothing}
                  </div>`;
                })()
              : nothing}

            ${this.zoom
              ? (() => {
                  const zCfg = resolveZoomConfig(
                    this.zoom,
                    min,
                    max,
                    this.resolveDefaultRaw(),
                  );
                  return html`<div class="zoom-controls" part="zoom-controls">
                    ${zCfg.showFit
                      ? html`<button
                          type="button"
                          class="action-btn"
                          part="zoom-fit"
                          ?disabled=${this.isInteractionLocked}
                          @click=${() => this.fitZoom()}
                        >
                          ${this.message('sliderZoomFit')}
                        </button>`
                      : nothing}
                    ${zCfg.showReset
                      ? html`<button
                          type="button"
                          class="action-btn"
                          part="zoom-reset"
                          ?disabled=${this.isInteractionLocked}
                          @click=${() => this.resetZoom()}
                        >
                          ${this.message('sliderZoomReset')}
                        </button>`
                      : nothing}
                  </div>`;
                })()
              : nothing}

            ${speedBlock}
          `;
        })()}

        ${this.resetButton && !this.zoom && !this.speed
          ? html`<div class="utility-row">
              <button
                type="button"
                class="action-btn"
                part="reset-button"
                data-testid=${this.tid('reset')}
                ?disabled=${this.isInteractionLocked}
                @click=${() => this.reset()}
              >
                ${this.message('sliderResetButton')}
              </button>
            </div>`
          : nothing}

        ${this.presets && this.presets.length > 0
          ? (() => {
              const sortedPresets = this.effectivePresets;
              return html`<div
                class="presets"
                part="presets"
                role="group"
                aria-label=${this.message('sliderPresets')}
              >
                ${sortedPresets.map((preset, index) => {
                  const parsed = this.parseExternalInput(preset.value);
                  const active =
                    parsed !== null && Math.abs(parsed.raw - this.internalRaw) < 1e-6;
                  return html`<button
                    type="button"
                    class="preset-btn"
                    part="preset"
                    title=${preset.description || preset.label}
                    aria-label=${preset.label}
                    aria-pressed=${active ? 'true' : 'false'}
                    aria-posinset=${index + 1}
                    aria-setsize=${sortedPresets.length}
                    ?data-active=${active}
                    ?disabled=${this.isInteractionLocked || Boolean(preset.disabled)}
                    @click=${() => this.applyPreset(index)}
                  >
                    ${this.renderBidi(
                      preset.label,
                      this.formatVisualText(preset.label, { abbreviate: true }),
                    )}
                  </button>`;
                })}
              </div>`;
            })()
          : nothing}

        ${shownErrors.length > 0
          ? html`<div
              class="validation-error"
              part="validation-error"
              data-testid=${this.tid('validation-error')}
              id=${this.errorId}
              role="alert"
            >
              ${shownErrors.map((msg) => html`<span>${msg}</span>`)}
            </div>`
          : nothing}

        ${activeWarnings.length > 0
          ? html`<div
              class="warning-row"
              part="warning"
              id=${this.warningId}
              role="status"
              aria-live="polite"
            >
              <span>${activeWarnings[0]}</span>
              ${this.warnSuggestion
                ? html`<span class="warning-suggestion"
                    >${this.warnSuggestion}</span
                  >`
                : nothing}
              ${this.warnConfirmable
                ? html`<button
                    type="button"
                    class="warning-confirm"
                    part="warning-confirm"
                    @click=${() => this.confirmWarning()}
                  >
                    ${this.message('sliderWarningConfirm')}
                  </button>`
                : nothing}
            </div>`
          : nothing}

        ${isBusyState || this.validating
          ? html`<div
              class="loader-row"
              id=${this.loadingId}
              role="status"
              aria-live="polite"
            >
              <span class="loader" part="loader" aria-hidden="true"></span>
              <span part="loading-status" data-testid=${this.tid('loading')}
                >${this.validating
                  ? this.message('sliderValidating')
                  : this.debouncing && !this.loading && !this.busy && !this.submitting
                    ? this.message('sliderDebouncing')
                    : resolvedLoadingLabel}</span
              >
            </div>`
          : effectiveErrorText
            ? html`<div
                class="error-row"
                part="error"
                data-testid=${this.tid('error')}
                id=${this.loadingId}
                role="alert"
              >
                <span>${effectiveErrorText}</span>
                <button
                  type="button"
                  class="retry-btn"
                  part="retry-button"
                  data-testid=${this.tid('retry')}
                  @click=${() => this.retry()}
                >
                  ${this.message('sliderRetry')}
                </button>
              </div>`
            : this.submitStatus === 'success' && this.submitMessage
              ? html`<p
                  class="submit-status"
                  part="submit-status"
                  role="status"
                  aria-live="polite"
                >
                  ${this.submitMessage}
                </p>`
              : nothing}

        ${this.isPendingState
          ? html`<div
              class="pending-status"
              part="pending-status"
              id=${this.pendingStatusId}
              role="status"
              aria-live="polite"
            >
              ${this.message('sliderPending')}
            </div>`
          : nothing}

        ${this.scheduleActive
          ? html`<div
              class="schedule-row"
              part="schedule-status"
              id=${this.scheduleStatusId}
              role="status"
              aria-live="polite"
            >
              <span
                >${this.scheduleLabel ? `${this.scheduleLabel}: ` : ''}${this.message(
                  'sliderScheduleActive',
                  { remaining: formatRemainingDuration(this.scheduleRemainingMs) },
                )}</span
              >
              <button
                type="button"
                class="action-btn"
                part="schedule-cancel"
                @click=${() => this.cancelSchedule(true)}
              >
                ${this.message('sliderScheduleCancel')}
              </button>
            </div>`
          : nothing}

        ${this.linkMessage
          ? html`<p
              class="link-note"
              part="link-status"
              id=${this.linkStatusId}
              role="status"
              aria-live="polite"
            >
              ${this.isPendingState
          ? html`<div
              class="pending-status"
              part="pending-status"
              id=${this.pendingStatusId}
              role="status"
              aria-live="polite"
            >
              ${this.message('sliderPending')}
            </div>`
          : nothing}

        ${this.scheduleActive
          ? html`<div
              class="schedule-row"
              part="schedule-status"
              id=${this.scheduleStatusId}
              role="status"
              aria-live="polite"
            >
              <span
                >${this.scheduleLabel ? `${this.scheduleLabel}: ` : ''}${this.message(
                  'sliderScheduleActive',
                  { remaining: formatRemainingDuration(this.scheduleRemainingMs) },
                )}</span
              >
              <button
                type="button"
                class="action-btn"
                part="schedule-cancel"
                @click=${() => this.cancelSchedule(true)}
              >
                ${this.message('sliderScheduleCancel')}
              </button>
            </div>`
          : nothing}

        ${this.linkMessage}
            </p>`
          : nothing}

        ${this.keyboardAlternatives
          ? html`<div
              class="keyboard-alternatives"
              part="keyboard-alternatives"
              role="group"
              aria-label=${accessibleName}
            >
              <button
                type="button"
                class="action-btn"
                part="alt-min"
                ?disabled=${decDisabled}
                @click=${() => {
                  this.applyRawChange(min, {
                    programmatic: false,
                    source: 'user',
                    cause: 'button',
                    emitInput: true,
                    emitChange: true,
                  });
                  this.enqueueAnnouncement('value', this.getFormattedValue(true));
                }}
              >
                ${this.message('sliderAltJumpMin')}
              </button>
              <button
                type="button"
                class="action-btn"
                part="alt-decrement"
                aria-label=${this.message('sliderDecrease')}
                ?disabled=${decDisabled}
                @click=${() => {
                  this.applyRawChange(this.internalRaw - this.effectiveStep, {
                    programmatic: false,
                    source: 'user',
                    cause: 'button',
                    emitInput: true,
                    emitChange: true,
                  });
                  this.enqueueAnnouncement('value', this.getFormattedValue(true));
                }}
              >
                ${this.message('sliderDecrease')}
              </button>
              <button
                type="button"
                class="action-btn"
                part="alt-increment"
                aria-label=${this.message('sliderIncrease')}
                ?disabled=${incDisabled}
                @click=${() => {
                  this.applyRawChange(this.internalRaw + this.effectiveStep, {
                    programmatic: false,
                    source: 'user',
                    cause: 'button',
                    emitInput: true,
                    emitChange: true,
                  });
                  this.enqueueAnnouncement('value', this.getFormattedValue(true));
                }}
              >
                ${this.message('sliderIncrease')}
              </button>
              <button
                type="button"
                class="action-btn"
                part="alt-max"
                ?disabled=${incDisabled}
                @click=${() => {
                  this.applyRawChange(max, {
                    programmatic: false,
                    source: 'user',
                    cause: 'button',
                    emitInput: true,
                    emitChange: true,
                  });
                  this.enqueueAnnouncement('value', this.getFormattedValue(true));
                }}
              >
                ${this.message('sliderAltJumpMax')}
              </button>
              ${this.holdToFill
                ? html`<button
                    type="button"
                    class="action-btn"
                    part="alt-hold-confirm"
                    ?disabled=${this.isInteractionLocked}
                    @click=${() => {
                      this.applyRawChange(max, {
                        programmatic: false,
                        source: 'user',
                        cause: 'hold',
                        emitInput: true,
                        emitChange: true,
                      });
                      this.enqueueAnnouncement(
                        'status',
                        this.message('sliderHoldComplete', {
                          value: this.getFormattedValue(true),
                        }),
                      );
                    }}
                  >
                    ${this.message('sliderAltHoldConfirm')}
                  </button>`
                : nothing}
              ${this.effectiveTooltipMode !== 'never'
                ? html`<button
                    type="button"
                    class="action-btn"
                    part="alt-tooltip"
                    aria-pressed=${showBubble ? 'true' : 'false'}
                    ?disabled=${this.disabled}
                    @click=${() => this.toggleTooltipByKey()}
                  >
                    ${this.message('sliderAltTooltip')}
                  </button>`
                : nothing}
            </div>`
          : nothing}

        ${this.showKeymap
          ? html`<div
              class="keymap-panel"
              part="keymap"
              id=${this.keymapId}
              role="region"
              aria-label=${this.message('sliderKeymapTitle')}
            >
              <p class="keymap-title">${this.message('sliderKeymapTitle')}</p>
              <ul class="keymap-list">
                ${keymapEntries.map(
                  (entry) => html`<li class="keymap-item">
                    <kbd class="keymap-key">${entry.key}</kbd>
                    <span>${entry.description}</span>
                  </li>`,
                )}
              </ul>
            </div>`
          : nothing}

        ${textAlternativeContent
          ? html`<p
              class=${textAlternativeMode === 'visible'
                ? 'text-alternative'
                : 'sr-only'}
              part="text-alternative"
              id=${this.textAlternativeId}
            >
              ${textAlternativeContent}
            </p>`
          : nothing}

        <p class="print-summary" part="print-summary">${printSummaryText}</p>

        ${resolvedPreviewSummary
          ? html`<span class="sr-only" id=${this.previewSummaryId}
              >${resolvedPreviewSummary}</span
            >`
          : nothing}

        ${showEndLabels
          ? html`<span class="sr-only" id=${this.endLabelsId}
              >${this.message('sliderRangeSummary', {
                min: resolvedMinLabel,
                max: resolvedMaxLabel,
              })}</span
            >`
          : nothing}

        ${this.debug
          ? html`<pre
              class="debug-panel"
              part="debug"
              aria-label=${this.message('sliderDebugTitle')}
            >${JSON.stringify(this.getState(), null, 2)}</pre>`
          : nothing}

        ${dataSummaryText
          ? html`<p
              class="data-summary"
              part="data-summary"
              id=${this.dataSummaryId}
              role="status"
              aria-live="polite"
            >
              ${dataSummaryText}
            </p>`
          : nothing}

        ${this.partialDataNotice
          ? html`<p
              class="partial-status"
              part="partial-status"
              role="status"
              aria-live="polite"
            >
              ${this.partialDataNotice}
            </p>`
          : nothing}

        ${this.lazyFeatureLoading
          ? html`<p
              class="lazy-placeholder"
              part="lazy-placeholder"
              role="status"
              aria-live="polite"
            >
              ${this.message('sliderLazyLoading', {
                feature: this.lazyFeatureLoading,
              })}
            </p>`
          : nothing}

        ${this.diagnosticsPanel
          ? (() => {
              const report = this.diagnostics();
              return html`<section
                class="diagnostics-panel"
                part="diagnostics"
                data-testid=${this.tid('diagnostics')}
                id=${this.diagnosticsId}
                tabindex="0"
                role="region"
                aria-label=${this.message('sliderDiagnosticsTitle')}
              >
                <div class="diagnostics-header">
                  <strong>${this.message('sliderDiagnosticsTitle')}</strong>
                  <div class="diagnostics-actions">
                    <button
                      type="button"
                      class="action-btn"
                      @click=${() => this.replaySeed(this.lastDiagnosticsSeed)}
                    >
                      ${this.message('sliderDiagnosticsReplay')}
                    </button>
                    <button
                      type="button"
                      class="action-btn"
                      @click=${() => this.clearEventLog()}
                    >
                      ${this.message('sliderDiagnosticsClear')}
                    </button>
                  </div>
                </div>
                <pre class="diagnostics-pre">${JSON.stringify(
                  {
                    localOnly: report.localOnly,
                    productionOff: report.productionOff,
                    seed: report.seed,
                    replay: this.lastSeedReplay,
                    timings: report.timings,
                    warnings: report.warnings,
                    recentEvents: report.recentEvents.slice(-5),
                    resources: report.resources,
                  },
                  null,
                  2,
                )}</pre>
              </section>`;
            })()
          : nothing}

        <div
          class="empty-state"
          part="empty"
          data-testid=${this.tid('empty')}
          id=${this.emptyId}
          ?hidden=${!hasEmptyVisible}
        >
          <slot name="empty" @slotchange=${(e: Event) => this.onSlotChange(e)}>
            ${this.emptyMessage || this.emptyText
              ? html`<span>${this.renderBidi(
                  this.emptyMessage || this.emptyText,
                  this.formatVisualText(this.emptyMessage || this.emptyText),
                )}</span>`
              : html`<span>${this.renderBidi(
                  this.message('sliderEmpty'),
                  this.visualMessage('sliderEmpty'),
                )}</span>`}
          </slot>
        </div>
        ${hasEmptyVisible && !this.slottedEmpty
          ? html`<p class="empty-hint" part="empty-hint">
              ${this.message('sliderEmptyAction')}
            </p>`
          : nothing}

        ${activeReason
          ? html`<p class="reason" part="reason" id=${this.reasonId}>
              ${activeReason}
            </p>`
          : nothing}
      </div>
    `;

    if (this.floating) {
      const triggerText =
        this.popoverLabel || `${accessibleName}: ${formatted}`;
      const placement = this.effectivePopoverPlacement;
      const portalTarget = this.popoverOpen ? this.resolvePortalContainer() : null;
      const buildPopoverPanel = (isPortal: boolean) => html`<div
        class="popover-panel"
        part="popover-panel"
        id=${this.popoverId}
        role="dialog"
        aria-modal="false"
        aria-label=${accessibleName}
        data-placement=${placement}
        ?data-portal=${isPortal}
        dir=${direction}
        @keydown=${(e: KeyboardEvent) => this.onPopoverKeyDown(e)}
      >
        ${sliderBody}
        <div class="popover-actions">
          <button
            type="button"
            class="popover-btn"
            part="popover-close"
            @click=${() => this.closePopover(true)}
          >
            ${this.message('sliderPopoverClose')}
          </button>
          <button
            type="button"
            class="popover-btn"
            part="popover-apply"
            data-primary
            @click=${() => this.onPopoverApply()}
          >
            ${this.message('sliderPopoverApply')}
          </button>
        </div>
      </div>`;

      this.lastPortalPopoverTemplate =
        this.popoverOpen && portalTarget ? buildPopoverPanel(true) : nothing;

      return html`
        <div
          class="popover-root"
          dir=${direction}
          @keydown=${(e: KeyboardEvent) => this.onPopoverKeyDown(e)}
        >
          <button
            type="button"
            class="popover-trigger"
            part="popover-trigger"
            aria-haspopup="dialog"
            aria-expanded=${this.popoverOpen ? 'true' : 'false'}
            aria-controls=${this.popoverId}
            aria-label=${this.popoverLabel ||
            this.message('sliderPopoverOpen', { label: accessibleName })}
            ?disabled=${this.disabled}
            @click=${() => this.togglePopoverPanel()}
          >
            ${triggerText}
          </button>
          ${this.popoverOpen && !portalTarget ? buildPopoverPanel(false) : nothing}
        </div>
      `;
    }

    this.lastPortalPopoverTemplate = nothing;
    return sliderBody;
  }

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
