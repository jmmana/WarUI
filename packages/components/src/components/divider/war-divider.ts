import {
  css,
  html,
  nothing,
  unsafeCSS,
  type CSSResultGroup,
  type PropertyValues,
} from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { styleMap } from 'lit/directives/style-map.js';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import { WAR_TONES, clamp, enumOr, type WarTone } from '../../base/variants.js';

const ORIENTATIONS = ['horizontal', 'vertical'] as const;
const LINE_STYLES = ['solid', 'dashed', 'dotted', 'double'] as const;
const GRADIENTS = ['none', 'fade', 'fade-start', 'fade-end'] as const;
const INSETS = ['none', 'start', 'both'] as const;
const INSET_SIZES = ['xs', 'sm', 'md', 'lg', 'xl'] as const;
const SPACINGS = ['none', 'xs', 'sm', 'md', 'lg', 'xl'] as const;
const CAPS = ['none', 'round', 'dot'] as const;
const PATTERNS = ['none', 'wavy', 'zigzag', 'dots', 'ornament'] as const;
const ALIGNS = ['start', 'center', 'end'] as const;
const COLORS = ['default', ...WAR_TONES, 'transparent'] as const;
const THICKNESS_TOKENS = { thin: 1, medium: 2, thick: 4 } as const;
const MAX_THICKNESS_PX = 64;

export type WarDividerOrientation = (typeof ORIENTATIONS)[number];
export type WarDividerLineStyle = (typeof LINE_STYLES)[number];
export type WarDividerGradient = (typeof GRADIENTS)[number];
export type WarDividerInset = (typeof INSETS)[number];
export type WarDividerInsetSize = (typeof INSET_SIZES)[number];
export type WarDividerSpacing = (typeof SPACINGS)[number];
export type WarDividerCap = (typeof CAPS)[number];
export type WarDividerPattern = (typeof PATTERNS)[number];
export type WarDividerAlign = (typeof ALIGNS)[number];
export type WarDividerColor = 'default' | WarTone | 'transparent';

const spaceToken = (size: string): string =>
  size === 'none' ? '0' : `var(--war-space-${size})`;

const generatedStyles = unsafeCSS(
  [
    ...SPACINGS.map(
      (size) => `:host([spacing='${size}']) { --_space: ${spaceToken(size)}; }`,
    ),
    ...INSET_SIZES.map(
      (size) =>
        `:host([inset-size='${size}']) { --_inset: ${spaceToken(size)}; }`,
    ),
    ...WAR_TONES.map(
      (tone) =>
        `:host([color='${tone}']) { --_color: var(--war-color-${tone}); }`,
    ),
  ].join('\n'),
);

/** Trimmed text of a string or number, otherwise `undefined`. */
function scalar(value: unknown): string | undefined {
  if (typeof value !== 'string' && typeof value !== 'number') return undefined;
  const text = String(value).trim();
  return text === '' ? undefined : text;
}

/**
 * Parses a thickness: a token (`thin | medium | thick`, multiples of
 * `--war-border-width`) or a pixel value (`3`, `3px`, clamped to 0–64).
 * Anything else returns `undefined`.
 */
function parseThickness(value: unknown): string | undefined {
  const text = scalar(value);
  if (text === undefined) return undefined;
  if (text in THICKNESS_TOKENS) {
    const times = THICKNESS_TOKENS[text as keyof typeof THICKNESS_TOKENS];
    return `calc(var(--war-border-width) * ${times})`;
  }
  const match = /^(\d+(?:\.\d+)?)(?:px)?$/.exec(text);
  if (!match) return undefined;
  return `${clamp(Number(match[1]), 0, MAX_THICKNESS_PX)}px`;
}

/**
 * Parses a length: pixels (`120`, `120px`) or a percentage (`50%`, clamped to
 * 0–100). Anything else returns `undefined` (the line fills its container).
 */
function parseLength(value: unknown): string | undefined {
  const text = scalar(value);
  if (text === undefined) return undefined;
  const match = /^(\d+(?:\.\d+)?)(px|%)?$/.exec(text);
  if (!match) return undefined;
  const amount = Number(match[1]);
  return match[2] === '%' ? `${clamp(amount, 0, 100)}%` : `${amount}px`;
}

