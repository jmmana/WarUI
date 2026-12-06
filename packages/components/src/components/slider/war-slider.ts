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
  defaultTrueConverter,
  formatSliderValue,
  matchesWheelModifier,
  normalizeMarks,
  normalizeStops,
  normalizeWheelDelta,
  parseLocaleNumber,
  parseTypedValue,
  resolveBounds,
  resolveCoarseStep,
  resolveFineStep,
  resolveKeyAction,
  resolvePrecision,
  resolveStep,
  snapAndClamp,
  valueToPercent,
  type NormalizedSliderMark,
  type NormalizedSliderStop,
} from './slider-model.js';

export type WarSliderChangeSource = 'user' | 'programmatic' | 'reset' | 'sync';

export type WarSliderInteractionCause =
  | 'pointer'
  | 'track'
  | 'keyboard'
  | 'wheel'
  | 'button'
  | 'hold'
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

const catalog = new Messages();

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
 * @csspart base - Outer wrapper of the slider.
 * @csspart header - Optional label and value readout row.
 * @csspart label - Visible label text.
 * @csspart value - Visible formatted value readout.
 * @csspart control-row - Wrapper containing optional stepper buttons and track.
 * @csspart decrement-button - Optional minus stepper button.
 * @csspart increment-button - Optional plus stepper button.
 * @csspart track - Interactive rail container.
 * @csspart rail - Background track bar.
 * @csspart fill - Active range fill bar.
 * @csspart marks - Container for mark ticks along the rail.
 * @csspart mark - Individual mark tick marker.
 * @csspart thumb - Focusable `role="slider"` handle.
 * @csspart bubble - Floating value bubble shown during interaction.
 * @csspart step-hint - Active fine/coarse step indicator badge.
 * @csspart stops - Container for named stop ticks and labels.
 * @csspart stop - Individual named stop marker.
 * @csspart reason - Helper note explaining disabled or read-only state.
 * @cssprop --war-slider-track-size - Thickness of the track bar.
 * @cssprop --war-slider-thumb-size - Diameter of the slider thumb.
 * @cssprop --war-slider-track-color - Background color of the rail.
 * @cssprop --war-slider-fill-color - Color of the active fill bar.
 * @cssprop --war-slider-thumb-color - Fill color of the thumb.
 * @cssprop --war-slider-thumb-border - Border color of the thumb.
 * @cssprop --war-slider-focus-ring - Focus ring color on `:focus-visible`.
 * @cssprop --war-slider-hover-ring - Hover/press halo color around the thumb.
 * @cssprop --war-slider-bubble-bg - Background color of the floating value bubble.
 * @cssprop --war-slider-bubble-text - Text color of the floating value bubble.
 * @cssprop --war-slider-bubble-border - Border color of the floating value bubble.
 * @cssprop --war-slider-mark-color - Tick mark color along the track.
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
    dragging: { state: true },
    hovering: { state: true },
    pressed: { state: true },
    focused: { state: true },
    jumping: { state: true },
    holding: { state: true },
    activeStepMode: { state: true },
    stamp: { state: true },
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
        border-radius: var(--war-radius-full, 9999px);
        background: var(--_track-bg);
        overflow: hidden;
      }
      .base[data-orientation='vertical'] .rail {
        inline-size: var(--_track-size);
        block-size: 100%;
      }
      .fill {
        position: absolute;
        inset-block: 0;
        background: var(--_fill-bg);
        border-radius: inherit;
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
        inline-size: var(--_thumb-size);
        block-size: var(--_thumb-size);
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
      }
      .base[data-orientation='vertical'] .bubble {
        bottom: auto;
        top: 50%;
        left: calc(100% + 8px);
        transform: translateY(-50%);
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
      @media (prefers-reduced-motion: reduce) {
        .thumb,
        .fill,
        .step-btn {
          transition: none !important;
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
  declare private dragging: boolean;
  declare private hovering: boolean;
  declare private pressed: boolean;
  declare private focused: boolean;
  declare private jumping: boolean;
  declare private holding: boolean;
  declare private activeStepMode: 'normal' | 'fine' | 'coarse';
  declare private stamp: number;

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
  private readonly reasonId = `war-slider-reason-${Math.random().toString(36).slice(2, 9)}`;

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
    this.dragging = false;
    this.hovering = false;
    this.pressed = false;
    this.focused = false;
    this.jumping = false;
    this.holding = false;
    this.activeStepMode = 'normal';
    this.stamp = 0;
  }

  /** True after the value has changed away from its initial/default state. */
  get dirty(): boolean {
    return this.isDirty;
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

  private get effectiveType(): 'number' | 'date' | 'time' | 'duration' {
    return this.type === 'date' ||
      this.type === 'time' ||
      this.type === 'duration'
      ? this.type
      : 'number';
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

  /** Locale-formatted display string for the current value. */
  getFormattedValue(spoken = false): string {
    const { min, max } = this.bounds;
    const base =
      this.relativeBase !== null && Number.isFinite(this.relativeBase)
        ? this.relativeBase
        : this.defaultValue !== null
          ? this.resolveDefaultRaw()
          : 0;
    const formatted = formatSliderValue({
      rawValue: this.internalRaw,
      min,
      max,
      type: this.effectiveType,
      displayAs: this.effectiveDisplayAs,
      relativeBase: base,
      precision: this.effectivePrecision,
      locale: this.resolvedLocale,
      timeZone: this.timeZone,
      format: this.format,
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
    if (spoken) {
      const matchingMark = this.normalizedMarks.find(
        (m) => m.label && Math.abs(m.rawValue - this.internalRaw) < 1e-6,
      );
      if (matchingMark) {
        return `${formatted}, ${matchingMark.label}`;
      }
    }
    return formatted;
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

  /** Restores the slider to its default value, clearing dirty state and emitting one change event. */
  reset(): boolean {
    const defaultRaw = this.resolveDefaultRaw();
    const prevExternal = this.getValue();
    const changed = defaultRaw !== this.internalRaw;
    this.isDirty = false;
    this.hasExplicitValue = false;

    if (!this.controlled) {
      this.internalRaw = defaultRaw;
      this.value = this.toExternalValue(defaultRaw);
      this.syncFormValue();
      this.syncToLinked();
      this.requestUpdate();
    }

    if (changed) {
      const nextExternal = this.toExternalValue(defaultRaw);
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
    }
    return changed;
  }

  override focus(options?: FocusOptions): void {
    if (this.disabled) return;
    const thumb = this.shadowRoot?.querySelector<HTMLElement>('.thumb');
    if (thumb) {
      thumb.focus(options);
    } else {
      super.focus(options);
    }
  }

  formResetCallback(): void {
    this.reset();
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
    this.attachLinkedElement();
  }

  override disconnectedCallback(): void {
    try {
      this.removeEventListener('wheel', this.onHostWheel);
      this.cancelAllInteractions();
      this.detachLinkedElement();
      super.disconnectedCallback();
    } finally {
      this.unwatchLocale?.();
      this.unwatchLocale = undefined;
      this.unwatchConfig?.();
      this.unwatchConfig = undefined;
      this.loadedLocale = undefined;
    }
  }

  protected override willUpdate(changed: PropertyValues): void {
    if (changed.has('disabled') || changed.has('readOnly')) {
      if (this.disabled || this.readOnly) {
        this.cancelAllInteractions();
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
      changed.has('stops') ||
      changed.has('defaultValue')
    ) {
      this.reconcileModel(false);
    }

    if (changed.has('syncWith')) {
      this.attachLinkedElement();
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

    if (snapped.value === prevRaw) return false;

    const nextExternal = this.toExternalValue(snapped.value);
    const detail: WarSliderEventDetail = {
      value: nextExternal,
      rawValue: snapped.value,
      previousValue: prevExternal,
      programmatic: options.programmatic,
      source: options.source,
      cause: options.cause,
    };

    if (this.controlled) {
      if (options.emitInput) {
        this.dispatchSliderEvent('war-slider-input', detail);
      }
      if (options.emitChange) {
        this.dispatchSliderEvent('war-slider-change', detail);
      }
      return true;
    }

    if (options.emitInput) {
      const allowed = this.dispatchSliderEvent('war-slider-input', detail);
      if (!allowed) return false;
    }

    this.internalRaw = snapped.value;
    this.hasExplicitValue = true;
    this.isDirty = true;
    this.value = nextExternal;
    this.syncFormValue();
    this.syncHostAttrs();
    this.syncToLinked();
    this.requestUpdate();

    if (options.feedback && !options.programmatic) {
      this.maybeTriggerFeedback(snapped.value, min, max);
    }

    if (options.emitChange) {
      const committed = this.dispatchSliderEvent('war-slider-change', detail);
      if (!committed) {
        this.internalRaw = prevRaw;
        this.hasExplicitValue = prevHasExplicit;
        this.isDirty = prevDirty;
        this.value = prevExternal;
        this.syncFormValue();
        this.syncHostAttrs();
        this.syncToLinked();
        this.requestUpdate();
        return false;
      }
      if (this.announceChange && this.isConnected) {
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

  private syncFormValue(): void {
    if (!this.internals) return;
    if (this.disabled) {
      this.internals.setFormValue(null);
      return;
    }
    this.internals.setFormValue(String(this.getValue()));
  }

  private syncHostAttrs(): void {
    const set = (name: string, val: string) => {
      if (this.getAttribute(name) !== val) this.setAttribute(name, val);
    };
    set('data-war-value', String(this.getValue()));
    set('data-war-disabled', String(this.disabled));
    set('data-war-readonly', String(this.readOnly));
    if (WarUITestMode.instantTransitions) set('data-war-test-mode', '');
    else this.removeAttribute('data-war-test-mode');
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
    if (!this.magnet) return raw;
    const { min, max } = this.bounds;
    const targets: NormalizedSliderMark[] = [...this.normalizedMarks];
    if (targets.length === 0 && this.defaultValue !== null) {
      targets.push({ rawValue: this.resolveDefaultRaw(), label: '' });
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
    const { min, max } = this.bounds;
    return min + clampedRatio * (max - min);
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
    if (this.disabled || this.readOnly) return;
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
    if (this.disabled || this.readOnly) return;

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
      const committed = this.dispatchSliderEvent('war-slider-change', {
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
      if (this.announceChange && this.isConnected) {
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
    if (!this.wheel || this.disabled || this.readOnly || this.holdToFill) {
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
      const committed = this.dispatchSliderEvent('war-slider-change', {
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
      if (this.announceChange && this.isConnected) {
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
    if (this.disabled || this.readOnly) return;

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
    switch (action) {
      case 'increment':
      case 'pageUp':
        nextRaw = this.internalRaw + stepSize;
        break;
      case 'decrement':
      case 'pageDown':
        nextRaw = this.internalRaw - stepSize;
        break;
      case 'min':
        nextRaw = min;
        break;
      case 'max':
        nextRaw = max;
        break;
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
      const committed = this.dispatchSliderEvent('war-slider-change', {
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
      if (this.announceChange && this.isConnected) {
        this.live.announce(this.getFormattedValue(true));
      }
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
      const committed = this.dispatchSliderEvent('war-slider-change', {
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
      } else if (this.announceChange && this.isConnected) {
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
    if (this.disabled || this.readOnly) return;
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
          if (this.disabled || this.readOnly || this.buttonActiveDir !== dir) {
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
    if (this.disabled || this.readOnly) return;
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
      const committed = this.dispatchSliderEvent('war-slider-change', {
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
      } else if (this.announceChange && this.isConnected) {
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
      const committed = this.dispatchSliderEvent('war-slider-change', {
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
      } else if (this.announceChange && this.isConnected) {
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

    const committed = this.dispatchSliderEvent('war-slider-change', {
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

  override render() {
    const { min, max } = this.bounds;
    const pct = valueToPercent(this.internalRaw, min, max);
    const direction = this.resolvedDirection;
    const orientation = this.effectiveOrientation;
    const reversed = this.isVisuallyReversed;
    const stops = this.normalizedStops;
    const marks = this.normalizedMarks;
    const formatted = this.getFormattedValue(false);
    const spoken = this.getFormattedValue(true);

    const accessibleName =
      this.ariaLabel || this.label || this.message('sliderField');

    const activeReason = this.disabled
      ? this.disabledReason
      : this.readOnly
        ? this.readOnlyReason
        : '';

    const showBubble =
      !this.disabled &&
      this.valueBubble !== 'never' &&
      (this.valueBubble === 'always' ||
        this.hovering ||
        this.pressed ||
        this.focused ||
        this.dragging ||
        this.holding);

    const showHint =
      this.showStepHint || this.activeStepMode !== 'normal';
    const hintText =
      this.activeStepMode === 'fine'
        ? this.message('sliderFineStep', { step: this.effectiveFineStep })
        : this.activeStepMode === 'coarse'
          ? this.message('sliderCoarseStep', { step: this.effectiveCoarseStep })
          : `${this.effectiveStep}`;

    const fillStyle =
      orientation === 'vertical'
        ? reversed
          ? `top: 0; height: ${pct}%;`
          : `bottom: 0; height: ${pct}%;`
        : reversed
          ? `right: 0; width: ${pct}%;`
          : `left: 0; width: ${pct}%;`;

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

    const decDisabled = this.disabled || this.readOnly || atMin;
    const incDisabled = this.disabled || this.readOnly || atMax;

    const trackNode = html`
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
        <div class="rail" part="rail">
          <div class="fill" part="fill" style=${fillStyle}></div>
        </div>
        ${marks.length > 0
          ? html`<div class="marks" part="marks" aria-hidden="true">
              ${marks.map((mark) => {
                const mPct = valueToPercent(mark.rawValue, min, max);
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
        <div
          class="thumb"
          part="thumb"
          role="slider"
          style=${thumbStyle}
          tabindex=${this.disabled ? -1 : 0}
          aria-label=${this.ariaLabelledby ? nothing : accessibleName}
          aria-labelledby=${this.ariaLabelledby || nothing}
          aria-describedby=${activeReason ? this.reasonId : nothing}
          aria-valuemin=${min}
          aria-valuemax=${max}
          aria-valuenow=${this.internalRaw}
          aria-valuetext=${spoken}
          aria-orientation=${orientation}
          aria-disabled=${this.disabled ? 'true' : nothing}
          aria-readonly=${this.readOnly ? 'true' : nothing}
          @focus=${() => {
            this.focused = true;
          }}
          @blur=${() => {
            this.focused = false;
            this.activeStepMode = 'normal';
            this.finishKeyRepeat();
            if (this.holding && this.holdSource === 'keyboard') {
              this.cancelHold(true);
            }
          }}
          @keydown=${(e: KeyboardEvent) => this.onThumbKeyDown(e)}
          @keyup=${(e: KeyboardEvent) => this.onThumbKeyUp(e)}
        >
          ${showBubble
            ? html`<span class="bubble" part="bubble" aria-hidden="true"
                >${formatted}</span
              >`
            : nothing}
        </div>
      </div>
    `;

    return html`
      <div
        class="base"
        part="base"
        dir=${direction}
        data-dir=${direction}
        data-orientation=${orientation}
        ?data-reverse=${this.reverse}
        ?data-disabled=${this.disabled}
        ?data-readonly=${this.readOnly}
        ?data-dragging=${this.dragging}
        ?data-hover=${this.hovering}
        ?data-pressed=${this.pressed}
        ?data-focused=${this.focused}
        ?data-jumping=${this.jumping}
        ?data-holding=${this.holding}
        data-step-mode=${this.activeStepMode}
      >
        ${this.label || this.showValue || showHint
          ? html`<div class="header" part="header">
              ${this.label
                ? html`<span class="label" part="label">${this.label}</span>`
                : html`<span></span>`}
              <span class="header-meta">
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
          : nothing}

        ${this.buttons
          ? html`<div class="control-row" part="control-row">
              <button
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
              </button>
              ${trackNode}
              <button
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
              </button>
            </div>`
          : trackNode}

        ${stops.length > 0 && orientation === 'horizontal'
          ? html`<div class="stops" part="stops" aria-hidden="true">
              ${stops.map((stop) => {
                const stopPct = valueToPercent(stop.index, min, max);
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

        ${activeReason
          ? html`<p class="reason" part="reason" id=${this.reasonId}>
              ${activeReason}
            </p>`
          : nothing}
      </div>
    `;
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
