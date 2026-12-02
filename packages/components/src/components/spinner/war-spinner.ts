import {
  css,
  html,
  nothing,
  type CSSResultGroup,
  type PropertyValues,
} from 'lit';
import { styleMap } from 'lit/directives/style-map.js';
import { defineWarElement } from '../../base/registration.js';
import { reducedMotion } from '../../base/styles.js';
import { WarElement } from '../../base/war-element.js';
import { WAR_SIZES, clamp, enumOr } from '../../base/variants.js';
import { barsStyles, renderBars } from './bars.js';
import { dotsStyles, renderDots } from './dots.js';
import { imageStyles, renderImage } from './image.js';
import { orbitStyles, renderOrbit } from './orbit.js';
import { pulseStyles, renderPulse } from './pulse.js';
import { renderRing, ringStyles } from './ring.js';
import {
  DEFAULT_ORBIT_SPEEDS,
  boundedInt,
  formatValue,
  fractionOf,
  ms,
  parseLength,
  parseNumberList,
  type SpinnerContext,
} from './spinner-shared.js';
import { renderText, resolveFrames, textStyles } from './text.js';
import {
  DEFAULT_ESCALATION_STEPS,
  clearPersisted,
  defaultEtaEstimator,
  formatEta,
  normalizeStages,
  normalizeSteps,
  pushSample,
  readPersisted,
  stageText,
  summarizeTasks,
  taskSummaryText,
  writePersisted,
  type WarSpinnerEscalationStep,
  type WarSpinnerEtaEstimator,
  type WarSpinnerProgressSample,
  type WarSpinnerStage,
  type WarSpinnerTask,
  type WarSpinnerTaskSummary,
} from './spinner-control.js';
import { warSpinnerService } from './spinner-service.js';

const TYPES = ['ring', 'dots', 'bars', 'pulse', 'orbit', 'text'] as const;
const DOT_MOTIONS = ['bounce', 'pulse', 'orbit'] as const;
const BAR_LAYOUTS = ['linear', 'radial'] as const;
const ARTWORK_MOTIONS = ['rotate', 'pulse', 'bounce', 'none'] as const;
const IMAGE_MOTIONS = ['fade', 'scale', 'turn', 'none'] as const;
const LABEL_POSITIONS = ['center', 'outside'] as const;
const LABEL_SIDES = ['top', 'bottom', 'start', 'end'] as const;
const VARIANTS = [
  'primary',
  'neutral',
  'success',
  'warning',
  'danger',
  'inverse',
] as const;
const STROKE_CAPS = ['round', 'square', 'flat'] as const;
const EASINGS = [
  'linear',
  'ease',
  'ease-in',
  'ease-out',
  'ease-in-out',
  'steps',
] as const;
const VERTICAL_ALIGNS = [
  'baseline',
  'middle',
  'text-top',
  'text-bottom',
  'top',
  'bottom',
] as const;
const ALIGNS = ['center', 'start', 'end', 'top', 'bottom'] as const;
const OUTCOMES = ['success', 'error'] as const;
const DEFAULT_OUTCOME_MS = 1500;
const DEFAULT_SLOW_AFTER_MS = 5000;
const DEFAULT_TRANSITION_MS = 300;
const DEFAULT_DURATION_MS = 1000;
const STEP_COUNT = 12;
const attributeUnlessFalse = {
  fromAttribute: (value: string | null) => value !== 'false',
  toAttribute: (value: unknown) => (value ? '' : 'false'),
};

export type WarSpinnerType = (typeof TYPES)[number];
export type WarSpinnerDotMotion = (typeof DOT_MOTIONS)[number];
export type WarSpinnerBarLayout = (typeof BAR_LAYOUTS)[number];
export type WarSpinnerArtworkMotion = (typeof ARTWORK_MOTIONS)[number];
export type WarSpinnerImageMotion = (typeof IMAGE_MOTIONS)[number];
export type WarSpinnerLabelPosition =
  | (typeof LABEL_POSITIONS)[number]
  | (typeof LABEL_SIDES)[number];
export type WarSpinnerVariant = (typeof VARIANTS)[number];
export type WarSpinnerStrokeCap = (typeof STROKE_CAPS)[number];
export type WarSpinnerEasing = (typeof EASINGS)[number];
export type WarSpinnerVerticalAlign = (typeof VERTICAL_ALIGNS)[number];
export type WarSpinnerAlign = (typeof ALIGNS)[number];
export type WarSpinnerOutcome = (typeof OUTCOMES)[number];

/** Result of the last promise given to `trackPromise()`. */
export type WarSpinnerSettled<T = unknown> =
  | { status: 'fulfilled'; value: T }
  | { status: 'rejected'; reason: unknown };

/** Detail of `war-show`, `war-hide` and `war-timeout`. */
export interface WarSpinnerLifecycleDetail {
  /** Why it changed: `mount`, `property`, `api`, `service`, `track`, `outcome`, `dismiss`, `settled`, `tasks`, `timeout` or a custom reason. */
  reason: string;
  /** Milliseconds the spinner has been visible (0 when it shows). */
  elapsed: number;
}

export interface WarSpinnerEscalateDetail {
  step: WarSpinnerEscalationStep;
  index: number;
  elapsed: number;
  message: string | undefined;
}

export interface WarSpinnerStageChangeDetail {
  stage: string;
  index: number;
  previous: string | undefined;
  total: number;
  /** Names of stages passed over when moving forward by more than one. */
  skipped: string[];
}

export interface WarSpinnerRetryDetail {
  attempt: number;
  maxRetries: number;
}

