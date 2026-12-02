import { css, html, type CSSResultGroup, type PropertyValues } from 'lit';
import { styleMap } from 'lit/directives/style-map.js';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import { clamp, enumOr } from '../../base/variants.js';

const ORIENTATIONS = ['horizontal', 'vertical'] as const;
const LINE_STYLES = ['solid', 'dashed', 'dotted', 'double'] as const;
const INSETS = ['none', 'start', 'both'] as const;
const SPACINGS = ['none', 'xs', 'sm', 'md', 'lg', 'xl'] as const;
const THICKNESS_TOKENS = { thin: 1, medium: 2, thick: 4 } as const;
const MAX_THICKNESS = 64;

export type WarDividerOrientation = (typeof ORIENTATIONS)[number];
export type WarDividerLineStyle = (typeof LINE_STYLES)[number];
export type WarDividerGradient = 'none' | 'fade' | 'fade-start' | 'fade-end';
export type WarDividerInset = (typeof INSETS)[number];
export type WarDividerSpacing = (typeof SPACINGS)[number];
export type WarDividerCap = 'butt' | 'round';
export type WarDividerPattern = 'none' | 'wavy' | 'zigzag';
export type WarDividerAlign = 'start' | 'center' | 'end';

/** Parses `thin | medium | thick` or a non-negative number with optional `px`; returns CSS or undefined. */
export function parseThickness(value: unknown): string | undefined {
  if (typeof value !== 'string') return undefined;
  const text = value.trim();
  if (text in THICKNESS_TOKENS)
    return `calc(var(--war-border-width) * ${THICKNESS_TOKENS[text as keyof typeof THICKNESS_TOKENS]})`;
  const match = /^(\d+(?:\.\d+)?)(?:px)?$/.exec(text);
  if (!match) return undefined;
  return `${clamp(Number(match[1]), 0, MAX_THICKNESS)}px`;
}

/** Parses a length such as `120`, `120px`, `50%`, `8rem`; returns CSS or undefined. */
export function parseLength(value: unknown): string | undefined {
  if (typeof value !== 'string') return undefined;
  const match = /^(\d+(?:\.\d+)?)(px|%|rem|em)?$/.exec(value.trim());
  if (!match) return undefined;
  const amount = Number(match[1]);
  const unit = match[2] ?? 'px';
  return `${unit === '%' ? clamp(amount, 0, 100) : amount}${unit}`;
}

/**
 * Line that separates content, horizontal or vertical.
 * @tag war-divider
 * @attr {WarDividerOrientation} orientation - `horizontal | vertical`; invalid values fall back to `horizontal`.
 * @attr {WarDividerLineStyle} line-style - `solid | dashed | dotted | double`; invalid values fall back to `solid`.
 * @attr {string} thickness - `thin | medium | thick` or pixels (`3`, `3px`); invalid values are ignored.
 * @attr {string} length - Fixed or percent length (`120px`, `50%`); invalid values are ignored.
 * @attr {WarDividerAlign} align - Placement of a shorter line: `start | center | end`.
 * @attr {string} tone - Colour role from the shared vocabulary; defaults to a subtle border colour.
 * @attr {number} opacity - Line opacity from 0 to 1; invalid values are ignored.
 * @attr {WarDividerGradient} gradient - `none | fade | fade-start | fade-end`.
 * @attr {WarDividerInset} inset - `none | start | both`; indents the line from the inline start or both sides.
 * @attr {WarDividerSpacing} spacing - Space around the line: `none | xs | sm | md | lg | xl`.
 * @attr {WarDividerCap} cap - `butt | round`.
 * @attr {WarDividerPattern} pattern - `none | wavy | zigzag`.
 * @attr {boolean} hairline - One device pixel, crisp at any density.
 * @attr {boolean} draw-in - Draws the line in when it enters the viewport; instant under reduced motion.
 * @csspart line - The drawn line.
 * @cssprop --war-divider-color - Custom line colour.
 * @cssprop --war-divider-duration - Draw-in duration.
 */
export class WarDivider extends WarElement {
  static override properties = {
    orientation: { reflect: true },
    lineStyle: { attribute: 'line-style', reflect: true },
    thickness: { reflect: true },
    length: { reflect: true },
    align: { reflect: true },
    tone: { reflect: true },
    opacity: { reflect: true },
    gradient: { reflect: true },
    inset: { reflect: true },
    spacing: { reflect: true },
    cap: { reflect: true },
    pattern: { reflect: true },
    hairline: { type: Boolean, reflect: true },
    drawIn: { type: Boolean, attribute: 'draw-in', reflect: true },
    drawn: { state: true },
    pixelRatio: { state: true },
  };

