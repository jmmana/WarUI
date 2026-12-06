import { css, html, nothing, type PropertyValues } from 'lit';
import {
  formatMessage,
  Messages,
  resolveDirection,
  resolveLocale,
} from '@warlockcode/warui-core';
import { WarUITestMode } from '../../base/dev-warn.js';
import { closestAttribute, watchLocale } from '../../base/locale-watch.js';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import { WarUIConfig } from '../../base/war-ui-config.js';
import { LiveRegionController } from '../../controllers/live-region.js';
import {
  applyMagnetSnap,
  applyValueTemplate,
  computeTicks,
  defaultTrueConverter,
  describeArcPath,
  evaluateWarnCondition,
  findActiveZone,
  formatSliderValue,
  matchesWheelModifier,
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
  ratioToValue,
  rebalanceLinkedValues,
  resolveArcAngles,
  resolveBounds,
  resolveCoarseStep,
  resolveFineStep,
  resolveKeyAction,
  resolvePrecision,
  resolveStep,
  scaledValueToPercent,
  snapAndClamp,
  ticksConverter,
  valueToRatio,
  warnConverter,
  type LinkedPeerSpec,
  type NormalizedSliderMark,
  type NormalizedSliderMarker,
  type NormalizedSliderStop,
  type NormalizedSliderZone,
  type WarSliderPreset,
  type WarSliderStats,
  type WarSliderTick,
  type WarSliderValidationResult,
} from './slider-model.js';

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

/** Scoped registry of linked slider groups per root node (prevents cross-shadow/test leaks). */
const LINKED_SLIDER_GROUPS = new WeakMap<Node, Map<string, Set<WarSlider>>>();

const catalog = new Messages();

const BUILTIN_ICON_PATHS: Readonly<Record<string, string>> = {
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
};