/**
 * Busy indicator and progress ring with several swappable animation types.
 * @tag war-spinner
 * @attr {WarSpinnerType} type - `ring | dots | bars | pulse | orbit | text`; invalid values fall back to `ring`.
 * @attr {string} size - `xs | sm | md | lg | xl` presets (diameter, stroke and label scale together), or any CSS length such as `24`, `1.5em` or `50%`; anything else falls back to `md`. Percentages follow the parent width and keep the shape square.
 * @attr {WarSpinnerVariant} variant - `primary | neutral | success | warning | danger | inverse`; colour and track follow the theme, unknown values fall back to `primary`. Never carries meaning on its own.
 * @attr {number} stroke-width - Ring stroke as a percentage of the size, 0 to 50 (default 8); thick strokes shrink the ring so they stay inside the box.
 * @attr {string} stroke-cap - `round | square | flat` ends of the ring arc (default `round`).
 * @attr {boolean} track - Draws the faint ring track (default true); `track="false"` hides it.
 * @attr {string} track-color - Any CSS colour for the track; follows the variant by default.
 * @attr {number} track-opacity - Track opacity, 0 to 1 (default 1).
 * @attr {number} duration - Milliseconds of one cycle, 16 to 600000 (default 1000); invalid or non-positive values use the default.
 * @attr {WarSpinnerEasing} easing - `linear | ease | ease-in | ease-out | ease-in-out | steps` for the turning ring and artwork.
 * @attr {number} speed - Pace multiplier, 0.1 to 10 (default 1); `2` turns twice as fast (the duration is divided). Reduced motion overrides it.
 * @attr {string} label - Text alternative announced to assistive technology (default `Loading`). Shown as visible text when `label-position` is a side.
 * @attr {string} label-gap - Space between the drawing and the visible label, a CSS length or a number of pixels.
 * @attr {boolean} inline - Sits in a line of text: 1em tall (unless a size preset is set), aligned to the baseline and never taller than the line.
 * @attr {WarSpinnerVerticalAlign} vertical-align - `baseline | middle | text-top | text-bottom | top | bottom` for `inline` (default `baseline`).
 * @attr {WarSpinnerAlign} align - `center | start | end | top | bottom` places the spinner inside its parent without wrapper markup; implies `fill`.
 * @attr {boolean} fill - Fills the parent's free space (flex, grid or block) and centres the spinner unless `align` says otherwise.
 * @attr {boolean} spinning - Runs the animation (default true); `spinning="false"` pauses it in place.
 * @attr {number} arc-length - Ring arc in degrees, 0 to 360 (default 90).
 * @attr {boolean} breathe - The ring arc grows and shrinks while it turns.
 * @attr {number} dot-count - Dots, 3 to 12 (default 3).
 * @attr {WarSpinnerDotMotion} dot-motion - `bounce | pulse | orbit`.
 * @attr {number} bar-count - Bars, 1 to 12 (default 5).
 * @attr {number} bar-width - Bar thickness as a percentage of the size, 2 to 30 (default 12).
 * @attr {number} phase-delay - Milliseconds of phase between neighbouring bars, 0 to 1000 (default 120).
 * @attr {WarSpinnerBarLayout} bar-layout - `linear | radial`.
 * @attr {number} ripple-count - Ripples, 1 to 5 (default 2).
 * @attr {number} interval - Milliseconds between ripples, 100 to 10000 (default 800).
 * @attr {number} orbits - Orbits, 1 to 3 (default 2).
 * @attr {string} orbit-speeds - Comma separated signed turns per second, one per orbit; negative reverses, 0 stops.
 * @attr {boolean} determinate - Draws a progress ring from `value`, `min` and `max` and exposes `role="progressbar"`.
 * @attr {number} value - Current progress; clamped to the range, invalid values count as `min`.
 * @attr {number} min - Range start (default 0).
 * @attr {number} max - Range end (default 100).
 * @attr {number} transition-duration - Milliseconds of the settle and fill transitions, 0 to 10000 (default 300).
 * @attr {boolean} show-value - Prints the progress label.
 * @attr {string} value-format - `percent` (default), `value` or a template using `{value}`, `{percent}`, `{min}`, `{max}`.
 * @attr {WarSpinnerLabelPosition} label-position - `center | outside` place the progress value; `top | bottom | start | end` show the `label` text on that side of the spinner.
 * @attr {number} segments - Splits the ring into 1 to 24 segments (0 disables).
 * @attr {number} active-segments - Lit segments, clamped to the segment count.
 * @attr {number} segment-gap - Gap between segments in degrees, 0 to 30 (default 8).
 * @attr {WarSpinnerArtworkMotion} artwork-motion - `rotate | pulse | bounce | none` for slotted artwork.
 * @attr {string} src - Image or logo shown instead of the drawn type; a failed load falls back to the ring.
 * @attr {WarSpinnerImageMotion} image-motion - `fade | scale | turn | none`.
 * @attr {boolean} reveal-progress - Reveals the image from the bottom in proportion to `value`.
 * @attr {number} frame-interval - Milliseconds per text frame, 16 to 5000 (default 80).
 * @attr {string} frames - Text frames: a set name (`braille | line | arc | bounce`) or a `|` separated list. Also accepts an array property.
 * @attr {boolean} active - Visible and busy (default true); `active="false"` hides the spinner and clears the busy state. `show()` and `hide()` mirror it.
 * @attr {string} name - Registers the spinner with `warSpinnerService` under this name.
 * @attr {number} timeout - Milliseconds of visibility after which `war-timeout` fires once (0 disables).
 * @attr {boolean} paused - Freezes the motion in place while the spinner stays visible; the label says it is paused.
 * @attr {string} paused-text - Text added to the label while paused (default `paused`).
 * @attr {string} outcome - `success | error` shows a check or a cross; `showOutcome()` also hides the spinner after `outcome-duration`.
 * @attr {number} outcome-duration - Milliseconds the outcome stays (default 1500, 0 keeps it until dismissed).
 * @attr {boolean} track-outcome - `trackPromise()` ends with a success or error outcome instead of hiding.
 * @attr {string} success-message - Text of the success outcome (default `Done`).
 * @attr {string} error-message - Text of the error outcome (default `Failed`).
 * @attr {boolean} escalation - Changes the message after the `escalationSteps` thresholds (default steps at 10 s and 30 s).
 * @attr {boolean} retryable - Offers a retry button after an error outcome.
 * @attr {number} max-retries - Maximum retries; no limit when absent.
 * @attr {string} retry-label - Text of the retry button (default `Retry`).
 * @attr {string} current-stage - Name of the current stage in `stages`.
 * @attr {string} eta-format - Shows the estimated time left with this template (`{time}`, `{seconds}`), for example `about {time} left`.
 * @attr {number} slow-after - Milliseconds after which a running task counts as slow (default 5000).
 * @attr {boolean} persist - Stores the active state under `persist-key` so another spinner with the same key continues it.
 * @attr {string} persist-key - Key of the stored state.
 * @fires war-show - The spinner became visible; detail `{ reason, elapsed }`.
 * @fires war-hide - The spinner was hidden; detail `{ reason, elapsed }` with the time it was visible.
 * @fires war-timeout - Visible longer than `timeout`; detail `{ reason, elapsed }`.
 * @fires war-modechange - `determinate` changed; detail `{ determinate }`.
 * @fires war-settle - A tracked promise settled; detail `{ result, pending }`.
 * @fires war-escalate - An escalation step was reached; detail `{ step, index, elapsed, message }`.
 * @fires war-stagechange - `currentStage` moved to a known stage; detail `{ stage, index, previous, total, skipped }`.
 * @fires war-retry - Retry was requested (cancelable); detail `{ attempt, maxRetries }`.
 * @fires war-taskchange - A task was added, finished or became slow; detail is the task summary.
 * @fires war-restore - State was restored from `persist-key`; detail `{ active, elapsed }`.
 * @slot artwork - Custom element or SVG used as the moving part.
 * @csspart base - Wrapper around the drawing and the label.
 * @csspart value - Progress label.
 * @csspart label - Status text; visually hidden unless `label-position` is a side.
 * @csspart track - Ring track circle.
 * @cssprop --war-spinner-size - Width and height of the drawing (any length, including `1em`).
 * @cssprop --war-spinner-color - Colour of the moving part.
 * @cssprop --war-spinner-track - Colour of the ring track.
 * @cssprop --war-spinner-duration - Duration of one cycle (default 1s).
 * @cssprop --war-spinner-gap - Space between the drawing and the label.
 * @cssprop --war-spinner-label-size - Font size of the visible label.
 */
export class WarSpinner extends WarElement {
  static override properties = {
    type: { reflect: true },
    size: { reflect: true },
    variant: { reflect: true },
    strokeWidth: { type: Number, attribute: 'stroke-width' },
    strokeCap: { attribute: 'stroke-cap' },
    track: { converter: attributeUnlessFalse },
    trackColor: { attribute: 'track-color' },
    trackOpacity: { type: Number, attribute: 'track-opacity' },
    duration: { type: Number },
    easing: {},
    speed: { type: Number },
    labelGap: { attribute: 'label-gap' },
    inline: { type: Boolean, reflect: true },
    verticalAlign: { attribute: 'vertical-align' },
    align: { reflect: true },
    fill: { type: Boolean, reflect: true },
    label: {},
    spinning: {
      reflect: true,
      converter: attributeUnlessFalse,
    },
    arcLength: { type: Number, attribute: 'arc-length' },
    breathe: { type: Boolean, reflect: true },
    dotCount: { type: Number, attribute: 'dot-count' },
    dotMotion: { attribute: 'dot-motion' },
    barCount: { type: Number, attribute: 'bar-count' },
    barWidth: { type: Number, attribute: 'bar-width' },
    phaseDelay: { type: Number, attribute: 'phase-delay' },
    barLayout: { attribute: 'bar-layout' },
    rippleCount: { type: Number, attribute: 'ripple-count' },
    interval: { type: Number },
    orbits: { type: Number },
    orbitSpeeds: { attribute: 'orbit-speeds' },
    determinate: { type: Boolean, reflect: true },
    value: { type: Number },
    min: { type: Number },
    max: { type: Number },
    transitionDuration: { type: Number, attribute: 'transition-duration' },
    showValue: { type: Boolean, attribute: 'show-value' },
    valueFormat: { attribute: 'value-format' },
    labelPosition: { attribute: 'label-position' },
    segments: { type: Number },
    activeSegments: { type: Number, attribute: 'active-segments' },
    segmentGap: { type: Number, attribute: 'segment-gap' },
    artworkMotion: { attribute: 'artwork-motion' },
    src: {},
    imageMotion: { attribute: 'image-motion' },
    revealProgress: { type: Boolean, attribute: 'reveal-progress' },
    frameInterval: { type: Number, attribute: 'frame-interval' },
    frames: {},
    active: { reflect: true, converter: attributeUnlessFalse },
    name: { reflect: true },
    timeout: { type: Number },
    paused: { type: Boolean, reflect: true },
    pausedText: { attribute: 'paused-text' },
    outcome: { reflect: true },
    outcomeDuration: { type: Number, attribute: 'outcome-duration' },
    trackOutcome: { type: Boolean, attribute: 'track-outcome' },
    successMessage: { attribute: 'success-message' },
    errorMessage: { attribute: 'error-message' },
    escalation: { type: Boolean },
    escalationSteps: { attribute: false },
    retryable: { type: Boolean },
    maxRetries: { type: Number, attribute: 'max-retries' },
    retryLabel: { attribute: 'retry-label' },
    stages: { attribute: false },
    currentStage: { attribute: 'current-stage' },
    etaFormat: { attribute: 'eta-format' },
    etaEstimator: { attribute: false },
    slowAfter: { type: Number, attribute: 'slow-after' },
    persist: { type: Boolean },
    persistKey: { attribute: 'persist-key' },
    outcomeStamp: { state: true },
    outcomeMessage: { state: true },
    escalationIndex: { state: true },
    restored: { state: true },
    revision: { state: true },
    frame: { state: true },
    imageFailed: { state: true },
    artworkVersion: { state: true },
  };