/**
 * Line that separates content, horizontal or vertical.
 * @tag war-divider
 * @attr {WarDividerOrientation} orientation - `horizontal | vertical`. Invalid values fall back to `horizontal`.
 * @attr {WarDividerLineStyle} line-style - `solid | dashed | dotted | double`. Invalid values fall back to `solid`.
 * @attr {string} thickness - `thin | medium | thick` (multiples of `--war-border-width`) or pixels (`3`, `3px`, max 64). Invalid values use the default thickness.
 * @attr {string} length - Fixed (`120px`) or percent (`50%`) length. Invalid values fill the container.
 * @attr {WarDividerAlign} align - Position of a shorter line: `start | center | end`. Invalid values fall back to `start`.
 * @attr {WarDividerColor} color - `default`, a tone name or `transparent`. Invalid values fall back to `default`.
 * @attr {number} opacity - Line opacity from 0 to 1. Invalid values fall back to 1.
 * @attr {WarDividerGradient} gradient - `none | fade | fade-start | fade-end`. Invalid values fall back to `none`.
 * @attr {WarDividerInset} inset - Indent the line from `start` or `both` sides. Invalid values fall back to `none`.
 * @attr {WarDividerInsetSize} inset-size - Space token of the inset (`xs | sm | md | lg | xl`). Invalid values fall back to `xl`.
 * @attr {WarDividerSpacing} spacing - Space token around the line (`none | xs | sm | md | lg | xl`). It is padding, so it never collapses. Invalid values fall back to `sm`.
 * @attr {WarDividerCap} cap - End shape: `none | round | dot`. `round` applies to solid lines. Invalid values fall back to `none`.
 * @attr {WarDividerPattern} pattern - Horizontal pattern: `none | wavy | zigzag | dots | ornament`. Invalid values fall back to `none`.
 * @attr {boolean} hairline - Draw a line one device pixel wide.
 * @attr {boolean} animate - Draw the line in when it enters view. Instant under reduced motion. The property is `animated` because `animate` is a native `Element` method.
 * @attr {boolean} decorative - Hide the divider from assistive technology.
 * @attr {string} label - Accessible name of a meaningful divider.
 * @fires {CustomEvent<{}>} war-draw - The drawing animation started.
 * @csspart base - The line.
 * @cssprop --war-divider-duration - Duration of the drawing animation (defaults to `--war-duration-slow`).
 */
export class WarDivider extends WarElement {
  static override properties = {
    orientation: { reflect: true },
    lineStyle: { attribute: 'line-style', reflect: true },
    thickness: { reflect: true },
    length: { reflect: true },
    align: { reflect: true },
    color: { reflect: true },
    opacity: { type: Number, reflect: true },
    gradient: { reflect: true },
    inset: { reflect: true },
    insetSize: { attribute: 'inset-size', reflect: true },
    spacing: { reflect: true },
    cap: { reflect: true },
    pattern: { reflect: true },
    hairline: { type: Boolean, reflect: true },
    animated: { type: Boolean, attribute: 'animate', reflect: true },
    decorative: { type: Boolean, reflect: true },
    label: { reflect: true },
    drawn: { state: true },
  };