const STROKE_ICONS = new Set(['brightness-low', 'brightness-high', 'cold', 'slow']);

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
 * @slot thumb - Optional custom content rendered inside the slider thumb.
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
 * @csspart presets - Container for quick preset buttons.
 * @csspart preset - Individual quick preset button.
 * @csspart validation-error - Validation error message container.
 * @csspart warning - Non-blocking soft-limit warning message container.
 * @csspart warning-confirm - Optional confirm button inside the warning message.
 * @csspart submit-status - Submission success or status message container.
 * @csspart link-status - Linked slider constraint status message.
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
    locale: {},
    announceChange: { type: Boolean, attribute: 'announce-change' },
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
    preview: { attribute: false },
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
  };

  static override styles = [
    WarElement.styles,
    css`
      :host {
        display: block;
        inline-size: 100%;
        font-family: var(--war-font-family, system-ui, sans-serif);
        color: var(--war-color-text, currentColor);
        --_track-size: var(--war-slider-track-size, 6px);
        --_thumb-size: var(--war-slider-thumb-size, 20px);
        --_track-bg: var(--war-slider-track-color, var(--war-color-border));
        --_fill-bg: var(--war-slider-fill-color, var(--war-color-primary));
        --_thumb-bg: var(--war-slider-thumb-color, var(--war-color-surface));
        --_thumb-border: var(
          --war-slider-thumb-border,
          var(--war-color-primary)
        );
        --_focus-ring: var(
          --war-slider-focus-ring,
          var(--war-color-focus, var(--war-color-primary))
        );
        --_hover-ring: var(
          --war-slider-hover-ring,
          color-mix(in srgb, var(--_focus-ring) 20%, transparent)
        );
        --_bubble-bg: var(
          --war-slider-bubble-bg,
          var(--war-color-surface-elevated, var(--war-color-surface))
        );
        --_bubble-text: var(
          --war-slider-bubble-text,
          var(--war-color-text, currentColor)
        );
        --_bubble-border: var(
          --war-slider-bubble-border,
          var(--war-color-border)
        );
        --_mark-color: var(
          --war-slider-mark-color,
          var(--war-color-text-muted, currentColor)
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
      .base {
        display: flex;
        flex-direction: column;
        gap: var(--war-space-xs, 4px);
        inline-size: 100%;
        block-size: 100%;
      }
      .header {
        display: flex;
        align-items: baseline;
        justify-content: space-between;
        gap: var(--war-space-sm, 8px);
        font-size: var(--war-font-size-sm, 0.875rem);
      }
      .header-meta {
        display: inline-flex;
        align-items: center;
        gap: var(--war-space-xs, 6px);
      }
      .label {
        font-weight: 500;
        color: var(--war-color-text, currentColor);
      }
      .value {
        font-variant-numeric: tabular-nums;
        color: var(--war-color-text-muted, var(--war-color-text, currentColor));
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
        border-radius: var(--war-radius-full, 9999px);
        background: var(--_thumb-bg);
        border: 2px solid var(--_thumb-border);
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
      .thumb:focus-visible,
      .base[data-focused] .thumb:focus {
        outline: 2px solid var(--_focus-ring);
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
        border-radius: var(--war-radius-sm, 4px);
        border: 1px solid var(--_bubble-border);
        background: var(--_bubble-bg);
        color: var(--_bubble-text);
        font-size: var(--war-font-size-xs, 0.75rem);
        font-variant-numeric: tabular-nums;
        white-space: nowrap;
        pointer-events: none;
        box-shadow: var(--war-shadow-sm, none);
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
        min-block-size: 1.5rem;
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
      /* SLID-A04-F02: Sizes and densities */
      :host([size='sm']) {
        --_track-size: var(--war-slider-track-size, 4px);
        --_thumb-size: var(--war-slider-thumb-size, 16px);
      }
      :host([size='lg']) {
        --_track-size: var(--war-slider-track-size, 10px);
        --_thumb-size: var(--war-slider-thumb-size, 26px);
      }
      :host([density='compact']) .base,
      .base[data-compact] {
        gap: 2px;
      }
      :host([density='compact']) .track,
      .base[data-compact] .track {
        block-size: max(var(--_thumb-size), 24px);
      }
      :host([density='compact']) .header,
      .base[data-compact] .header {
        font-size: var(--war-font-size-xs, 0.75rem);
      }
      :host([density='comfortable']) .base {
        gap: var(--war-space-sm, 8px);
      }
      :host([density='comfortable']) .track {
        block-size: max(var(--_thumb-size), 40px);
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
        box-shadow: var(--war-shadow-md, 0 4px 12px color-mix(in srgb, currentColor 15%, transparent));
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
      @media (prefers-reduced-motion: reduce) {
        .thumb,
        .fill,
        .step-btn,
        .rail {
          transition: none !important;
        }
        .loader {
          animation: none !important;
        }
      }
      @media (forced-colors: active) {
        .rail {
          background: GrayText;
          border: 1px solid CanvasText;
        }
        .fill {
          background: Highlight;
        }
        .thumb {
          background: Canvas;
          border-color: Highlight;
        }
        .thumb:focus-visible {
          outline-color: Highlight;
        }
        .bubble,
        .step-hint {
          background: Canvas;
          color: CanvasText;
          border-color: CanvasText;
        }
        .base[data-disabled] {
          opacity: 1;
        }
        .base[data-disabled] .fill,
        .base[data-disabled] .thumb {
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
  declare locale: string;
  declare announceChange: boolean;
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
    | string
    | null;
  declare previewSummary: string;
  declare endLabels: boolean;
  declare minLabel: string;
  declare maxLabel: string;
  declare readout: 'none' | 'start' | 'end' | 'top' | 'bottom';
  declare readoutTemplate: string;
  declare size: 'sm' | 'md' | 'lg';
  declare density: 'default' | 'compact' | 'comfortable';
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
    this.locale = '';
    this.announceChange = false;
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
    this.currency = 'USD';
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
    return resolveLocale(this.locale, '', [
      WarUIConfig.get().locale ?? '',
      closestAttribute(this, 'lang') ?? '',
    ]);
  }

  /** Effective writing direction (`ltr` or `rtl`). */
  get resolvedDirection(): 'ltr' | 'rtl' {
    const own = this.getAttribute('dir')?.trim().toLowerCase();
    if (own === 'ltr' || own === 'rtl') return own;
    const inherited = closestAttribute(
      this,
      'dir',
      (val) => val === 'ltr' || val === 'rtl',
      false,
    );
    if (inherited === 'ltr' || inherited === 'rtl') return inherited;
    return resolveDirection(this.resolvedLocale, 'auto');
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
    return normalizeStops(this.stops, this.labelField, this.valueField);
  }

  private get bounds() {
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

  private get effectiveDensity(): 'default' | 'compact' | 'comfortable' {
    return this.density === 'compact' || this.density === 'comfortable'
      ? this.density
      : 'default';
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
    if (this.invalid || this.error.trim().length > 0) return true;
    if (!this.shouldShowValidationErrors) return false;
    return this.activeErrorMessages.length > 0;
  }

  private get isResponsiveCompact(): boolean {
    if (!this.responsive) return false;
    const bp =
      Number.isFinite(this.compactBreakpoint) && this.compactBreakpoint > 0
        ? this.compactBreakpoint
        : 280;
    const width = this.containerWidth || this.trackWidth;
    return width > 0 && width < bp;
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

  private message(
    key: string,
    values: Readonly<Record<string, string | number>> = {},
  ): string {
    const locale = this.resolvedLocale;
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
    void catalog.load(locale).then(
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
    const { min, max } = this.bounds;
    const base =
      this.relativeBase !== null && Number.isFinite(this.relativeBase)
        ? this.relativeBase
        : this.defaultValue !== null
          ? this.resolveDefaultRaw()
          : 0;
    return formatSliderValue({
      rawValue,
      min,
      max,
      type: this.effectiveType,
      displayAs: this.effectiveDisplayAs,
      relativeBase: base,
      precision: this.effectivePrecision,
      locale: this.resolvedLocale,
      timeZone: this.timeZone,
      format: this.format,
      unit: this.unit,
      currency: this.currency,
      notation: this.effectiveNotation,
      axis: this.effectiveAxis,
      stops: this.normalizedStops,
      spoken,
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
    return {
      value: this.formatRawValue(this.internalRaw, spoken),
      raw: this.internalRaw,
      percent: `${pct}%`,
      min: this.formatRawValue(min, false),
      max: this.formatRawValue(max, false),
      zone: zone?.label ?? '',
    };
  }

  /** Locale-formatted display string for the current value. */
  getFormattedValue(spoken = false): string {
    let formatted = this.formatRawValue(this.internalRaw, spoken);
    if (this.readoutTemplate) {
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
      } catch {
        // Fallback below.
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
        this.live.announce(
          this.message('sliderReset', { value: this.getFormattedValue(true) }),
        );
      }
    } else {
      this.syncHostAttrs();
    }
    return changed;
  }

  override focus(options?: FocusOptions): void {
    if (this.disabled || !this.isConnected) return;
    const thumb = this.shadowRoot?.querySelector<HTMLElement>('.thumb');
    if (thumb) {
      thumb.focus(options);
    } else {
      super.focus(options);
    }
  }

  override blur(): void {
    if (!this.isConnected) return;
    const thumb = this.shadowRoot?.querySelector<HTMLElement>('.thumb');
    if (thumb && this.shadowRoot?.activeElement === thumb) {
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

  override connectedCallback(): void {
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
    this.addEventListener('wheel', this.onHostWheel, { passive: false });
    this.reconcileModel(false);
    this.registerLinkGroup();
    this.restorePersistedValue();
    this.attachLinkedElement();
    this.syncFormValue();
    this.syncValidity();
    this.syncHostAttrs();
  }

  override disconnectedCallback(): void {
    try {
      this.removeEventListener('wheel', this.onHostWheel);
      this.unbindPopoverOutside();
      this.unregisterLinkGroup();
      this.cancelAllInteractions();
      this.cancelDebounce();
      this.cancelSubmit();
      this.detachLinkedElement();
      this.resizeObserver?.disconnect();
      this.resizeObserver = null;
      super.disconnectedCallback();
    } finally {
      this.unwatchLocale?.();
      this.unwatchLocale = undefined;
      this.unwatchConfig?.();
      this.unwatchConfig = undefined;
      this.loadedLocale = undefined;
    }
  }

  protected override firstUpdated(): void {
    const track = this.shadowRoot?.querySelector<HTMLElement>('.track');
    const base = this.shadowRoot?.querySelector<HTMLElement>('.base');
    if (track) {
      const initialW = track.getBoundingClientRect().width;
      if (initialW > 0) this.trackWidth = initialW;
    }
    if (base) {
      const initialBaseW = base.getBoundingClientRect().width;
      if (initialBaseW > 0) this.containerWidth = initialBaseW;
    }
    if (typeof ResizeObserver !== 'undefined' && (track || base)) {
      this.resizeObserver?.disconnect();
      this.resizeObserver = new ResizeObserver((entries) => {
        for (const entry of entries) {
          const w = entry.contentRect?.width ?? 0;
          if (w <= 0) continue;
          if (entry.target === track && Math.abs(w - this.trackWidth) > 1) {
            this.trackWidth = w;
          } else if (
            entry.target === base &&
            Math.abs(w - this.containerWidth) > 1
          ) {
            this.containerWidth = w;
          }
        }
      });
      if (track) this.resizeObserver.observe(track);
      if (base) this.resizeObserver.observe(base);
    }
    this.lastActiveZone = this.activeZone;
  }

  protected override willUpdate(changed: PropertyValues): void {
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
        this.live.announce(
          this.loadingLabel || this.message('sliderLoading'),
        );
      }
    }
    if (changed.has('popoverOpen')) {
      if (this.popoverOpen && this.floating) {
        this.bindPopoverOutside();
      } else {
        this.unbindPopoverOutside();
      }
    }

    if (changed.has('value')) {
      const parsed = this.parseExternalInput(this.value);
      if (parsed !== null) {
        this.hasExplicitValue = true;
        this.valueKind = parsed.kind;
        if (parsed.raw !== this.internalRaw) {
          this.reconcileFromRaw(parsed.raw, true);
        }
      } else if (
        this.value === null ||
        this.value === undefined ||
        this.value === ''
      ) {
        this.hasExplicitValue = false;
        this.internalRaw = this.resolveDefaultRaw();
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
      changed.has('defaultValue')
    ) {
      this.reconcileModel(false);
    }

    if (changed.has('zones')) {
      this.lastActiveZone = this.activeZone;
    }

    if (changed.has('syncWith')) {
      this.attachLinkedElement();
    }

    if (changed.has('link')) {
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
      if (this.announceChange && this.isConnected && this.effectiveDebounce === 0) {
        this.live.announce(this.getFormattedValue(true));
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
      this.live.announce(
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

  /** Returns the serialized form submission value based on `submitAs` (or `null` when disabled). */
  getFormValue(): string | null {
    if (this.disabled) return null;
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
    if (WarUITestMode.instantTransitions) set('data-war-test-mode', '');
    else this.removeAttribute('data-war-test-mode');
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
      globalThis.clearTimeout(this.debounceTimer);
      this.debounceTimer = null;
    }

    const wasDebouncing = this.debouncing;
    this.pendingDebouncedDetail = detail;
    this.debouncing = true;
    this.syncHostAttrs();
    if (!wasDebouncing && this.isConnected) {
      this.live.announce(this.message('sliderDebouncing'));
    }

    this.debounceTimer = globalThis.setTimeout(() => {
      this.debounceTimer = null;
      const pending = this.pendingDebouncedDetail;
      this.pendingDebouncedDetail = null;
      this.debouncing = false;
      this.syncHostAttrs();
      if (pending) {
        const committed = this.dispatchSliderEvent('war-slider-change', pending);
        if (committed) {
          this.onChangeCommitted(pending);
          if (this.announceChange && this.isConnected) {
            this.live.announce(this.getFormattedValue(true));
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
      globalThis.clearTimeout(this.debounceTimer);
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
    globalThis.clearTimeout(this.debounceTimer);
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
      this.live.announce(msg);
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
        this.live.announce(allErrors[0]);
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
    const list = this.presets ?? [];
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
      this.live.announce(this.message('sliderWarningConfirmed'));
    }
  }

  private checkWarnTransition(): void {
    const warnings = this.activeWarningMessages;
    const active = warnings.length > 0 && !this.warningConfirmed;
    if (active && !this.lastWarnActive && this.isConnected && warnings[0]) {
      this.live.announce(warnings[0]);
    }
    this.lastWarnActive = active;
  }

  // --- Linked sliders (SLID-A05-F08) ---

  private registerLinkGroup(): void {
    this.unregisterLinkGroup();
    const groupName = this.link.trim();
    if (!groupName || !this.isConnected) return;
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
    const groupName = this.link.trim();
    if (!groupName) return [];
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
        this.live.announce(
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
      this.live.announce(this.loadingLabel || this.message('sliderLoading'));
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
        this.live.announce(this.submitMessage);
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
      if (this.isConnected) {
        this.live.announce(errMsg);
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
        this.live.announce(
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
    const now = Date.now();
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
      const arcEl = this.shadowRoot?.querySelector<HTMLElement>('.arc-wrap');
      if (!arcEl) return null;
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
    const track = this.shadowRoot?.querySelector<HTMLElement>('.track');
    if (!track) return null;
    const rect = track.getBoundingClientRect();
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
    if (!this.animateTrackClick) return;
    if (this.jumpTimer !== null) {
      globalThis.clearTimeout(this.jumpTimer);
    }
    this.jumping = true;
    this.jumpTimer = globalThis.setTimeout(() => {
      this.jumping = false;
      this.jumpTimer = null;
    }, 180);
  }

  private clearJumpAnimation(): void {
    if (this.jumpTimer !== null) {
      globalThis.clearTimeout(this.jumpTimer);
      this.jumpTimer = null;
    }
    this.jumping = false;
  }

  private onTrackPointerDown(event: PointerEvent): void {
    if (this.isInteractionLocked) return;
    if (event.button !== 0 && event.pointerType === 'mouse') return;

    const track = event.currentTarget as HTMLElement;
    this.focus();

    if (this.holdToFill) {
      this.pressed = true;
      this.startHold('pointer', event.pointerId, track);
      return;
    }

    const thumb = this.shadowRoot?.querySelector<HTMLElement>('.thumb');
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
      const rect = track.getBoundingClientRect();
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
      if (
        this.announceChange &&
        this.isConnected &&
        this.effectiveDebounce === 0
      ) {
        this.live.announce(this.getFormattedValue(true));
      }
    }
  }

  private cancelDrag(): void {
    this.dragging = false;
    this.pressed = false;
    this.activePointerId = null;
    this.dragChanged = false;
    this.touchPending = null;
    this.precisionAnchorRaw = null;
    this.activeStepMode = 'normal';
    this.clearJumpAnimation();
  }

  // --- Mouse wheel adjustment (SLID-A02-F04) ---

  private isEventInsideBase(event: Event): boolean {
    const base = this.shadowRoot?.querySelector('.base');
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
      !this.shadowRoot?.activeElement &&
      !this.isEventInsideBase(event)
    ) {
      return;
    }

    const delta = normalizeWheelDelta(event, this.isVisuallyReversed);
    if (delta === 0) return;

    event.preventDefault();

    this.wheelDeltaAcc += delta;
    if (this.wheelResetTimer !== null) {
      globalThis.clearTimeout(this.wheelResetTimer);
    }
    this.wheelResetTimer = globalThis.setTimeout(() => {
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
      if (
        this.announceChange &&
        this.isConnected &&
        this.effectiveDebounce === 0
      ) {
        this.live.announce(this.getFormattedValue(true));
      }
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

    if (
      event.key === 'Shift' ||
      event.key === 'Alt' ||
      event.key === 'Control' ||
      event.key === 'Meta'
    ) {
      this.syncKeyboardStepMode(event);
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
      if (
        this.announceChange &&
        this.isConnected &&
        this.effectiveDebounce === 0
      ) {
        this.live.announce(this.getFormattedValue(true));
      }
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
    } else if (
      this.announceChange &&
      this.isConnected &&
      this.effectiveDebounce === 0
    ) {
      this.live.announce(this.getFormattedValue(true));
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
      } else if (
        this.announceChange &&
        this.isConnected &&
        this.effectiveDebounce === 0
      ) {
        this.live.announce(this.getFormattedValue(true));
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
      this.repeatDelayTimer = globalThis.setTimeout(() => {
        this.repeatDelayTimer = null;
        this.repeatIntervalTimer = globalThis.setInterval(() => {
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
      } else if (
        this.announceChange &&
        this.isConnected &&
        this.effectiveDebounce === 0
      ) {
        this.live.announce(this.getFormattedValue(true));
      }
    }
  }

  private clearRepeatTimers(): void {
    if (this.repeatDelayTimer !== null) {
      globalThis.clearTimeout(this.repeatDelayTimer);
      this.repeatDelayTimer = null;
    }
    if (this.repeatIntervalTimer !== null) {
      globalThis.clearInterval(this.repeatIntervalTimer);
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
      } else if (
        this.announceChange &&
        this.isConnected &&
        this.effectiveDebounce === 0
      ) {
        this.live.announce(this.getFormattedValue(true));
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
    this.holdStartedAt = Date.now();
    this.holdLastMilestone = 0;

    this.holdTimer = globalThis.setInterval(() => {
      if (!this.holding || this.disabled || this.readOnly) {
        this.cancelHold(false);
        return;
      }
      const { min, max } = this.bounds;
      const elapsed = Date.now() - this.holdStartedAt;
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
          this.live.announce(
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
        this.live.announce(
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
    const elapsed = Date.now() - this.holdStartedAt;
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
      this.live.announce(this.message('sliderHoldCanceled'));
    }
  }

  private clearHoldTimer(): void {
    if (this.holdTimer !== null) {
      globalThis.clearInterval(this.holdTimer);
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
      globalThis.clearTimeout(this.wheelResetTimer);
      this.wheelResetTimer = null;
    }
    this.wheelDeltaAcc = 0;
  }

  /** Dispatches `war-slider-retry` and re-invokes `submit()` if recovering from a submission error. */
  retry(): void {
    this.dispatchEvent(
      new CustomEvent<WarSliderRetryDetail>('war-slider-retry', {
        detail: { value: this.getValue(), rawValue: this.internalRaw },
        bubbles: true,
        composed: true,
      }),
    );
    if (this.submitStatus === 'error' && typeof this.onSubmit === 'function') {
      void this.submit();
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
      const thumb = this.shadowRoot?.querySelector<HTMLElement>('.thumb');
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
    if (!path.includes(this)) {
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
    this.activeStepMode = 'normal';
    this.flushPendingKeyRelease();
    this.finishKeyRepeat();
    if (this.holding && this.holdSource === 'keyboard') {
      this.cancelHold(true);
    }
    this.markTouched();
    this.dispatchEvent(
      new CustomEvent<WarSliderFocusDetail>('war-slider-blur', {
        detail: { value: this.getValue(), rawValue: this.internalRaw },
        bubbles: true,
        composed: true,
      }),
    );
  }

  private renderThumbInner(formatted: string) {
    let text = '';
    let iconPath = '';
    let isStroke = false;
    if (typeof this.thumbTemplate === 'function') {
      text = String(this.thumbTemplate(this.getValue(), formatted) ?? '');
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
    const stops = this.normalizedStops;
    const marks = this.normalizedMarks;
    const zones = this.normalizedZones;
    const markers = this.normalizedMarkers;
    const ticks = this.computedTicks;
    const currentZone = this.activeZone;
    const formatted = this.getFormattedValue(false);
    const spoken = this.getFormattedValue(true);
    const tooltipText = this.getTooltipText();

    const accessibleName =
      this.ariaLabel || this.label || this.message('sliderField');

    const activeReason = this.disabled
      ? this.disabledReason
      : this.readOnly
        ? this.readOnlyReason
        : '';

    const tooltipMode = this.effectiveTooltipMode;
    const showBubble =
      !this.disabled &&
      !this.print &&
      tooltipMode !== 'never' &&
      (tooltipMode === 'always' ||
        this.hovering ||
        this.pressed ||
        this.focused ||
        this.dragging ||
        this.holding);

    // Avoid clipping tooltip against track ends.
    const visualPct = reversed ? 100 - pct : pct;
    const bubbleEdge =
      visualPct <= 12 ? 'start' : visualPct >= 88 ? 'end' : null;

    const showHint =
      this.showStepHint || this.activeStepMode !== 'normal';
    const hintText =
      this.activeStepMode === 'fine'
        ? this.message('sliderFineStep', { step: this.effectiveFineStep })
        : this.activeStepMode === 'coarse'
          ? this.message('sliderCoarseStep', { step: this.effectiveCoarseStep })
          : `${this.effectiveStep}`;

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
    const fillStyle =
      orientation === 'vertical'
        ? reversed
          ? `top: ${fillStartPct}%; height: ${fillSpanPct}%;`
          : `bottom: ${fillStartPct}%; height: ${fillSpanPct}%;`
        : reversed
          ? `right: ${fillStartPct}%; width: ${fillSpanPct}%;`
          : `left: ${fillStartPct}%; width: ${fillSpanPct}%;`;

    const gradientAttr =
      this.effectiveGradient !== 'none' ? this.effectiveGradient : nothing;

    const thumbStyle =
      orientation === 'vertical'
        ? reversed
          ? `top: ${pct}%; transform: translate(-50%, -50%);`
          : `bottom: ${pct}%;`
        : reversed
          ? `left: ${100 - pct}%;`
          : `left: ${pct}%;`;

    const trackTouchStyle = `touch-action: ${this.effectiveTouchAction};`;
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
    const thumbLabelledBy =
      this.ariaLabelledby || (this.label ? this.labelId : nothing);

    // Histogram & preview data.
    const hist = normalizeHistogram(this.histogram);
    const hasHistogram = hist.heights.length > 0;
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
      typeof this.preview === 'string' && this.preview ? this.preview : '';
    const hasPreview = previewItems.length > 0 || Boolean(previewText);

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
    const startEndText = reversed ? resolvedMaxLabel : resolvedMinLabel;
    const endEndText = reversed ? resolvedMinLabel : resolvedMaxLabel;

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
            >${formatted}</output
          >`
        : nothing;

    // Collect aria-describedby targets.
    const isBusyState = this.isBusy;
    const isInvalidState = this.isCurrentlyInvalid;
    const shownErrors = isInvalidState ? this.activeErrorMessages : [];
    const activeWarnings =
      !this.warningConfirmed ? this.activeWarningMessages : [];
    const effectiveErrorText =
      this.loadingError ||
      (this.submitStatus === 'error' ? this.submitMessage : '');
    const describedByIds: string[] = [];
    if (activeReason) describedByIds.push(this.reasonId);
    if (isBusyState || effectiveErrorText) describedByIds.push(this.loadingId);
    if (shownErrors.length > 0) describedByIds.push(this.errorId);
    if (activeWarnings.length > 0) describedByIds.push(this.warningId);
    if (this.linkMessage) describedByIds.push(this.linkStatusId);
    if (readoutPos !== 'none') describedByIds.push(this.readoutId);
    if (resolvedPreviewSummary) describedByIds.push(this.previewSummaryId);
    if (showEndLabels) describedByIds.push(this.endLabelsId);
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
              return html`<span
                class="tick"
                part="tick"
                style=${`left: ${pos}%;`}
                ?data-minor=${!tick.major}
              >
                <span class="tick-line"></span>
                ${tick.major && tick.showLabel
                  ? html`<span class="tick-label" part="tick-label"
                      >${tick.label}</span
                    >`
                  : nothing}
              </span>`;
            })}
          </div>`
        : nothing;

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
              return html`<span
                class="zone-label"
                part="zone-label"
                style=${`left: ${pos}%;`}
                ?data-active=${active}
                >${z.label}</span
              >`;
            })}
          </div>`
        : nothing;

    const endLabelsNode =
      showEndLabels && orientation === 'horizontal'
        ? html`<div class="end-labels" part="end-labels" aria-hidden="true">
            <span class="min-label" part="min-label">${startEndText}</span>
            <span class="max-label" part="max-label">${endEndText}</span>
          </div>`
        : nothing;

    const trackNode = html`
      <div class="track-column">
        ${histogramNode}
        ${previewNode}
        ${this.tickPosition === 'above' ? ticksNode : nothing}
        <div
          class="track"
          part="track"
          style=${trackTouchStyle}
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
          <div
            class="rail"
            part="rail"
            ?data-checkerboard=${showCheckerboard}
          >
            ${trackMedia.kind !== 'none' && trackMedia.kind !== 'checkerboard'
              ? html`<div
                  class="rail-media"
                  data-kind=${trackMedia.kind}
                  style=${trackMedia.kind === 'url'
                    ? `background-image: url("${trackMedia.url}");`
                    : ''}
                  aria-hidden="true"
                ></div>`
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
                    const zStyle =
                      orientation === 'vertical'
                        ? reversed
                          ? `top: ${fromPct}%; height: ${spanPct}%;`
                          : `bottom: ${fromPct}%; height: ${spanPct}%;`
                        : reversed
                          ? `right: ${fromPct}%; width: ${spanPct}%;`
                          : `left: ${fromPct}%; width: ${spanPct}%;`;
                    return html`<span
                      class="zone"
                      part="zone"
                      data-tone=${z.tone}
                      style=${zStyle}
                      title=${z.label}
                    ></span>`;
                  })}
                </div>`
              : nothing}
            ${fillMode !== 'none'
              ? html`<div
                  class="fill"
                  part="fill"
                  data-gradient=${gradientAttr}
                  style=${fillStyle}
                ></div>`
              : nothing}
          </div>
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
                  const markStyle =
                    orientation === 'vertical'
                      ? reversed
                        ? `top: ${mPct}%; transform: translate(-50%, -50%);`
                        : `bottom: ${mPct}%;`
                      : reversed
                        ? `left: ${100 - mPct}%;`
                        : `left: ${mPct}%;`;
                  return html`<span
                    class="mark"
                    part="mark"
                    style=${markStyle}
                    title=${mark.label || String(mark.rawValue)}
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
                  const markerStyle =
                    orientation === 'vertical'
                      ? reversed
                        ? `top: ${mPct}%; transform: translate(-50%, -50%);`
                        : `bottom: ${mPct}%;`
                      : reversed
                        ? `left: ${100 - mPct}%;`
                        : `left: ${mPct}%;`;
                  return html`<span
                    class="marker"
                    part="marker"
                    data-kind=${marker.kind}
                    style=${markerStyle}
                    title=${marker.label || String(marker.rawValue)}
                  >
                    <span class="marker-pin"></span>
                    ${marker.label
                      ? html`<span class="marker-label" part="marker-label"
                          >${marker.label}</span
                        >`
                      : nothing}
                  </span>`;
                })}
              </div>`
            : nothing}
          <div
            class="thumb"
            part="thumb"
            role="slider"
            data-shape=${thumbShape}
            ?data-has-content=${thumbHasContent}
            style=${thumbStyle}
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
            @focus=${() => this.onThumbFocus()}
            @blur=${() => this.onThumbBlur()}
            @keydown=${(e: KeyboardEvent) => this.onThumbKeyDown(e)}
            @keyup=${(e: KeyboardEvent) => this.onThumbKeyUp(e)}
          >
            ${thumbInner.node}
            ${showBubble
              ? html`<span
                  class="bubble"
                  part="bubble"
                  data-edge=${bubbleEdge || nothing}
                  aria-hidden="true"
                  >${tooltipText}</span
                >`
              : nothing}
          </div>
        </div>
        ${this.tickPosition !== 'above' ? ticksNode : nothing}
        ${zoneLabelsNode}
        ${endLabelsNode}
      </div>
    `;

    // Arc / circular slider node (SLID-A04-F09).
    let arcNode: unknown = nothing;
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
      const arcSizePx =
        Number.isFinite(this.arcSize) && this.arcSize > 0 ? this.arcSize : 160;
      const strokeW = size === 'sm' ? 5 : size === 'lg' ? 10 : 7;

      arcNode = html`
        <div
          class="arc-wrap"
          part="arc"
          style=${`--_arc-size: ${arcSizePx}px; ${trackTouchStyle}`}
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
            role="slider"
            data-shape=${thumbShape}
            ?data-has-content=${thumbHasContent}
            style=${`left: ${thumbPt.x}%; top: ${thumbPt.y}%;`}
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
      this.label || this.showValue || showHint || showTimeZone
        ? html`<div class="header" part="header">
            ${this.label
              ? html`<span class="label" part="label" id=${this.labelId}
                  >${this.label}</span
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
                ? html`<span class="value" part="value">${formatted}</span>`
                : nothing}
            </span>
          </div>`
        : nothing;

    const needsControlRow =
      !isArc &&
      (this.buttons ||
        Boolean(this.startIcon) ||
        Boolean(this.endIcon) ||
        readoutPos === 'start' ||
        readoutPos === 'end');

    const primaryControl = isArc
      ? arcNode
      : needsControlRow
        ? html`<div class="control-row" part="control-row">
            ${readoutPos === 'start' ? readoutNode : nothing}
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
                  tabindex="-1"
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
                  tabindex="-1"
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
        dir=${direction}
        data-dir=${direction}
        data-orientation=${orientation}
        data-scale=${scale}
        data-size=${size}
        data-density=${density}
        data-variant=${variant}
        data-label-position=${labelPos}
        data-shape=${shape}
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
        aria-busy=${isBusyState ? 'true' : nothing}
      >
        ${labelPos !== 'bottom' ? headerNode : nothing}

        ${readoutPos === 'top' ? readoutNode : nothing}

        ${primaryControl}

        ${readoutPos === 'bottom' ? readoutNode : nothing}

        ${stops.length > 0 && orientation === 'horizontal' && !isArc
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
                return html`<span
                  class="stop"
                  part="stop"
                  style=${`left: ${pos}%;`}
                  title=${stop.label}
                  ?data-active=${active}
                  >${stop.label}</span
                >`;
              })}
            </div>`
          : nothing}

        ${labelPos === 'bottom' ? headerNode : nothing}

        ${this.presets && this.presets.length > 0
          ? html`<div
              class="presets"
              part="presets"
              role="group"
              aria-label=${this.message('sliderPresets')}
            >
              ${this.presets.map((preset, index) => {
                const parsed = this.parseExternalInput(preset.value);
                const active =
                  parsed !== null && Math.abs(parsed.raw - this.internalRaw) < 1e-6;
                return html`<button
                  type="button"
                  class="preset-btn"
                  part="preset"
                  title=${preset.description || nothing}
                  aria-pressed=${active ? 'true' : 'false'}
                  ?data-active=${active}
                  ?disabled=${this.isInteractionLocked || Boolean(preset.disabled)}
                  @click=${() => this.applyPreset(index)}
                >
                  ${preset.label}
                </button>`;
              })}
            </div>`
          : nothing}

        ${shownErrors.length > 0
          ? html`<div
              class="validation-error"
              part="validation-error"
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
              <span part="loading-status"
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
                id=${this.loadingId}
                role="alert"
              >
                <span>${effectiveErrorText}</span>
                <button
                  type="button"
                  class="retry-btn"
                  part="retry-button"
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

        ${this.linkMessage
          ? html`<p
              class="link-note"
              part="link-status"
              id=${this.linkStatusId}
              role="status"
              aria-live="polite"
            >
              ${this.linkMessage}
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
          ${this.popoverOpen
            ? html`<div
                class="popover-panel"
                part="popover-panel"
                id=${this.popoverId}
                role="dialog"
                aria-modal="false"
                aria-label=${accessibleName}
                data-placement=${placement}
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
              </div>`
            : nothing}
        </div>
      `;
    }

    return sliderBody;
  }
}

/** Element type of `<war-slider>`. */
export type WarSliderElement = WarSlider;

defineWarElement('slider', WarSlider);

/** Registers `<war-slider>` under a custom tag name (idempotent). */
export function registerWarSlider(tagName = 'war-slider'): string {
  const registry = globalThis.customElements;
  if (!registry || registry.get(tagName)) return tagName;
  registry.define(tagName, class extends WarSlider {});
  return tagName;
}