  static override styles: CSSResultGroup = [
    WarElement.styles,
    reducedMotion,
    css`
      :host {
        position: relative;
        display: inline-flex;
        align-items: center;
        vertical-align: middle;
        color: var(
          --war-spinner-color,
          var(--war-spinner-variant-color, var(--war-color-primary))
        );
        --war-spinner-size: 2rem;
        --war-spinner-duration: 1s;
      }
      :host([variant='neutral']) {
        --war-spinner-variant-color: var(--war-color-on-surface);
        --war-spinner-variant-track: color-mix(
          in srgb,
          var(--war-color-on-surface) 18%,
          transparent
        );
      }
      :host([variant='success']) {
        --war-spinner-variant-color: var(--war-color-success);
        --war-spinner-variant-track: color-mix(
          in srgb,
          var(--war-color-success) 22%,
          transparent
        );
      }
      :host([variant='warning']) {
        --war-spinner-variant-color: var(--war-color-warning);
        --war-spinner-variant-track: color-mix(
          in srgb,
          var(--war-color-warning) 22%,
          transparent
        );
      }
      :host([variant='danger']) {
        --war-spinner-variant-color: var(--war-color-danger);
        --war-spinner-variant-track: color-mix(
          in srgb,
          var(--war-color-danger) 22%,
          transparent
        );
      }
      :host([variant='inverse']) {
        --war-spinner-variant-color: var(--war-color-surface);
        --war-spinner-variant-track: color-mix(
          in srgb,
          var(--war-color-surface) 30%,
          transparent
        );
      }
      :host([inline]) {
        --war-spinner-size: 1em;
        vertical-align: var(--war-spinner-valign, baseline);
        margin-inline: 0.25em;
        line-height: 0;
      }
      :host([size='xs']) {
        --war-spinner-size: 1rem;
        --war-spinner-label-size: var(--war-font-size-xs, 0.75rem);
      }
      :host([size='sm']) {
        --war-spinner-size: 1.5rem;
        --war-spinner-label-size: var(--war-font-size-xs, 0.75rem);
      }
      :host([size='lg']) {
        --war-spinner-size: 3rem;
        --war-spinner-label-size: var(--war-font-size-md, 1rem);
      }
      :host([size='xl']) {
        --war-spinner-size: 4rem;
        --war-spinner-label-size: var(--war-font-size-lg, 1.125rem);
      }
      :host([fill]),
      :host([align]) {
        display: flex;
        flex: 1 1 auto;
        align-self: stretch;
        justify-self: stretch;
        align-items: center;
        justify-content: center;
        inline-size: 100%;
        block-size: 100%;
        min-block-size: var(--war-spinner-size);
      }
      :host([align='start']) {
        justify-content: flex-start;
      }
      :host([align='end']) {
        justify-content: flex-end;
      }
      :host([align='top']) {
        align-items: flex-start;
      }
      :host([align='bottom']) {
        align-items: flex-end;
      }
      :host([data-relative]) {
        display: flex;
        inline-size: var(--war-spinner-relative-size);
      }
      :host([data-relative]) .unit,
      :host([data-relative]) .stage {
        inline-size: 100%;
      }
      :host([data-relative]) .ring {
        block-size: auto;
      }
      .unit {
        display: inline-flex;
        align-items: center;
        gap: var(--war-spinner-gap, var(--war-space-xs));
        min-inline-size: 0;
      }
      .unit.top {
        flex-direction: column-reverse;
      }
      .unit.bottom {
        flex-direction: column;
      }
      .unit.start {
        flex-direction: row-reverse;
      }
      .label {
        min-inline-size: 0;
        font-size: var(--war-spinner-label-size, var(--war-font-size-sm));
        color: var(--war-color-on-surface);
        overflow-wrap: anywhere;
        text-align: start;
        unicode-bidi: plaintext;
      }
      .unit.top .label,
      .unit.bottom .label {
        text-align: center;
      }
      .stage[data-easing] .ring.turning,
      .stage[data-easing] .artwork.rotate {
        animation-timing-function: var(--war-spinner-easing);
      }
      .stage {
        position: relative;
        display: inline-flex;
        align-items: center;
        justify-content: center;
      }
      .sr-only {
        position: absolute;
        inline-size: 1px;
        block-size: 1px;
        overflow: hidden;
        white-space: nowrap;
        clip-path: inset(50%);
      }
      .value {
        font-size: var(--war-font-size-sm);
        font-variant-numeric: tabular-nums;
        color: var(--war-color-on-surface);
        overflow-wrap: anywhere;
      }
      .value.center {
        position: absolute;
        inset: 0;
        display: grid;
        place-items: center;
        padding: 18%;
        overflow: hidden;
        text-align: center;
        line-height: 1.1;
        font-size: calc(
          var(--war-spinner-size) * 0.26 * var(--war-spinner-value-scale, 1)
        );
      }
      :host([size='xs']) .value.center {
        display: none;
      }
      .artwork {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        inline-size: var(--war-spinner-size);
        block-size: var(--war-spinner-size);
        overflow: hidden;
        animation-duration: var(--war-spinner-duration);
        animation-iteration-count: infinite;
        animation-timing-function: linear;
        animation-play-state: var(--war-spinner-play-state, running);
      }
      .artwork[hidden] {
        display: none;
      }
      .artwork ::slotted(*) {
        max-inline-size: 100%;
        max-block-size: 100%;
      }
      .artwork.rotate {
        animation-name: war-spinner-spin-plain;
      }
      .artwork.pulse {
        animation-name: war-spinner-artwork-pulse;
        animation-timing-function: ease-in-out;
      }
      .artwork.bounce {
        animation-name: war-spinner-artwork-bounce;
        animation-timing-function: ease-in-out;
      }
      @keyframes war-spinner-artwork-pulse {
        0%,
        100% {
          opacity: 0.4;
          transform: scale(0.85);
        }
        50% {
          opacity: 1;
          transform: scale(1);
        }
      }
      @keyframes war-spinner-artwork-bounce {
        0%,
        100% {
          transform: translateY(0);
        }
        50% {
          transform: translateY(calc(var(--war-spinner-size) / -4));
        }
      }
      @keyframes war-spinner-spin-plain {
        to {
          transform: rotate(1turn);
        }
      }
      :host([outcome='success']) {
        --war-spinner-variant-color: var(--war-color-success);
      }
      :host([outcome='error']) {
        --war-spinner-variant-color: var(--war-color-danger);
      }
      .mark {
        inline-size: var(--war-spinner-size);
        block-size: var(--war-spinner-size);
        fill: none;
        stroke: currentColor;
        stroke-width: 2.5;
        stroke-linecap: round;
        stroke-linejoin: round;
      }
      .message {
        font-size: var(--war-spinner-label-size, var(--war-font-size-sm));
        color: var(--war-color-on-surface);
        overflow-wrap: anywhere;
      }
      .message:empty {
        display: none;
      }
      .eta {
        font-size: var(--war-font-size-xs, 0.75rem);
        font-variant-numeric: tabular-nums;
        color: var(--war-color-on-surface-muted, var(--war-color-on-surface));
      }
      .retry {
        font: inherit;
        font-size: var(--war-font-size-sm);
        padding-block: var(--war-space-xs);
        padding-inline: var(--war-space-sm);
        color: var(--war-color-on-surface);
        background: var(--war-color-surface);
        border: var(--war-border-width) solid var(--war-color-border-subtle);
        border-radius: var(--war-radius-md);
        cursor: pointer;
      }
      :host([active='false']) {
        display: none !important;
      }
      @media (forced-colors: active) {
        :host {
          color: CanvasText;
        }
        .ring .track {
          stroke: GrayText;
        }
      }
    `,
    ringStyles,
    dotsStyles,
    barsStyles,
    pulseStyles,
    orbitStyles,
    textStyles,
    imageStyles,
  ];

