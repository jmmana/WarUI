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
  declare private frame: number;
  declare private imageFailed: boolean;
  declare private artworkVersion: number;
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
    if (this.hasUpdated) this.syncTimer();
  }

  override disconnectedCallback(): void {
    this.stopTimer();
    super.disconnectedCallback();
  }

  protected override willUpdate(changed: PropertyValues<this>): void {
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
    if (
      changed.has('type') ||
      changed.has('frames') ||
      changed.has('frameInterval') ||
      changed.has('spinning') ||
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
      this.setAttribute('aria-label', this.label.trim() || 'Progress');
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
    this.setAttribute('data-kind', kind);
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
      !this.spinning ||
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

  private renderArtwork() {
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
      ?hidden=${artwork === null}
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
      '--war-spinner-play-state': this.spinning ? 'running' : 'paused',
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
    const labelText = (this.label ?? '').trim();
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
          : html`<span part="label" class="sr-only">${this.label}</span>`;
    return html`<span class=${`unit ${side ?? ''}`.trim()}
      ><span
        part="base"
        class="stage"
        style=${vars}
        data-easing=${easing === undefined ? nothing : easing}
        >${this.renderDrawing(kind)}${this.renderArtwork()}${position ===
        'center'
          ? label
          : nothing}</span
      >${position === 'outside' ? label : nothing}${named}</span
    >`;
  }
}

defineWarElement('spinner', WarSpinner);