  static override styles: CSSResultGroup = [
    WarElement.styles,
    css`
      :host {
        --_space: var(--war-space-sm);
        --_inset: var(--war-space-xl);
        --_color: var(--war-color-border);
        --_hairline: 1px;
        --_dir: to right;
        display: block;
        padding-block: var(--_space);
      }
      :host(:dir(rtl)) {
        --_dir: to left;
      }
      :host([orientation='vertical']) {
        --_dir: to bottom;
        display: flex;
        flex-direction: column;
        align-self: stretch;
        min-block-size: 1em;
        padding-block: 0;
        padding-inline: var(--_space);
      }
      :host([inset='start']) {
        padding-inline-start: var(--_inset);
      }
      :host([inset='both']) {
        padding-inline: var(--_inset);
      }
      :host([orientation='vertical'][inset='start']) {
        padding-inline: var(--_space);
        padding-block-start: var(--_inset);
      }
      :host([orientation='vertical'][inset='both']) {
        padding-inline: var(--_space);
        padding-block: var(--_inset);
      }
      :host([orientation='vertical'][align='center']) {
        justify-content: center;
      }
      :host([orientation='vertical'][align='end']) {
        justify-content: flex-end;
      }
      :host([color='transparent']) {
        --_color: transparent;
      }
      @media (min-resolution: 2dppx) {
        :host {
          --_hairline: 0.5px;
        }
      }
      @media (min-resolution: 3dppx) {
        :host {
          --_hairline: 0.34px;
        }
      }
      ${generatedStyles}
      [part='base'] {
        display: block;
        position: relative;
        max-inline-size: 100%;
        color: var(--_color);
        border-block-start: var(--_t, var(--war-border-width)) var(--_style, solid)
          currentColor;
        border-inline: 0;
        border-block-end: 0;
        margin-inline: 0 auto;
        print-color-adjust: exact;
      }
      :host([align='center']) [part='base'] {
        margin-inline: auto;
      }
      :host([align='end']) [part='base'] {
        margin-inline: auto 0;
      }
      :host([orientation='vertical']) [part='base'] {
        border-block-start: 0;
        border-inline-start: var(--_t, var(--war-border-width))
          var(--_style, solid) currentColor;
        margin-inline: 0;
        flex: 1 1 auto;
        inline-size: 0;
      }
      :host([orientation='vertical'][length]) [part='base'] {
        flex: 0 0 auto;
        max-inline-size: none;
        max-block-size: 100%;
      }
      [part='base'][data-zero] {
        border-style: none;
      }
      [part='base'][data-gradient] {
        mask-image: linear-gradient(
          var(--_dir),
          var(--_from, currentColor),
          currentColor 35%,
          currentColor 65%,
          var(--_to, currentColor)
        );
      }
      [part='base'][data-gradient='fade'] {
        --_from: transparent;
        --_to: transparent;
      }
      [part='base'][data-gradient='fade-start'] {
        --_from: transparent;
      }
      [part='base'][data-gradient='fade-end'] {
        --_to: transparent;
      }
      [part='base'][data-cap='round'][data-solid] {
        border: 0;
        background: currentColor;
        border-radius: var(--war-radius-full);
        block-size: var(--_t, var(--war-border-width));
      }
      :host([orientation='vertical']) [part='base'][data-cap='round'][data-solid] {
        block-size: auto;
        inline-size: var(--_t, var(--war-border-width));
      }
      [part='base'][data-cap='dot']::before,
      [part='base'][data-cap='dot']::after {
        content: '';
        position: absolute;
        inline-size: calc(var(--_t, var(--war-border-width)) * 3);
        block-size: calc(var(--_t, var(--war-border-width)) * 3);
        border-radius: var(--war-radius-full);
        background: currentColor;
        inset-block-start: calc(var(--_t, var(--war-border-width)) * -1);
      }
      [part='base'][data-cap='dot']::before {
        inset-inline-start: 0;
      }
      [part='base'][data-cap='dot']::after {
        inset-inline-end: 0;
      }
      :host([orientation='vertical']) [part='base'][data-cap='dot']::before,
      :host([orientation='vertical']) [part='base'][data-cap='dot']::after {
        inset-block-start: auto;
        inset-inline: calc(var(--_t, var(--war-border-width)) * -1) auto;
      }
      :host([orientation='vertical']) [part='base'][data-cap='dot']::before {
        inset-block-start: 0;
      }
      :host([orientation='vertical']) [part='base'][data-cap='dot']::after {
        inset-block-end: 0;
      }
      :host(:not([orientation='vertical'])) [part='base'][data-pattern] {
        border: 0;
        block-size: calc(var(--_t, var(--war-border-width)) * 4);
        mask-image: none;
      }
      [part='base'][data-pattern='wavy'] {
        overflow: hidden;
        white-space: pre;
        line-height: 0;
        font-size: calc(var(--_t, var(--war-border-width)) * 4);
        text-decoration: underline wavy currentColor;
        text-decoration-thickness: var(--_t, var(--war-border-width));
      }
      [part='base'][data-pattern='wavy']::before {
        content: '\\2003\\2003\\2003\\2003\\2003\\2003\\2003\\2003\\2003\\2003\\2003\\2003\\2003\\2003\\2003\\2003\\2003\\2003\\2003\\2003\\2003\\2003\\2003\\2003\\2003\\2003\\2003\\2003\\2003\\2003\\2003\\2003\\2003\\2003\\2003\\2003\\2003\\2003\\2003\\2003';
      }
      [part='base'][data-pattern='zigzag'] {
        background:
          linear-gradient(135deg, currentColor 25%, transparent 25%) 0 0 /
            calc(var(--_t, var(--war-border-width)) * 4) 100%,
          linear-gradient(225deg, currentColor 25%, transparent 25%) 0 0 /
            calc(var(--_t, var(--war-border-width)) * 4) 100%;
      }
      [part='base'][data-pattern='dots'] {
        background: radial-gradient(
            circle,
            currentColor 35%,
            transparent 40%
          )
          0 0 / calc(var(--_t, var(--war-border-width)) * 4) 100% repeat-x;
      }
      :host(:not([orientation='vertical'])) [part='base'][data-pattern='ornament'] {
        display: flex;
        align-items: center;
        gap: var(--war-space-sm);
        block-size: auto;
        line-height: 1;
      }
      [part='base'][data-pattern='ornament']::before,
      [part='base'][data-pattern='ornament']::after {
        content: '';
        flex: 1;
        border-block-start: var(--_t, var(--war-border-width)) solid currentColor;
      }
      [part='base'][data-pattern='ornament'] > span {
        font-size: var(--war-font-size-md);
      }
      [part='base'][data-animate] {
        transition: transform var(--war-divider-duration, var(--war-duration-slow))
          var(--war-easing-enter);
        transform-origin: left center;
      }
      :host(:dir(rtl)) [part='base'][data-animate] {
        transform-origin: right center;
      }
      :host([orientation='vertical']) [part='base'][data-animate] {
        transform-origin: center top;
      }
      [part='base'][data-animate][data-drawn='false'] {
        transform: scaleX(0);
      }
      :host([orientation='vertical']) [part='base'][data-animate][data-drawn='false'] {
        transform: scaleY(0);
      }
      @media (prefers-reduced-motion: reduce) {
        [part='base'][data-animate] {
          transition: none;
        }
        [part='base'][data-animate][data-drawn='false'] {
          transform: none;
        }
      }
      @media print {
        [part='base'][data-animate][data-drawn='false'] {
          transform: none;
        }
      }
      @media (forced-colors: active) {
        [part='base'] {
          color: CanvasText;
          forced-color-adjust: none;
        }
      }
    `,
  ];