  declare type: string;
  declare size: string;
  declare variant: string;
  declare strokeWidth: number;
  declare strokeCap: string;
  declare track: boolean;
  declare trackColor: string | undefined;
  declare trackOpacity: number;
  declare duration: number | undefined;
  declare easing: string | undefined;
  declare speed: number;
  declare labelGap: string | undefined;
  declare inline: boolean;
  declare verticalAlign: string | undefined;
  declare align: string | undefined;
  declare fill: boolean;
  declare label: string;
  declare spinning: boolean;
  declare arcLength: number;
  declare breathe: boolean;
  declare dotCount: number;
  declare dotMotion: string;
  declare barCount: number;
  declare barWidth: number;
  declare phaseDelay: number;
  declare barLayout: string;
  declare rippleCount: number;
  declare interval: number;
  declare orbits: number;
  declare orbitSpeeds: string | readonly number[] | undefined;
  declare determinate: boolean;
  declare value: number;
  declare min: number;
  declare max: number;
  declare transitionDuration: number | undefined;
  declare showValue: boolean;
  declare valueFormat: string | undefined;
  declare labelPosition: string;
  declare segments: number;
  declare activeSegments: number;
  declare segmentGap: number;
  declare artworkMotion: string;
  declare src: string | undefined;
  declare imageMotion: string;
  declare revealProgress: boolean;
  declare frameInterval: number;
  declare frames: string | readonly string[] | undefined;
  declare active: boolean;
  declare name: string;
  declare timeout: number | undefined;
  declare paused: boolean;
  declare pausedText: string;
  declare outcome: string | undefined;
  declare outcomeDuration: number | undefined;
  declare trackOutcome: boolean;
  declare successMessage: string;
  declare errorMessage: string;
  declare escalation: boolean;
  declare escalationSteps: readonly WarSpinnerEscalationStep[] | undefined;
  declare retryable: boolean;
  declare maxRetries: number | undefined;
  declare retryLabel: string;
  declare stages: readonly WarSpinnerStage[] | undefined;
  declare currentStage: string | undefined;
  declare etaFormat: string | undefined;
  declare etaEstimator: WarSpinnerEtaEstimator | undefined;
  declare slowAfter: number | undefined;
  declare persist: boolean;
  declare persistKey: string | undefined;
  declare private outcomeStamp: number;
  declare private outcomeMessage: string | undefined;
  declare private escalationIndex: number;
  declare private restored: boolean;
  declare private revision: number;
  declare private frame: number;
  declare private imageFailed: boolean;
  declare private artworkVersion: number;
  private readonly timers = new Map<string, ReturnType<typeof setTimeout>>();
  private reported: boolean | undefined;
  private nextReason: string | undefined;
  private activeSince: number | undefined;
  private reportedMode: boolean | undefined;
  private reportedStage: string | undefined;
  private pendingPromises = 0;
  private lastSettled: WarSpinnerSettled | undefined;
  private attempts = 0;
  private retrying = false;
  private samples: WarSpinnerProgressSample[] = [];
  private readonly taskMap = new Map<string, WarSpinnerTask>();
  private unregister: (() => void) | undefined;
  private registeredName: string | undefined;
  private persistedKey: string | undefined;
  private timer: ReturnType<typeof setInterval> | undefined;
  private settleFrom: number | undefined;
  private readonly hostVars = new Set<string>();

  constructor() {
    super();
    this.type = 'ring';
    this.size = 'md';
    this.variant = 'primary';
    this.strokeWidth = 8;
    this.strokeCap = 'round';
    this.track = true;
    this.trackOpacity = 1;
    this.speed = 1;
    this.inline = false;
    this.fill = false;
    this.label = 'Loading';
    this.spinning = true;
    this.arcLength = 90;
    this.breathe = false;
    this.dotCount = 3;
    this.dotMotion = 'bounce';
    this.barCount = 5;
    this.barWidth = 12;
    this.phaseDelay = 120;
    this.barLayout = 'linear';
    this.rippleCount = 2;
    this.interval = 800;
    this.orbits = 2;
    this.determinate = false;
    this.value = 0;
    this.min = 0;
    this.max = 100;
    this.showValue = false;
    this.labelPosition = 'center';
    this.segments = 0;
    this.activeSegments = 0;
    this.segmentGap = 8;
    this.artworkMotion = 'rotate';
    this.imageMotion = 'fade';
    this.revealProgress = false;
    this.frameInterval = 80;
    this.frame = 0;
    this.imageFailed = false;
    this.artworkVersion = 0;
    this.active = true;
    this.name = '';
    this.paused = false;
    this.pausedText = 'paused';
    this.trackOutcome = false;
    this.successMessage = 'Done';
    this.errorMessage = 'Failed';
    this.escalation = false;
    this.retryable = false;
    this.retryLabel = 'Retry';
    this.persist = false;
    this.outcomeStamp = 0;
    this.escalationIndex = -1;
    this.restored = false;
    this.revision = 0;
  }

  /** Slotted artwork element, if any. */
  get artwork(): Element | null {
    return this.querySelector(':scope > [slot="artwork"]');
  }

  /** Which drawing is shown; artwork wins over an image, which wins over the type. */
  get resolvedKind(): WarSpinnerType | 'artwork' | 'image' {
    if (this.artwork) return 'artwork';
    if (this.src && !this.imageFailed) return 'image';
    if (this.determinate || this.segmentCount > 0) return 'ring';
    return enumOr(this.type, TYPES, 'ring');
  }

  private get segmentCount(): number {
    return boundedInt(this.segments, 0, 24, 0);
  }

  /** True when the amount of work is known, so the semantics are progress. */
  get isProgress(): boolean {
    return (
      this.determinate ||
      this.segmentCount > 0 ||
      (this.revealProgress && this.resolvedKind === 'image')
    );
  }

  private get range(): { min: number; max: number } {
    const min = Number.isFinite(this.min) ? this.min : 0;
    const max = Number.isFinite(this.max) ? this.max : 100;
    return { min, max: Math.max(min, max) };
  }

  /** Value clamped to the range; invalid values count as the minimum. */
  get resolvedValue(): number {
    const { min, max } = this.range;
    return this.segmentCount > 0
      ? boundedInt(this.activeSegments, 0, this.segmentCount, 0)
      : clamp(this.value, min, max, min);
  }