  static override styles: CSSResultGroup = [
    WarElement.styles,
    css`
      :host {
        display: block;
        --war-divider-line: var(
          --war-divider-color,
          var(--war-color-border-subtle)
        );
        --war-divider-size: var(--war-border-width);
        margin-block: var(--war-divider-gap, 0);
        padding-inline: var(--war-divider-inset-start, 0)
          var(--war-divider-inset-end, 0);
      }
      :host([orientation='vertical']) {
        display: inline-flex;
        align-self: stretch;
        min-block-size: 1em;
        margin-block: 0;
        margin-inline: var(--war-divider-gap, 0);
        padding-inline: 0;
        padding-block: var(--war-divider-inset-start, 0)
          var(--war-divider-inset-end, 0);
      }
      :host([tone='primary']) {
        --war-divider-line: var(--war-divider-color, var(--war-color-primary));
      }
      :host([tone='success']) {
        --war-divider-line: var(--war-divider-color, var(--war-color-success));
      }
      :host([tone='warning']) {
        --war-divider-line: var(--war-divider-color, var(--war-color-warning));
      }
      :host([tone='danger']) {
        --war-divider-line: var(--war-divider-color, var(--war-color-danger));
      }
      :host([tone='info']) {
        --war-divider-line: var(--war-divider-color, var(--war-color-info));
      }
      :host([tone='neutral']) {
        --war-divider-line: var(
          --war-divider-color,
          var(--war-color-border-subtle)
        );
      }
      [part='line'] {
        inline-size: var(--war-divider-length, 100%);
        margin-inline: var(--war-divider-align-start, auto)
          var(--war-divider-align-end, auto);
        border: 0;
        border-block-start: var(--war-divider-size)
          var(--war-divider-style, solid) var(--war-divider-line);
        opacity: var(--war-divider-opacity, 1);
      }
      :host([line-style='double']) [part='line'] {
        border-block-start-width: calc(var(--war-divider-size) * 3);
      }
      :host([orientation='vertical']) [part='line'] {
        inline-size: 0;
        block-size: var(--war-divider-length, 100%);
        margin: var(--war-divider-align-start, auto) 0
          var(--war-divider-align-end, auto);
        border-block-start: 0;
        border-inline-start: var(--war-divider-size)
          var(--war-divider-style, solid) var(--war-divider-line);
      }
      :host([orientation='vertical'][line-style='double']) [part='line'] {
        border-inline-start-width: calc(var(--war-divider-size) * 3);
      }
      :host([align='start']) {
        --war-divider-align-start: 0;
        --war-divider-align-end: auto;
      }
      :host([align='end']) {
        --war-divider-align-start: auto;
        --war-divider-align-end: 0;
      }
      :host([gradient='fade']) [part='line'] {
        mask-image: linear-gradient(
          to right,
          transparent,
          var(--war-color-on-surface) 25%,
          var(--war-color-on-surface) 75%,
          transparent
        );
      }
      :host([gradient='fade-start']) [part='line'] {
        mask-image: linear-gradient(
          to right,
          transparent,
          var(--war-color-on-surface) 60%
        );
      }
      :host([gradient='fade-end']) [part='line'] {
        mask-image: linear-gradient(
          to right,
          var(--war-color-on-surface) 40%,
          transparent
        );
      }
      :host([gradient][orientation='vertical']) [part='line'] {
        mask-image: linear-gradient(
          to bottom,
          transparent,
          var(--war-color-on-surface) 25%,
          var(--war-color-on-surface) 75%,
          transparent
        );
      }
      :host([gradient='fade-start'][orientation='vertical']) [part='line'] {
        mask-image: linear-gradient(
          to bottom,
          transparent,
          var(--war-color-on-surface) 60%
        );
      }
      :host([gradient='fade-end'][orientation='vertical']) [part='line'] {
        mask-image: linear-gradient(
          to bottom,
          var(--war-color-on-surface) 40%,
          transparent
        );
      }
      :host([cap='round']) [part='line'] {
        border-radius: var(--war-radius-full);
      }
      :host([pattern='wavy']) [part='line'],
      :host([pattern='zigzag']) [part='line'] {
        border: 0;
        block-size: calc(var(--war-divider-size) * 6);
        background-color: transparent;
        background-size: calc(var(--war-divider-size) * 12) 100%;
        background-repeat: repeat-x;
      }
      :host([pattern='wavy']) [part='line'] {
        background-image: radial-gradient(
          circle at 50% 100%,
          transparent calc(50% - var(--war-divider-size)),
          var(--war-divider-line) calc(50% - var(--war-divider-size)) 50%,
          transparent 50%
        );
      }
      :host([pattern='zigzag']) [part='line'] {
        background-image:
          linear-gradient(135deg, var(--war-divider-line) 25%, transparent 25%),
          linear-gradient(225deg, var(--war-divider-line) 25%, transparent 25%);
      }
      :host([draw-in]) [part='line'] {
        clip-path: inset(0 100% 0 0);
        transition: clip-path
          var(--war-divider-duration, var(--war-duration-slow)) ease-out;
      }
      :host([draw-in][orientation='vertical']) [part='line'] {
        clip-path: inset(0 0 100% 0);
      }
      :host([draw-in][data-drawn]) [part='line'] {
        clip-path: inset(0);
      }
      @media (prefers-reduced-motion: reduce) {
        :host([draw-in]) [part='line'] {
          clip-path: none;
          transition: none;
        }
      }
      @media (forced-colors: active) {
        [part='line'] {
          border-color: CanvasText;
        }
      }
      @media print {
        :host([draw-in]) [part='line'] {
          clip-path: none;
        }
      }
    `,
  ];