  declare orientation: WarDividerOrientation;
  declare lineStyle: WarDividerLineStyle;
  declare thickness: string | number | undefined;
  declare length: string | number | undefined;
  declare align: WarDividerAlign;
  declare color: WarDividerColor;
  declare opacity: number;
  declare gradient: WarDividerGradient;
  declare inset: WarDividerInset;
  declare insetSize: WarDividerInsetSize;
  declare spacing: WarDividerSpacing;
  declare cap: WarDividerCap;
  declare pattern: WarDividerPattern;
  declare hairline: boolean;
  declare animated: boolean;
  declare decorative: boolean;
  declare label: string;
  declare private drawn: boolean;
  private observer: IntersectionObserver | undefined;

  constructor() {
    super();
    this.orientation = 'horizontal';
    this.lineStyle = 'solid';
    this.align = 'start';
    this.color = 'default';
    this.opacity = 1;
    this.gradient = 'none';
    this.inset = 'none';
    this.insetSize = 'xl';
    this.spacing = 'sm';
    this.cap = 'none';
    this.pattern = 'none';
    this.hairline = false;
    this.animated = false;
    this.decorative = false;
    this.label = '';
    this.drawn = true;
  }

  override connectedCallback(): void {
    super.connectedCallback();
    if (this.hasUpdated && this.animated && !this.drawn) this.observe();
  }