  /** Progress as a fraction from 0 to 1. */
  get fraction(): number {
    const { min, max } = this.range;
    return this.segmentCount > 0
      ? this.resolvedValue / this.segmentCount
      : fractionOf(this.value, min, max);
  }

  /** Readable value text: the progress label and `aria-valuetext`. */
  get valueText(): string {
    const segmented = this.segmentCount > 0;
    const { min, max } = segmented
      ? { min: 0, max: this.segmentCount }
      : this.range;
    const format =
      this.valueFormat?.trim() || (segmented ? '{value}/{max}' : 'percent');
    return formatValue(format, this.resolvedValue, min, max);
  }

  private get resolvedTransition(): number {
    return clamp(this.transitionDuration, 0, 10000, DEFAULT_TRANSITION_MS);
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this.syncService();
    if (this.hasUpdated) {
      this.syncTimer();
      this.syncSchedule();
      this.armOutcome();
      this.armTaskTimers();
    }
  }

  override disconnectedCallback(): void {
    this.stopTimer();
    this.clearTimers();
    this.unregister?.();
    this.unregister = undefined;
    this.registeredName = undefined;
    super.disconnectedCallback();
  }

  /** True while the animation runs: visible, spinning and not paused. */
  get running(): boolean {
    return this.active && this.spinning && !this.paused;
  }

  /** Shows the spinner; resolves once the change is rendered and its event has fired. */
  show(reason = 'api'): Promise<void> {
    if (!this.active) {
      this.nextReason = reason;
      this.active = true;
    }
    return this.updateComplete.then(() => undefined);
  }

  /** Hides the spinner and clears any outcome; resolves once the change is rendered. */
  hide(reason = 'api'): Promise<void> {
    this.clearOutcomeState();
    if (this.active) {
      this.nextReason = reason;
      this.active = false;
    }
    return this.updateComplete.then(() => undefined);
  }

  /** Freezes the animation in place. */
  pause(): void {
    this.paused = true;
  }

  /** Continues the animation from where it stopped. */
  resume(): void {
    this.paused = false;
  }

  /** Result of the last tracked promise. */
  get settled(): WarSpinnerSettled | undefined {
    return this.lastSettled;
  }

  /** Number of tracked promises still pending. */
  get pending(): number {
    return this.pendingPromises;
  }

  /**
   * Shows the spinner until the promise settles; the promise is returned unchanged,
   * so a rejection still reaches the caller. Several promises keep it visible until all settle.
   * Named `trackPromise` because `track` is the ring track attribute.
   */
  trackPromise<T>(promise: PromiseLike<T>): Promise<T> {
    this.pendingPromises += 1;
    this.clearOutcomeState();
    if (!this.active) {
      this.nextReason = 'track';
      this.active = true;
    }
    const wrapped = Promise.resolve(promise);
    wrapped.then(
      (value) => this.finishTracked({ status: 'fulfilled', value }),
      (reason: unknown) => this.finishTracked({ status: 'rejected', reason }),
    );
    return wrapped;
  }

  private batchFailed = false;

  private finishTracked(result: WarSpinnerSettled): void {
    this.pendingPromises = Math.max(0, this.pendingPromises - 1);
    this.lastSettled = result;
    if (result.status === 'rejected') this.batchFailed = true;
    this.revision += 1;
    this.emit('settle', { result, pending: this.pendingPromises });
    if (this.pendingPromises > 0) return;
    const failed = this.batchFailed;
    this.batchFailed = false;
    if (this.trackOutcome)
      void this.showOutcome(failed ? 'error' : 'success');
    else void this.hide('settled');
  }

  /** Morphs the spinner into a check or a cross with an optional message, then hides it after `outcomeDuration`. */
  showOutcome(outcome: WarSpinnerOutcome, message?: string): Promise<void> {
    const kind = enumOr(outcome, OUTCOMES, undefined);
    if (kind === undefined) return this.updateComplete.then(() => undefined);
    this.outcomeMessage = message;
    this.outcome = kind;
    this.outcomeStamp += 1;
    if (kind === 'success') this.attempts = 0;
    if (!this.active) {
      this.nextReason = 'outcome';
      this.active = true;
    }
    return this.updateComplete.then(() => undefined);
  }

  /** Ends the outcome early and hides the spinner. */
  dismissOutcome(): Promise<void> {
    return this.hide('dismiss');
  }

  private clearOutcomeState(): void {
    this.clearTimer('outcome');
    if (this.outcome) this.outcome = undefined;
    if (this.outcomeMessage !== undefined) this.outcomeMessage = undefined;
  }

  private get resolvedOutcome(): WarSpinnerOutcome | undefined {
    return enumOr(this.outcome, OUTCOMES, undefined);
  }

  private armOutcome(): void {
    this.clearTimer('outcome');
    if (!this.resolvedOutcome || !this.isConnected || this.retryAvailable) return;
    const duration = clamp(this.outcomeDuration, 0, 600000, DEFAULT_OUTCOME_MS);
    if (duration > 0)
      this.setTimer('outcome', duration, () => void this.hide('outcome'));
  }

  private get retryLimit(): number {
    return typeof this.maxRetries === 'number' &&
      Number.isFinite(this.maxRetries) &&
      this.maxRetries >= 0
      ? Math.floor(this.maxRetries)
      : Number.POSITIVE_INFINITY;
  }

  /** Retries used since the last success. */
  get retryCount(): number {
    return this.attempts;
  }

  /** True while the error outcome offers a retry. */
  get retryAvailable(): boolean {
    return (
      this.retryable &&
      this.resolvedOutcome === 'error' &&
      this.attempts < this.retryLimit
    );
  }

  /** Requests another run: raises the cancelable `war-retry` event, then restarts the spinner. Returns false when not allowed or cancelled. */
  retry(): boolean {
    if (this.retrying || !this.retryAvailable) return false;
    this.retrying = true;
    try {
      const attempt = this.attempts + 1;
      const proceed = this.emit(
        'retry',
        { attempt, maxRetries: this.retryLimit },
        { cancelable: true },
      );
      if (!proceed) return false;
      this.attempts = attempt;
      this.clearOutcomeState();
      this.activeSince = Date.now();
      this.resetEscalation();
      this.active = true;
      this.revision += 1;
      this.syncSchedule();
      return true;
    } finally {
      this.retrying = false;
    }
  }

  /** Snapshot of the tracked tasks. */
  get tasks(): readonly WarSpinnerTask[] {
    const now = Date.now();
    const after = clamp(this.slowAfter, 0, 3600000, DEFAULT_SLOW_AFTER_MS);
    return [...this.taskMap.values()].map((task) => ({
      ...task,
      slow: task.state === 'running' && now - task.startedAt >= after,
    }));
  }

  /** Combined progress, counts and the names of failed and slow tasks. */
  get taskSummary(): WarSpinnerTaskSummary {
    return summarizeTasks(this.tasks);
  }

  /** Starts tracking a task and shows the spinner; returns false for an empty or duplicate name. */
  addTask(name: string): boolean {
    if (typeof name !== 'string' || name === '') return false;
    const all = [...this.taskMap.values()];
    if (all.length > 0 && all.every((task) => task.state !== 'running')) {
      this.clearTaskTimers();
      this.taskMap.clear();
    }
    if (this.taskMap.has(name)) return false;
    this.taskMap.set(name, {
      name,
      state: 'running',
      startedAt: Date.now(),
      slow: false,
    });
    this.armTaskTimer(name);
    this.clearOutcomeState();
    if (!this.active) {
      this.nextReason = 'tasks';
      this.active = true;
    }
    this.tasksChanged();
    return true;
  }

  /** Marks a running task as done; returns false for an unknown or finished task. */
  completeTask(name: string, result?: unknown): boolean {
    return this.finishTask(name, 'done', result);
  }

  /** Marks a running task as failed; its name is listed in the summary. */
  failTask(name: string, reason?: unknown): boolean {
    return this.finishTask(name, 'failed', reason);
  }

