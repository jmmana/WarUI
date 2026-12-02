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
const DEFAULT_TRANSITION_MS = 300;

export type WarSpinnerType = (typeof TYPES)[number];
export type WarSpinnerDotMotion = (typeof DOT_MOTIONS)[number];
export type WarSpinnerBarLayout = (typeof BAR_LAYOUTS)[number];
export type WarSpinnerArtworkMotion = (typeof ARTWORK_MOTIONS)[number];
export type WarSpinnerImageMotion = (typeof IMAGE_MOTIONS)[number];
export type WarSpinnerLabelPosition = (typeof LABEL_POSITIONS)[number];

/**
 * Busy indicator and progress ring with several swappable animation types.
 * @tag war-spinner
 * @attr {WarSpinnerType} type - `ring | dots | bars | pulse | orbit | text`; invalid values fall back to `ring`.
 * @attr {WarSize} size - `xs | sm | md | lg | xl`; invalid values fall back to `md`.
 * @attr {string} label - Text alternative announced to assistive technology (default `Loading`).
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
 * @attr {WarSpinnerLabelPosition} label-position - `center | outside`.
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
 * @csspart label - Visually hidden status text.
 * @cssprop --war-spinner-size - Width and height of the drawing.
 * @cssprop --war-spinner-color - Colour of the moving part.
 * @cssprop --war-spinner-track - Colour of the ring track.
 * @cssprop --war-spinner-duration - Duration of one cycle (default 1s).
 */
export class WarSpinner extends WarElement {
  static override properties = {
    type: { reflect: true },
    size: { reflect: true },
    label: {},
    spinning: {
      reflect: true,
      converter: {
        fromAttribute: (value: string | null) => value !== 'false',
        toAttribute: (value: unknown) => (value ? '' : 'false'),
      },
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
        gap: var(--war-space-xs);
        vertical-align: middle;
        color: var(--war-spinner-color, var(--war-color-primary));
        --war-spinner-size: 2rem;
        --war-spinner-duration: 1s;
      }
      :host([size='xs']) {
        --war-spinner-size: 1rem;
      }
      :host([size='sm']) {
        --war-spinner-size: 1.5rem;
      }
      :host([size='lg']) {
        --war-spinner-size: 3rem;
      }
      :host([size='xl']) {
        --war-spinner-size: 4rem;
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

  constructor() {
    super();
    this.type = 'ring';
    this.size = 'md';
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
    if (changed.has('size')) this.size = enumOr(this.size, WAR_SIZES, 'md');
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
    const vars = styleMap({
      '--war-spinner-play-state': this.spinning ? 'running' : 'paused',
      '--war-spinner-transition': ms(this.resolvedTransition),
      '--war-spinner-arc': String(arc / 3.6),
    });
    return html`<span part="base" class="stage" style=${vars}
        >${this.renderDrawing(kind)}${this.renderArtwork()}${position ===
        'center'
          ? label
          : nothing}</span
      >${position === 'outside' ? label : nothing}${this.isProgress
        ? nothing
        : html`<span part="label" class="sr-only">${this.label}</span>`}`;
  }
}

defineWarElement('spinner', WarSpinner);