  override disconnectedCallback(): void {
    this.stopObserving();
    super.disconnectedCallback();
  }

  protected override willUpdate(changed: PropertyValues<this>): void {
    if (changed.has('orientation'))
      this.orientation = enumOr(this.orientation, ORIENTATIONS, 'horizontal');
    if (changed.has('lineStyle'))
      this.lineStyle = enumOr(this.lineStyle, LINE_STYLES, 'solid');
    if (changed.has('align')) this.align = enumOr(this.align, ALIGNS, 'start');
    if (changed.has('color')) this.color = enumOr(this.color, COLORS, 'default');
    if (changed.has('opacity')) this.opacity = clamp(this.opacity, 0, 1, 1);
    if (changed.has('gradient'))
      this.gradient = enumOr(this.gradient, GRADIENTS, 'none');
    if (changed.has('inset')) this.inset = enumOr(this.inset, INSETS, 'none');
    if (changed.has('insetSize'))
      this.insetSize = enumOr(this.insetSize, INSET_SIZES, 'xl');
    if (changed.has('spacing'))
      this.spacing = enumOr(this.spacing, SPACINGS, 'sm');
    if (changed.has('cap')) this.cap = enumOr(this.cap, CAPS, 'none');
    if (changed.has('pattern'))
      this.pattern = enumOr(this.pattern, PATTERNS, 'none');
    if (changed.has('animated')) {
      this.drawn = !this.animated || this.instant();
    }
  }

  protected override updated(changed: PropertyValues<this>): void {
    if (!changed.has('animated')) return;
    this.stopObserving();
    if (this.animated && !this.drawn) this.observe();
  }

  private instant(): boolean {
    const view = this.ownerDocument.defaultView;
    return (
      typeof view?.IntersectionObserver !== 'function' ||
      view.matchMedia?.('(prefers-reduced-motion: reduce)').matches === true
    );
  }

  private observe(): void {
    const view = this.ownerDocument.defaultView;
    if (!view || typeof view.IntersectionObserver !== 'function') {
      this.drawn = true;
      return;
    }
    this.observer = new view.IntersectionObserver((entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      this.stopObserving();
      this.drawn = true;
      this.emit('draw', {});
    });
    this.observer.observe(this);
  }

  private stopObserving(): void {
    this.observer?.disconnect();
    this.observer = undefined;
  }

  override render() {
    const vertical = this.orientation === 'vertical';
    const base = this.hairline
      ? 'var(--_hairline)'
      : parseThickness(this.thickness);
    const double = this.lineStyle === 'double';
    // A double line needs at least three border widths to show both strokes.
    const thickness = double
      ? `max(${base ?? 'var(--war-border-width)'}, calc(var(--war-border-width) * 3))`
      : base;
    const length = parseLength(this.length);
    const solid = this.lineStyle === 'solid';
    const pattern = !vertical && this.pattern !== 'none' ? this.pattern : undefined;
    const style: Record<string, string | undefined> = {
      '--_style': this.lineStyle,
      '--_t': thickness,
      opacity: this.opacity === 1 ? undefined : String(this.opacity),
      [vertical ? 'block-size' : 'inline-size']: length,
    };
    const zero = base === '0px' && !double;
    const label = this.label.trim() || undefined;
    return html`<div
      part="base"
      role=${this.decorative ? 'none' : 'separator'}
      aria-orientation=${ifDefined(
        !this.decorative && vertical ? 'vertical' : undefined,
      )}
      aria-label=${ifDefined(this.decorative ? undefined : label)}
      ?data-zero=${zero}
      ?data-solid=${solid}
      data-gradient=${ifDefined(this.gradient === 'none' ? undefined : this.gradient)}
      data-cap=${ifDefined(this.cap === 'none' ? undefined : this.cap)}
      data-pattern=${ifDefined(pattern)}
      ?data-animate=${this.animated}
      data-drawn=${ifDefined(this.animated ? String(this.drawn) : undefined)}
      style=${styleMap(style)}
    >
      ${pattern === 'ornament'
        ? html`<span aria-hidden="true">◆</span>`
        : nothing}
    </div>`;
  }
}

defineWarElement('divider', WarDivider);