  private finishTask(
    name: string,
    state: 'done' | 'failed',
    result: unknown,
  ): boolean {
    const task = this.taskMap.get(name);
    if (!task || task.state !== 'running') return false;
    task.state = state;
    task.endedAt = Date.now();
    task.result = result;
    this.clearTimer(`task:${name}`);
    this.tasksChanged();
    const summary = this.taskSummary;
    if (summary.running === 0) {
      if (summary.failed.length > 0)
        void this.showOutcome(
          'error',
          `${this.errorMessage}: ${summary.failed.join(', ')}`,
        );
      else void this.hide('tasks');
    }
    return true;
  }

  private armTaskTimer(name: string): void {
    const task = this.taskMap.get(name);
    if (!task || task.state !== 'running' || !this.isConnected) return;
    const after = clamp(this.slowAfter, 0, 3600000, DEFAULT_SLOW_AFTER_MS);
    this.setTimer(
      `task:${name}`,
      Math.max(0, after - (Date.now() - task.startedAt)),
      () => this.tasksChanged(),
    );
  }

  private armTaskTimers(): void {
    for (const name of this.taskMap.keys()) this.armTaskTimer(name);
  }

  private clearTaskTimers(): void {
    for (const name of this.taskMap.keys()) this.clearTimer(`task:${name}`);
  }

  private tasksChanged(): void {
    const summary = this.taskSummary;
    this.determinate = true;
    this.min = 0;
    this.max = 100;
    this.value = Math.round(summary.progress * 100);
    this.revision += 1;
    this.emit('taskchange', summary);
  }

  /** Estimated milliseconds left for the determinate progress, never negative; undefined when unknown. */
  get eta(): number | undefined {
    if (!this.determinate) return undefined;
    try {
      const estimate = (this.etaEstimator ?? defaultEtaEstimator)(
        this.samples,
        Date.now(),
      );
      return typeof estimate === 'number' && Number.isFinite(estimate)
        ? Math.max(0, estimate)
        : undefined;
    } catch {
      return undefined;
    }
  }

  /** Removes the state stored under `persistKey`. */
  clearPersistedState(): void {
    if (this.persistedKey) clearPersisted(this.persistedKey);
    else if (this.persistKey) clearPersisted(this.persistKey);
    this.persistedKey = undefined;
  }

  private setTimer(name: string, delay: number, run: () => void): void {
    this.clearTimer(name);
    this.timers.set(
      name,
      setTimeout(() => {
        this.timers.delete(name);
        run();
      }, delay),
    );
  }

  private clearTimer(name: string): void {
    const id = this.timers.get(name);
    if (id !== undefined) clearTimeout(id);
    this.timers.delete(name);
  }

  private clearTimers(): void {
    for (const id of this.timers.values()) clearTimeout(id);
    this.timers.clear();
  }

  private hasUpdatedOnce = false;
  private scheduled = false;
  private firedSteps = new Set<WarSpinnerEscalationStep>();
  private timeoutFired = false;

  private resetEscalation(): void {
    this.firedSteps.clear();
    this.timeoutFired = false;
    this.escalationIndex = -1;
  }

  private get resolvedSteps(): WarSpinnerEscalationStep[] {
    return this.escalation
      ? normalizeSteps(this.escalationSteps ?? DEFAULT_ESCALATION_STEPS)
      : [];
  }

  private get escalationMessage(): string {
    const steps = this.resolvedSteps;
    for (let index = Math.min(this.escalationIndex, steps.length - 1); index >= 0; index -= 1) {
      const message = steps[index]?.message;
      if (message) return message;
    }
    return '';
  }

  /** Schedules the timeout and the escalation steps from the moment the spinner showed. */
  private syncSchedule(): void {
    for (const name of [...this.timers.keys()])
      if (name === 'timeout' || name.startsWith('esc:')) this.clearTimer(name);
    if (!this.active || !this.isConnected || this.activeSince === undefined)
      return;
    const since = this.activeSince;
    const elapsed = (): number => Date.now() - since;
    if (
      typeof this.timeout === 'number' &&
      this.timeout > 0 &&
      Number.isFinite(this.timeout) &&
      !this.timeoutFired
    ) {
      this.setTimer('timeout', Math.max(0, this.timeout - elapsed()), () => {
        this.timeoutFired = true;
        this.emit('timeout', { reason: 'timeout', elapsed: elapsed() });
      });
    }
    this.resolvedSteps.forEach((step, index) => {
      if (this.firedSteps.has(step)) return;
      this.setTimer(`esc:${index}`, Math.max(0, step.after - elapsed()), () => {
        this.firedSteps.add(step);
        this.escalationIndex = Math.max(this.escalationIndex, index);
        this.emit('escalate', {
          step,
          index,
          elapsed: elapsed(),
          message: step.message,
        });
      });
    });
  }

  private syncService(): void {
    const name = this.isConnected && this.name ? this.name : undefined;
    if (name === this.registeredName) return;
    this.unregister?.();
    this.unregister = undefined;
    this.registeredName = name;
    if (name) this.unregister = warSpinnerService.register(name, this);
  }

  /** Emits `war-show` / `war-hide` once per settled change, after it rendered. */
  private syncActive(): void {
    const active = this.active !== false;
    if (active === this.reported) return;
    const first = this.reported === undefined;
    this.reported = active;
    const reason = this.nextReason ?? (first ? 'mount' : 'property');
    this.nextReason = undefined;
    const now = Date.now();
    this.firedSteps.clear();
    this.timeoutFired = false;
    if (active) {
      this.activeSince ??= now;
      this.emit('show', { reason, elapsed: now - this.activeSince });
    } else {
      const elapsed = this.activeSince === undefined ? 0 : now - this.activeSince;
      this.activeSince = undefined;
      if (!first) this.emit('hide', { reason, elapsed });
    }
  }

  private syncStage(): void {
    const info = this.stageInfo;
    if (!info || info.stage.name === this.reportedStage) return;
    const names = normalizeStages(this.stages).map((stage) => stage.name);
    const before =
      this.reportedStage === undefined ? -1 : names.indexOf(this.reportedStage);
    const skipped =
      before >= 0 && info.index > before + 1
        ? names.slice(before + 1, info.index)
        : [];
    const previous = this.reportedStage;
    this.reportedStage = info.stage.name;
    this.emit('stagechange', {
      stage: info.stage.name,
      index: info.index,
      previous,
      total: info.total,
      skipped,
    });
  }

  private get stageInfo():
    | { stage: { name: string; label: string }; index: number; total: number; text: string }
    | undefined {
    const stages = normalizeStages(this.stages);
    const index = stages.findIndex((stage) => stage.name === this.currentStage);
    const stage = stages[index];
    if (!stage) return undefined;
    return {
      stage,
      index,
      total: stages.length,
      text: stageText(stage.label, index, stages.length),
    };
  }

  private syncPersist(changed: PropertyValues<this>): void {
    const key = this.persist && this.persistKey ? this.persistKey : undefined;
    if (this.persistedKey !== undefined && this.persistedKey !== key) {
      clearPersisted(this.persistedKey);
      this.persistedKey = undefined;
    }
    if (!key || !this.isConnected) return;
    if (
      this.persistedKey !== key ||
      changed.has('active') ||
      changed.has('persist') ||
      changed.has('persistKey')
    ) {
      writePersisted(key, {
        active: this.active !== false,
        startedAt: this.activeSince ?? Date.now(),
      });
    }
    this.persistedKey = key;
  }

  private restoreDetail: { active: boolean; elapsed: number } | undefined;

  private restorePersisted(): void {
    if (!this.persist || !this.persistKey) return;
    const saved = readPersisted(this.persistKey);
    if (!saved) return;
    this.persistedKey = this.persistKey;
    this.nextReason = 'restore';
    this.active = saved.active;
    if (saved.active) {
      this.activeSince = saved.startedAt;
      this.restored = true;
    }
    this.restoreDetail = {
      active: saved.active,
      elapsed: saved.active ? Math.max(0, Date.now() - saved.startedAt) : 0,
    };
  }

