import { css, html, type CSSResultGroup, type PropertyValues } from 'lit';
import { nothing } from 'lit';
import { styleMap } from 'lit/directives/style-map.js';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import { syncDecorative } from '../../base/decorative.js';
import { LiveRegionController } from '../../controllers/live-region.js';
import { clamp, enumOr } from '../../base/variants.js';

const THEMES = ['light', 'dark', 'high-contrast'] as const;
const DENSITIES = ['compact', 'normal', 'comfortable'] as const;
const ORIENTATIONS = ['horizontal', 'vertical'] as const;
const LINE_STYLES = ['solid', 'dashed', 'dotted', 'double'] as const;
const INSETS = ['none', 'start', 'both'] as const;
const SPACINGS = ['none', 'xs', 'sm', 'md', 'lg', 'xl'] as const;
const THICKNESS_TOKENS = { thin: 1, medium: 2, thick: 4 } as const;
const MAX_THICKNESS = 64;

export interface WarDividerItem {
  label?: string;
  tone?: string;
}
export type WarDividerLabelPosition = 'start' | 'center' | 'end';
export type WarDividerLabelOrientation = 'upright' | 'rotated';
export type WarDividerOffset = 'none' | 'xs' | 'sm' | 'md' | 'lg' | 'xl';
export type WarDividerOrientation = (typeof ORIENTATIONS)[number];
export type WarDividerLineStyle = (typeof LINE_STYLES)[number];
export type WarDividerGradient = 'none' | 'fade' | 'fade-start' | 'fade-end';
export type WarDividerInset = (typeof INSETS)[number];
export type WarDividerSpacing = (typeof SPACINGS)[number];
export type WarDividerCap = 'butt' | 'round';
export type WarDividerPattern = 'none' | 'wavy' | 'zigzag' | 'unread';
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
 * @attr {WarDividerPattern} pattern - `none | wavy | zigzag | unread`; `unread` styles a new-messages marker with the danger tone.
 * @attr {boolean} hairline - One device pixel, crisp at any density.
 * @attr {boolean} draw-in - Draws the line in when it enters the viewport; instant under reduced motion.
 * @attr {string} label - Text label shown on the line; truncates with an ellipsis.
 * @attr {WarDividerLabelPosition} label-position - `start | center | end`; invalid values fall back to `center`.
 * @attr {WarDividerOffset} label-offset - Spacing token between the label and the line start; invalid values are ignored.
 * @attr {boolean} label-background - Surface-coloured label background so the line looks cut.
 * @attr {WarDividerLabelOrientation} label-orientation - `upright | rotated` on vertical dividers.
 * @attr {string} heading - Heading level `1`-`6`; renders the label as a section title.
 * @attr {string} action - Text of an action button; fires `war-divider-action`.
 * @attr {number} count - Counted label, announced politely when it changes.
 * @attr {string} date - ISO date shown as a locale-aware label (`Today`, `Yesterday`).
 * @attr {boolean} collapsible - Label becomes a toggle; exposes `aria-expanded` and fires `war-divider-toggle`.
 * @attr {boolean} expanded - Collapsible state, defaults to true.
 * @attr {number} max-lines - Wraps the label onto at most this many lines (1-6); overflow is exposed in the title.
 * @attr {string} theme - `light | dark | auto | high-contrast`; scopes the theme to this divider (mirrors `data-war-theme`). `auto` and invalid values inherit.
 * @attr {string} density - `compact | normal | comfortable`; scopes the density (mirrors `data-war-density`). Invalid values inherit.
 * @attr {string} size - `sm | md | lg`; scales the label text. Invalid values fall back to `md`.
 * @attr {string} data-state - Reflected state: space separated `empty | labelled | collapsed | expanded`; also exposed as `:state()`.
 * @attr {boolean} decorative - Hides the line from assistive tools (`role=none`, `aria-hidden`). Default false: a labelled or plain divider is exposed as a separator.
 * @attr {string} print-mode - `auto | hide | black`; `hide` omits the line in print, `black` prints it in black.
 * @attr {string} surface - `auto | strong`; `strong` uses the stronger border token for busy surfaces.
 * @attr {boolean} hide-when-empty - Hides the divider when the previous or next sibling is missing or empty.
 * @attr {boolean} loading - Shows a skeleton line and sets `aria-busy`.
 * @fires {CustomEvent<{type:string}>} war-divider-interaction - Plain, telemetry-free report of each toggle or action, after the specific event.
 * @slot tooltip - Text used as the label tooltip.
 * @slot - Rich label content.
 * @slot icon - Icon beside the label.
 * @slot action - Custom action content.
 * @fires {CustomEvent<{}>} war-divider-action - The action button was activated.
 * @fires {CustomEvent<{expanded:boolean}>} war-divider-toggle - The collapsible state changed.
 * @csspart label - Label wrapper.
 * @csspart icon - Icon slot wrapper.
 * @csspart text - Label text.
 * @csspart action - Action button.
 * @csspart toggle - Collapsible toggle button.
 * @csspart line - The drawn line.
 * @cssprop --war-divider-color - Custom line colour.
 * @cssprop --war-divider-duration - Draw-in duration.
 * @cssprop --war-divider-gap - Space around the divider.
 * @cssprop --war-divider-label-gap - Space between label and line.
 * @cssprop --war-divider-label-color - Label colour.
 * @cssprop --war-divider-label-font-size - Label font size.
 * @cssprop --war-divider-label-font-weight - Label font weight.
 * @cssprop --war-divider-label-background - Label background when `label-background` is set.
 * @cssprop --war-divider-label-radius - Label corner radius.
 * @cssprop --war-divider-label-padding - Label inline padding.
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
    hairline: { type: Boolean, reflect: true },
    drawIn: { type: Boolean, attribute: 'draw-in', reflect: true },
    label: { reflect: true },
    labelPosition: { attribute: 'label-position', reflect: true },
    labelOffset: { attribute: 'label-offset', reflect: true },
    decorative: { type: Boolean, reflect: true },
    printMode: { attribute: 'print-mode', reflect: true },
    surface: { reflect: true },
    hideWhenEmpty: {
      type: Boolean,
      attribute: 'hide-when-empty',
      reflect: true,
    },
    pattern: { reflect: true },
    loading: { type: Boolean, reflect: true },
    items: { attribute: false },
    theme: { reflect: true },
    density: { reflect: true },
    size: { reflect: true },
    labelBackground: {
      type: Boolean,
      attribute: 'label-background',
      reflect: true,
    },
    labelOrientation: { attribute: 'label-orientation', reflect: true },
    heading: { reflect: true },
    action: { reflect: true },
    count: { reflect: true },
    date: { reflect: true },
    collapsible: { type: Boolean, reflect: true },
    expanded: { type: Boolean, reflect: true },
    maxLines: { attribute: 'max-lines', reflect: true },
    hasSlotted: { state: true },
    tooltip: { state: true },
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
      :host([data-labelled]) {
        display: flex;
        align-items: center;
        gap: var(--war-divider-label-gap, var(--war-space-sm));
      }
      :host([data-labelled][orientation='vertical']) {
        flex-direction: column;
        display: inline-flex;
      }
      :host([data-labelled]) [part='line'] {
        flex: 1 1 0;
        min-inline-size: 0;
      }
      :host([data-labelled][orientation='vertical']) [part='line'] {
        min-block-size: 0;
        inline-size: 0;
      }
      :host([data-labelled][label-position='start'])
        [part='line']:first-of-type {
        flex: 0 0 var(--war-divider-label-offset, 0);
      }
      :host([data-labelled][label-position='end']) [part='line']:last-of-type {
        flex: 0 0 var(--war-divider-label-offset, 0);
      }
      [part='label'] {
        display: inline-flex;
        align-items: center;
        gap: var(--war-space-xs);
        min-inline-size: 0;
        max-inline-size: 100%;
        color: var(--war-divider-label-color, var(--war-color-on-surface));
        font-size: var(--war-divider-label-font-size, var(--war-font-size-sm));
        font-weight: var(
          --war-divider-label-font-weight,
          var(--war-font-weight-normal)
        );
        font-variant-numeric: tabular-nums;
        border-radius: var(--war-divider-label-radius, var(--war-radius-sm, 0));
        margin: 0;
      }
      :host([size='sm']) [part='label'] {
        --war-divider-label-font-size: var(--war-font-size-xs);
      }
      :host([size='lg']) [part='label'] {
        --war-divider-label-font-size: var(--war-font-size-md);
      }
      :host([data-empty-neighbour]) {
        display: none;
      }
      :host([surface='strong']) {
        --war-divider-line: var(--war-divider-color, var(--war-color-border));
      }
      :host([pattern='unread']) {
        --war-divider-line: var(--war-divider-color, var(--war-color-danger));
        --war-divider-label-color: var(--war-color-danger);
      }
      :host([loading]) [part='line'] {
        opacity: 0.4;
        animation: war-divider-pulse 1.2s ease-in-out infinite;
      }
      @keyframes war-divider-pulse {
        50% {
          opacity: 0.15;
        }
      }
      [part='item'] {
        display: flex;
        align-items: center;
        gap: var(--war-space-sm);
      }
      [part='item'] + [part='item'] {
        margin-block-start: var(--war-space-sm);
      }
      @media (prefers-reduced-motion: reduce) {
        :host([loading]) [part='line'] {
          animation: none;
        }
      }
      @media print {
        :host([print-mode='hide']) {
          display: none;
        }
        :host([print-mode='black']) {
          --war-divider-line: CanvasText;
        }
      }
      @media (forced-colors: active) {
        [part='label'] {
          color: CanvasText;
        }
      }
      [part='label'] .text {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        display: block;
      }
      :host([max-lines]) [part='label'] .text {
        display: -webkit-box;
        -webkit-line-clamp: var(--war-divider-max-lines, 2);
        -webkit-box-orient: vertical;
        white-space: normal;
      }
      :host([label-background]) [part='label'] {
        background: var(
          --war-divider-label-background,
          var(--war-color-surface)
        );
        padding-inline: var(--war-divider-label-padding, var(--war-space-sm));
      }
      :host([label-orientation='rotated'][orientation='vertical'])
        [part='label'] {
        writing-mode: vertical-rl;
      }
      button.toggle,
      button.action {
        font: inherit;
        color: inherit;
        background: none;
        border: 0;
        padding: 0;
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        gap: var(--war-space-xs);
      }
      .chevron {
        transition: transform var(--war-duration-fast);
      }
      :host(:not([expanded])) .chevron {
        transform: rotate(-90deg);
      }
      @media (prefers-reduced-motion: reduce) {
        .chevron {
          transition: none;
        }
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
  declare label: string | undefined;
  declare labelPosition: string;
  declare labelOffset: string | undefined;
  declare decorative: boolean;
  declare printMode: string | undefined;
  declare surface: string | undefined;
  declare hideWhenEmpty: boolean;
  declare loading: boolean;
  declare items: readonly (string | WarDividerItem)[] | undefined;
  declare theme: string | undefined;
  private siblingObserver: MutationObserver | undefined;
  declare density: string | undefined;
  declare size: string | undefined;
  declare labelBackground: boolean;
  private internals: ElementInternals | undefined;
  declare labelOrientation: string;
  declare heading: string | undefined;
  declare action: string | undefined;
  declare count: string | undefined;
  declare date: string | undefined;
  declare collapsible: boolean;
  declare expanded: boolean;
  declare maxLines: string | undefined;
  declare hasSlotted: boolean;
  declare tooltip: string;
  declare drawn: boolean;
  private readonly live = new LiveRegionController(this);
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
    this.labelPosition = 'center';
    this.labelBackground = false;
    this.labelOrientation = 'upright';
    this.collapsible = false;
    this.expanded = true;
    this.decorative = false;
    this.hideWhenEmpty = false;
    this.loading = false;
    this.hasSlotted = false;
    this.tooltip = '';
    this.drawn = false;
    this.pixelRatio = 1;
  }

  override connectedCallback(): void {
    super.connectedCallback();
    try {
      this.internals ??= this.attachInternals();
    } catch {
      this.internals = undefined;
    }
    this.pixelRatio = this.ownerDocument.defaultView?.devicePixelRatio || 1;
    this.disposables.add(() => this.stopObserving());
    this.disposables.add(() => this.siblingObserver?.disconnect());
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

  private get labelText(): string {
    if (this.date) {
      const date = new Date(this.date);
      if (!Number.isNaN(date.getTime())) {
        const locale =
          this.lang || this.ownerDocument.documentElement.lang || undefined;
        const days = Math.round(
          (Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) -
            (() => {
              const now = new Date();
              return Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
            })()) /
            86_400_000,
        );
        if (days >= -1 && days <= 1)
          return new Intl.RelativeTimeFormat(locale, {
            numeric: 'auto',
          }).format(days, 'day');
        return new Intl.DateTimeFormat(locale, { dateStyle: 'medium' }).format(
          date,
        );
      }
    }
    const count =
      this.count === undefined || this.count === '' ? NaN : Number(this.count);
    const base = this.label ?? '';
    if (Number.isFinite(count)) {
      const n = new Intl.NumberFormat(this.lang || undefined).format(
        Math.max(0, count),
      );
      return base ? `${n} ${base}` : n;
    }
    return base;
  }

  /** True when the divider shows any label content. */
  get labelled(): boolean {
    return (
      this.labelText !== '' ||
      this.hasSlotted ||
      Boolean(this.action) ||
      this.querySelector(':scope > [slot="icon"], :scope > [slot="action"]') !==
        null
    );
  }

  private syncScope(
    name: string,
    value: string | undefined,
    allowed: readonly string[],
  ): void {
    const valid = enumOr(value, allowed, undefined);
    if (valid) this.setAttribute(name, valid);
    else this.removeAttribute(name);
  }

  private syncSemantics(): void {
    syncDecorative(this, this.decorative, {
      role: 'separator',
      label: this.label,
    });
    if (!this.decorative)
      this.setAttribute('aria-orientation', this.resolvedOrientation);
    else this.removeAttribute('aria-orientation');
    if (this.loading) this.setAttribute('aria-busy', 'true');
    else this.removeAttribute('aria-busy');
  }

  private neighbourEmpty(node: Element | null): boolean {
    return (
      !node ||
      ((node.textContent ?? '').trim() === '' && node.children.length === 0)
    );
  }

  private evaluateEmpty = (): void => {
    const hide =
      this.hideWhenEmpty &&
      (this.neighbourEmpty(this.previousElementSibling) ||
        this.neighbourEmpty(this.nextElementSibling));
    this.toggleAttribute('data-empty-neighbour', hide);
  };

  private syncEmptyRule(): void {
    this.siblingObserver?.disconnect();
    this.siblingObserver = undefined;
    const parent = this.parentElement;
    if (
      this.hideWhenEmpty &&
      parent &&
      typeof MutationObserver !== 'undefined'
    ) {
      this.siblingObserver = new MutationObserver(this.evaluateEmpty);
      this.siblingObserver.observe(parent, {
        childList: true,
        characterData: true,
        subtree: true,
      });
    }
    this.evaluateEmpty();
  }

  /** Toggles the collapsible state, or sets it when `force` is given. Returns the new state. */
  toggle(force?: boolean): boolean {
    if (!this.collapsible) return this.expanded;
    const next = typeof force === 'boolean' ? force : !this.expanded;
    if (next === this.expanded) return next;
    this.expanded = next;
    this.emit('divider-toggle', { expanded: next });
    this.emit('divider-interaction', { type: 'toggle', expanded: next });
    return next;
  }

  private syncState(): void {
    const states = [this.labelled ? 'labelled' : 'empty'];
    if (this.collapsible) states.push(this.expanded ? 'expanded' : 'collapsed');
    this.setAttribute('data-state', states.join(' '));
    const set = this.internals?.states;
    if (set) {
      try {
        for (const name of ['empty', 'labelled', 'expanded', 'collapsed'])
          if (states.includes(name)) set.add(name);
          else set.delete(name);
      } catch {
        /* :state() unsupported in this environment */
      }
    }
  }

  private onTooltip = (event: Event): void => {
    const slot = event.target as HTMLSlotElement;
    this.tooltip = slot
      .assignedNodes()
      .map((node) => node.textContent ?? '')
      .join('')
      .trim();
  };

  private onSlot = (): void => {
    this.hasSlotted = [...this.childNodes].some(
      (node) =>
        (node instanceof Element &&
          node.slot !== 'icon' &&
          node.slot !== 'action') ||
        (node.nodeType === 3 && (node.textContent ?? '').trim() !== ''),
    );
  };

  private onToggle = (): void => {
    this.toggle();
  };

  private activate = (): void => {
    this.emit('divider-action', {});
    this.emit('divider-interaction', { type: 'action' });
  };

  protected override updated(changed: PropertyValues<this>): void {
    this.toggleAttribute('data-labelled', this.labelled);
    this.syncScope('data-war-theme', this.theme, THEMES);
    this.syncScope('data-war-density', this.density, DENSITIES);
    this.syncState();
    this.syncSemantics();
    this.syncEmptyRule();
    if (changed.has('count') && this.count !== undefined && this.hasUpdated)
      this.live.announce(this.labelText);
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
    const offset = enumOr(this.labelOffset, SPACINGS, undefined);
    if (offset && offset !== 'none')
      this.style.setProperty(
        '--war-divider-label-offset',
        `var(--war-space-${offset})`,
      );
    else this.style.removeProperty('--war-divider-label-offset');
    const lines = clamp(Number(this.maxLines), 1, 6, 0);
    if (this.maxLines && Number.isFinite(Number(this.maxLines)))
      this.style.setProperty('--war-divider-max-lines', String(lines));
    else this.style.removeProperty('--war-divider-max-lines');
    const line = html`<div
      part="line"
      style=${styleMap(this.lineStyles)}
    ></div>`;
    const items = this.items;
    if (items && items.length > 0) {
      return html`${items.map((item) => {
        const entry = typeof item === 'string' ? { label: item } : item;
        return html`<div part="item">
          ${line}${
            entry.label
              ? html`<span part="label">${entry.label}</span>${line}`
              : nothing
          }
        </div>`;
      })}`;
    }
    if (!this.labelled) return line;
    const text = this.labelText;
    const level = enumOr(
      this.heading,
      ['1', '2', '3', '4', '5', '6'] as const,
      undefined,
    );
    const inner = html`<span part="icon"><slot name="icon"></slot></span
      ><slot name="tooltip" hidden @slotchange=${this.onTooltip}></slot
      ><span part="text" class="text" title=${this.tooltip || text || nothing}
        >${text}<slot @slotchange=${this.onSlot}></slot></span
      ><slot name="action"
        >${
          this.action
            ? html`<button
                part="action"
                class="action"
                type="button"
                @click=${this.activate}
              >
                ${this.action}
              </button>`
            : nothing
        }</slot
      >`;
    const content = this.collapsible
      ? html`<button
          part="toggle"
          class="toggle"
          type="button"
          aria-expanded=${String(this.expanded)}
          @click=${this.onToggle}
        >
          <span class="chevron" aria-hidden="true">▾</span>${inner}
        </button>`
      : inner;
    const label = level
      ? html`<div part="label" role="heading" aria-level=${level}>
          ${content}
        </div>`
      : html`<div part="label">${content}</div>`;
    return html`${line}${label}${line}`;
  }
}

defineWarElement('divider', WarDivider);