  declare orientation: string;
  declare lineStyle: string;
  declare thickness: string | undefined;
  declare length: string | undefined;
  declare align: string;
  declare tone: string | undefined;
  declare opacity: string | undefined;
  declare gradient: string;
  declare inset: string;
  declare spacing: string;
  declare cap: string;
  declare pattern: string;
  declare hairline: boolean;
  declare drawIn: boolean;
  declare drawn: boolean;
  declare pixelRatio: number;
  private observer: IntersectionObserver | undefined;

  constructor() {
    super();
    this.orientation = 'horizontal';
    this.lineStyle = 'solid';
    this.align = 'center';
    this.gradient = 'none';
    this.inset = 'none';
    this.spacing = 'none';
    this.cap = 'butt';
    this.pattern = 'none';
    this.hairline = false;
    this.drawIn = false;
    this.drawn = false;
    this.pixelRatio = 1;
  }

  override connectedCallback(): void {
    super.connectedCallback();
    if (!this.hasAttribute('role')) this.setAttribute('role', 'separator');
    this.pixelRatio = this.ownerDocument.defaultView?.devicePixelRatio || 1;
    this.disposables.add(() => this.stopObserving());
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    for (const dispose of this.disposables) dispose();
    this.disposables.clear();
  }

  /** Orientation after validation. */
  get resolvedOrientation(): WarDividerOrientation {
    return enumOr(this.orientation, ORIENTATIONS, 'horizontal');
  }

  protected override willUpdate(changed: PropertyValues<this>): void {
    if (changed.has('orientation')) {
      this.setAttribute('aria-orientation', this.resolvedOrientation);
    }
  }

  protected override updated(changed: PropertyValues<this>): void {
    if (changed.has('drawIn')) {
      this.stopObserving();
      this.toggleAttribute('data-drawn', false);
      if (!this.drawIn) return;
      const Observer = this.ownerDocument.defaultView?.IntersectionObserver;
      if (!Observer) {
        this.toggleAttribute('data-drawn', true);
        return;
      }
      this.observer = new Observer((entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          this.toggleAttribute('data-drawn', true);
          this.stopObserving();
        }
      });
      this.observer.observe(this);
    }
  }

  private stopObserving(): void {
    this.observer?.disconnect();
    this.observer = undefined;
  }

  private get lineStyles(): Record<string, string> {
    const vars: Record<string, string> = {};
    const style = enumOr(this.lineStyle, LINE_STYLES, 'solid');
    vars['--war-divider-style'] = style;
    const thickness = this.hairline
      ? `${1 / this.pixelRatio}px`
      : parseThickness(this.thickness);
    if (thickness) vars['--war-divider-size'] = thickness;
    const length = parseLength(this.length);
    if (length) vars['--war-divider-length'] = length;
    const opacity =
      this.opacity === undefined || this.opacity === ''
        ? NaN
        : Number(this.opacity);
    if (Number.isFinite(opacity))
      vars['--war-divider-opacity'] = String(clamp(opacity, 0, 1));
    return vars;
  }

  protected override render() {
    const spacing = enumOr(this.spacing, SPACINGS, 'none');
    const inset = enumOr(this.inset, INSETS, 'none');
    const gap = spacing === 'none' ? '0' : `var(--war-space-${spacing})`;
    const hostVars: Record<string, string> = { '--war-divider-gap': gap };
    if (inset !== 'none') {
      hostVars['--war-divider-inset-start'] = 'var(--war-space-xl)';
      if (inset === 'both')
        hostVars['--war-divider-inset-end'] = 'var(--war-space-xl)';
    }
    for (const [name, value] of Object.entries(hostVars))
      this.style.setProperty(name, value);
    if (inset === 'none') {
      this.style.removeProperty('--war-divider-inset-start');
      this.style.removeProperty('--war-divider-inset-end');
    } else if (inset === 'start') {
      this.style.removeProperty('--war-divider-inset-end');
    }
    return html`<div part="line" style=${styleMap(this.lineStyles)}></div>`;
  }
}

defineWarElement('divider', WarDivider);