  protected override willUpdate(changed: PropertyValues<this>): void {
    if (changed.has('active') && this.hasUpdated) this.restored = false;
    if (!this.hasUpdated) this.restorePersisted();
    if (changed.has('active')) this.escalationIndex = -1;
    if (
      this.determinate &&
      (changed.has('value') ||
        changed.has('min') ||
        changed.has('max') ||
        changed.has('determinate') ||
        changed.has('activeSegments'))
    )
      this.samples = pushSample(this.samples, {
        time: Date.now(),
        fraction: this.fraction,
      });
    if (changed.has('src')) this.imageFailed = false;
    if (changed.has('variant'))
      this.variant = enumOr(this.variant, VARIANTS, 'primary');
    if (changed.has('align') && this.align !== undefined && this.align !== null)
      this.align = enumOr(this.align, ALIGNS, undefined);
    this.applyLayout();
    if (changed.has('determinate') && this.hasUpdated && this.determinate) {
      this.settleFrom = this.currentAngle();
    }
    this.applySemantics();
  }

  protected override updated(changed: PropertyValues<this>): void {
    if (this.settleFrom !== undefined) {
      this.settle(this.settleFrom);
      this.settleFrom = undefined;
    }
    if (changed.has('active') || changed.has('name') || !this.hasUpdatedOnce)
      this.syncActive();
    this.hasUpdatedOnce = true;
    if (changed.has('name')) this.syncService();
    if (changed.has('determinate')) {
      if (this.reportedMode !== undefined && this.reportedMode !== this.determinate)
        this.emit('modechange', { determinate: this.determinate });
      this.reportedMode = this.determinate;
    }
    if (changed.has('currentStage') || changed.has('stages')) this.syncStage();
    if (changed.has('outcome') || (changed as PropertyValues).has('outcomeStamp'))
      this.armOutcome();
    if (
      changed.has('active') ||
      changed.has('timeout') ||
      changed.has('escalation') ||
      changed.has('escalationSteps') ||
      !this.scheduled
    ) {
      this.scheduled = true;
      this.syncSchedule();
    }
    if (changed.has('retryable') || changed.has('maxRetries')) this.armOutcome();
    this.syncPersist(changed);
    if (this.restoreDetail) {
      const detail = this.restoreDetail;
      this.restoreDetail = undefined;
      this.emit('restore', detail);
    }
    if (
      changed.has('type') ||
      changed.has('frames') ||
      changed.has('frameInterval') ||
      changed.has('spinning') ||
      changed.has('paused') ||
      changed.has('active') ||
      changed.has('src') ||
      changed.has('determinate') ||
      changed.has('segments')
    )
      this.syncTimer();
  }

  /** Sets a custom property on the host and remembers it; `undefined` removes only what this element set. */
  private setHostVar(name: string, value: string | undefined): void {
    if (value !== undefined) {
      this.style.setProperty(name, value);
      this.hostVars.add(name);
    } else if (this.hostVars.delete(name)) {
      this.style.removeProperty(name);
    }
  }

  /** Resolves `size` (preset or length), the label gap and the inline alignment onto the host. */
  private applyLayout(): void {
    const size = typeof this.size === 'string' ? this.size.trim() : '';
    const length = (WAR_SIZES as readonly string[]).includes(size)
      ? undefined
      : parseLength(size);
    if (length === undefined && !(WAR_SIZES as readonly string[]).includes(size))
      this.size = 'md';
    const relative = length?.endsWith('%') === true;
    this.toggleAttribute('data-relative', relative);
    this.setHostVar('--war-spinner-size', relative ? undefined : length);
    this.setHostVar('--war-spinner-relative-size', relative ? length : undefined);
    this.setHostVar('--war-spinner-gap', parseLength(this.labelGap));
    this.setHostVar(
      '--war-spinner-valign',
      this.inline ? enumOr(this.verticalAlign, VERTICAL_ALIGNS, undefined) : undefined,
    );
  }

  private applySemantics(): void {
    const kind = this.resolvedKind;
    if (this.isProgress) {
      const segmented = this.segmentCount > 0;
      this.setAttribute('role', 'progressbar');
      this.setAttribute('aria-label', this.labelText || 'Progress');
      this.setAttribute('aria-valuemin', String(segmented ? 0 : this.range.min));
      this.setAttribute(
        'aria-valuemax',
        String(segmented ? this.segmentCount : this.range.max),
      );
      this.setAttribute('aria-valuenow', String(this.resolvedValue));
      this.setAttribute(
        'aria-valuetext',
        segmented && !this.valueFormat?.trim()
          ? `${this.resolvedValue} of ${this.segmentCount}`
          : this.valueText,
      );
    } else {
      this.setAttribute('role', 'status');
      for (const name of [
        'aria-label',
        'aria-valuemin',
        'aria-valuemax',
        'aria-valuenow',
        'aria-valuetext',
      ])
        this.removeAttribute(name);
    }
    const stage = this.stageInfo;
    if (stage) {
      const text = this.isProgress
        ? `${stage.text}: ${this.valueText}`
        : stage.text;
      this.setAttribute('role', 'progressbar');
      this.setAttribute('aria-label', this.labelText || 'Progress');
      if (!this.isProgress) {
        this.setAttribute('aria-valuemin', '1');
        this.setAttribute('aria-valuemax', String(stage.total));
        this.setAttribute('aria-valuenow', String(stage.index + 1));
      }
      this.setAttribute('aria-valuetext', text);
    }
    this.setAttribute(
      'aria-busy',
      String(this.active !== false && this.resolvedOutcome === undefined),
    );
    this.setAttribute('data-kind', kind);
  }

  /** Label with the paused state spelled out. */
  private get labelText(): string {
    const label = (this.label ?? '').trim();
    const state = this.paused ? (this.pausedText ?? '').trim() : '';
    return state ? (label ? `${label} (${state})` : state) : label;
  }

  private get messages(): { polite: string; assertive: string } {
    const outcome = this.resolvedOutcome;
    if (outcome === 'error')
      return { polite: '', assertive: this.outcomeMessage ?? this.errorMessage };
    if (outcome === 'success')
      return { polite: this.outcomeMessage ?? this.successMessage, assertive: '' };
    const parts = [
      this.escalationMessage,
      this.stageInfo?.text ?? '',
      taskSummaryText(this.taskSummary),
      this.restored ? 'Loading restored' : '',
    ].filter((part) => part !== '');
    return { polite: parts.join(' · '), assertive: '' };
  }

  private get hasLiveRegions(): boolean {
    return (
      this.escalation ||
      this.resolvedOutcome !== undefined ||
      this.trackOutcome ||
      this.persist ||
      this.taskMap.size > 0 ||
      normalizeStages(this.stages).length > 0
    );
  }

  private renderMark() {
    const success = this.resolvedOutcome === 'success';
    return html`<svg
      part="mark"
      class="mark"
      viewBox="0 0 24 24"
      aria-hidden="true"
      focusable="false"
      ><path d=${success ? 'M5 12.5l4.5 4.5L19 7.5' : 'M6 6l12 12M18 6L6 18'}
    /></svg>`;
  }

  private get reducedMotion(): boolean {
    return (
      this.ownerDocument.defaultView?.matchMedia?.(
        '(prefers-reduced-motion: reduce)',
      ).matches ?? false
    );
  }

  /** Current rotation in degrees of the turning ring, in `[-90, 270)`. */
  private currentAngle(): number | undefined {
    const ring = this.renderRoot.querySelector('.ring.turning');
    if (!ring) return undefined;
    const transform = this.ownerDocument.defaultView?.getComputedStyle(ring)
      .transform;
    const match = /^matrix\(([^)]+)\)$/.exec(transform ?? '');
    const [a, b] = (match?.[1] ?? '').split(',').map(Number);
    if (a === undefined || b === undefined || !Number.isFinite(a + b))
      return undefined;
    const degrees = (Math.atan2(b, a) * 180) / Math.PI;
    return ((((degrees + 90) % 360) + 360) % 360) - 90;
  }

  /** Eases the ring from where it was turning to the start of the filled arc. */
  private settle(from: number): void {
    const ring = this.renderRoot.querySelector('.ring');
    const duration = this.resolvedTransition;
    if (!ring || !duration || this.reducedMotion) return;
    if (typeof ring.animate !== 'function') return;
    ring.animate(
      [{ transform: `rotate(${from}deg)` }, { transform: 'rotate(270deg)' }],
      { duration, easing: 'ease-out' },
    );
  }

  private stopTimer(): void {
    if (this.timer !== undefined) clearInterval(this.timer);
    this.timer = undefined;
  }

  private get resolvedFrames(): readonly string[] {
    return resolveFrames(this.frames);
  }

  private syncTimer(): void {
    this.stopTimer();
    if (
      this.resolvedKind !== 'text' ||
      !this.running ||
      this.reducedMotion ||
      !this.isConnected
    ) {
      return;
    }
    const interval = clamp(this.frameInterval, 16, 5000, 80);
    this.timer = setInterval(() => {
      this.frame = (this.frame + 1) % this.resolvedFrames.length;
    }, interval);
  }

  private readonly handleImageError = (): void => {
    this.imageFailed = true;
  };

  private readonly handleSlotChange = (): void => {
    this.artworkVersion += 1;
    this.syncTimer();
  };

  private get context(): SpinnerContext {
    const frames = this.resolvedFrames;
    const count = boundedInt(this.orbits, 1, 3, 2);
    return {
      dotCount: boundedInt(this.dotCount, 3, 12, 3),
      dotMotion: enumOr(this.dotMotion, DOT_MOTIONS, 'bounce'),
      barCount: boundedInt(this.barCount, 1, 12, 5),
      barWidth: clamp(this.barWidth, 2, 30, 12),
      phaseDelay: boundedInt(this.phaseDelay, 0, 1000, 120),
      barLayout: enumOr(this.barLayout, BAR_LAYOUTS, 'linear'),
      rippleCount: boundedInt(this.rippleCount, 1, 5, 2),
      interval: boundedInt(this.interval, 100, 10000, 800),
      orbits: count,
      orbitSpeeds: parseNumberList(this.orbitSpeeds, count, DEFAULT_ORBIT_SPEEDS),
      arcLength: clamp(this.arcLength, 0, 360, 90),
      strokeWidth: clamp(this.strokeWidth, 0, 50, 8),
      strokeCap:
        enumOr(this.strokeCap, STROKE_CAPS, 'round') === 'flat'
          ? 'butt'
          : enumOr(this.strokeCap, ['round', 'square'] as const, 'round'),
      track: this.track !== false,
      trackOpacity: clamp(this.trackOpacity, 0, 1, 1),
      breathe: this.breathe,
      fraction: this.determinate || this.segmentCount > 0 ? this.fraction : undefined,
      segments: this.segmentCount,
      activeSegments: this.resolvedValue,
      segmentGap: clamp(this.segmentGap, 0, 30, 8),
      frames,
      frame: this.frame % frames.length,
      imageSrc: this.src ?? '',
      imageMotion: enumOr(this.imageMotion, IMAGE_MOTIONS, 'fade'),
      reveal: this.revealProgress ? this.fraction : undefined,
      onImageError: this.handleImageError,
    };
  }

  private renderDrawing(kind: WarSpinner['resolvedKind']) {
    const ctx = this.context;
    switch (kind) {
      case 'image':
        return renderImage(ctx);
      case 'dots':
        return renderDots(ctx);
      case 'bars':
        return renderBars(ctx);
      case 'pulse':
        return renderPulse(ctx);
      case 'orbit':
        return renderOrbit(ctx);
      case 'text':
        return renderText(ctx);
      case 'artwork':
        return nothing;
      default:
        return renderRing(ctx);
    }
  }

  private readonly handleRetry = (): void => {
    this.retry();
  };

  private renderArtwork(hidden = false) {
    const artwork = this.artwork;
    const named =
      artwork !== null &&
      Boolean(
        artwork.getAttribute('aria-label')?.trim() ||
          artwork.textContent?.trim(),
      );
    const motion = enumOr(this.artworkMotion, ARTWORK_MOTIONS, 'rotate');
    return html`<span
      part="artwork"
      class=${`artwork ${motion}`}
      ?hidden=${artwork === null || hidden}
      aria-hidden=${named ? 'false' : 'true'}
      ><slot name="artwork" @slotchange=${this.handleSlotChange}></slot
    ></span>`;
  }

  protected override render() {
    const kind = this.resolvedKind;
    const arc = clamp(this.arcLength, 0, 360, 90);
    const text = this.valueText;
    const position = enumOr(this.labelPosition, LABEL_POSITIONS, 'center');
    const label =
      this.showValue && this.isProgress
        ? html`<span
            part="value"
            class=${`value ${position}`}
            style=${styleMap({
              '--war-spinner-value-scale': String(
                Math.min(1, 4 / Math.max(text.length, 1)),
              ),
            })}
            aria-hidden="true"
            >${text}</span
          >`
        : nothing;
    const easing = enumOr(this.easing, EASINGS, undefined);
    const speed = clamp(this.speed, 0.1, 10, 1);
    const baseDuration =
      typeof this.duration === 'number' &&
      Number.isFinite(this.duration) &&
      this.duration > 0
        ? clamp(this.duration, 16, 600000)
        : undefined;
    const relative = this.hasAttribute('data-relative');
    const vars = styleMap({
      '--war-spinner-play-state':
        this.spinning && !this.paused ? 'running' : 'paused',
      '--war-spinner-transition': ms(this.resolvedTransition),
      '--war-spinner-arc': String(arc / 3.6),
      '--war-spinner-size': relative ? '100%' : undefined,
      '--war-spinner-duration':
        baseDuration !== undefined || speed !== 1
          ? ms(Math.round((baseDuration ?? DEFAULT_DURATION_MS) / speed))
          : undefined,
      '--war-spinner-easing':
        easing === undefined
          ? undefined
          : easing === 'steps'
            ? `steps(${STEP_COUNT})`
            : easing,
      '--war-spinner-track': this.trackColor?.trim() || undefined,
    });
    const side = enumOr(this.labelPosition, LABEL_SIDES, undefined);
    const labelText = this.labelText;
    const marked = this.resolvedOutcome !== undefined;
    const messages = this.messages;
    const eta = this.etaFormat?.trim() ? this.eta : undefined;
    const extras = html`${this.hasLiveRegions
      ? html`<span
            part="message"
            class="message"
            role="status"
            aria-live="polite"
            >${messages.polite}</span
          ><span
            part="alert"
            class="message"
            role="alert"
            aria-live="assertive"
            >${messages.assertive}</span
          >`
      : nothing}${eta !== undefined
      ? html`<span part="eta" class="eta" aria-hidden="true"
          >${formatEta(this.etaFormat ?? '', eta)}</span
        >`
      : nothing}${this.retryAvailable
      ? html`<button
          part="retry"
          class="retry"
          type="button"
          @click=${this.handleRetry}
          >${this.retryLabel || 'Retry'}</button
        >`
      : nothing}`;
    const named =
      side !== undefined && labelText !== ''
        ? html`<span
            part="label"
            class="label"
            aria-hidden=${this.isProgress ? 'true' : nothing}
            >${labelText}</span
          >`
        : this.isProgress
          ? nothing
          : html`<span part="label" class="sr-only">${labelText}</span>`;
    return html`<span class=${`unit ${side ?? ''}`.trim()}
      ><span
        part="base"
        class="stage"
        style=${vars}
        data-easing=${easing === undefined ? nothing : easing}
        >${marked ? this.renderMark() : this.renderDrawing(kind)}${this.renderArtwork(
          marked,
        )}${position === 'center' && !marked ? label : nothing}</span
      >${position === 'outside' && !marked ? label : nothing}${marked ? nothing : named}${extras}</span
    >`;
  }
}

defineWarElement('spinner', WarSpinner);
