import {
  css,
  html,
  nothing,
  type PropertyValues,
  type TemplateResult,
} from 'lit';
import { styleMap } from 'lit/directives/style-map.js';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import { enumOr } from '../../base/variants.js';
import {
  type ResponsiveLines,
  DEFAULT_FADE_MS,
  MAX_COUNT,
  MAX_LINES,
  joinGroup,
  leaveGroup,
  peersOf,
  sanitizeCount,
  parseLineWidths,
  parseResponsiveLines,
  resolveResponsiveLines,
  sanitizeBound,
  sanitizeGap,
  sanitizeLength,
  sanitizeRatio,
  sanitizeMs,
  sharedPhase,
} from './skeleton-loading.js';

const VARIANTS = ['text', 'rect', 'circle', 'card', 'list-item'] as const;
const ANIMATIONS = ['wave', 'pulse', 'none'] as const;

/** Detail of `war-loading-change`. */
export interface WarLoadingChangeDetail {
  loading: boolean;
  previousLoading: boolean;
}

const booleanText = {
  fromAttribute: (value: string | null): boolean =>
    value !== null && value.trim().toLowerCase() !== 'false',
  toAttribute: (value: boolean): string | null => (value ? '' : null),
};

const lineWidthsConverter = {
  fromAttribute: (value: string | null): string[] => parseLineWidths(value),
  toAttribute: (value: string[]): string | null =>
    Array.isArray(value) && value.length ? value.join(',') : null,
};

const responsiveLinesConverter = {
  fromAttribute: (value: string | null) => parseResponsiveLines(value),
};

const trueByDefault = {
  fromAttribute: (value: string | null): boolean =>
    value === null || value.trim().toLowerCase() !== 'false',
  toAttribute: (value: boolean): string => String(value),
};

/**
 * Loading placeholder that stands alone or wraps real content and reveals it when loading ends.
 * @tag war-skeleton
 * @attr {boolean} loading - Shows the placeholders; `loading="false"` reveals the content (default false).
 * @attr {number} min-duration - Milliseconds a shown skeleton stays visible before the content is revealed (default 0).
 * @attr {number} delay - Milliseconds to wait before the placeholders appear; loads that end sooner never show them (default 0).
 * @attr {number} fade-duration - Milliseconds of the content fade-in (default 150); 0 when `animated="false"` or the user prefers reduced motion.
 * @attr {boolean} animated - `animated="false"` turns off the fade and the shimmer (default true).
 * @attr {string} variant - `text | rect | circle | card | list-item` (default `text`).
 * @attr {number} lines - Text lines of `text`, `card` and `list-item` placeholders, 1 to 20 (default 3).
 * @attr {string} width - CSS length of the placeholder; numbers mean pixels.
 * @attr {string} height - CSS length of the placeholder; numbers mean pixels. Also reserved as minimum height of the revealed content.
 * @attr {number} count - Number of repeated placeholder items, 1 to 50 (default 1).
 * @attr {string} last-line-width - Width of the last line when `lines` is above 1 (default `70%`).
 * @attr {string} line-height - CSS length of each text line (default `0.875em`).
 * @attr {string} line-gap - CSS length between text lines (default follows `--war-skeleton-gap`).
 * @attr {string} line-widths - Per-line widths as a JSON array or comma list; lines beyond it use the defaults.
 * @attr {boolean} inline - Renders the placeholder inline with the surrounding text (default false).
 * @attr {string} max-width - Upper bound of the placeholder width; empty, `none` or invalid clears it. The width never exceeds its container.
 * @attr {string} min-width - Lower bound of the placeholder width; empty clears it.
 * @attr {string} max-height - Upper bound of the placeholder height (overflow is clipped); empty or `none` clears it.
 * @attr {string} min-height - Lower bound of the placeholder height; empty clears it.
 * @attr {string} gap - Space between repeated items: `none | sm | md | lg | xl` or a CSS length (default twice `--war-skeleton-gap`).
 * @attr {string} responsive-lines - Breakpoint-aware line counts as JSON, such as `{"base":2,"md":4}`; keys `base | sm | md | lg | xl` (480, 768, 1024 and 1280px of container width). Missing keys fall back to the nearest smaller one, then to `lines`.
 * @attr {string} aspect-ratio - Aspect ratio of `rect` and `card` media such as `16/9`; `none` clears it.
 * @attr {string} animation - `wave | pulse | none` placeholder animation (default `wave`).
 * @attr {boolean} keep-mounted - Keeps the slotted content rendered but inert and invisible while loading, so its local state survives refreshes (default false).
 * @attr {string} group - Skeletons that share a group name load and shimmer together.
 * @fires {CustomEvent<{ loading: boolean; previousLoading: boolean }>} war-loading-change - The `loading` state changed.
 * @slot - Content shown when loading is finished.
 * @slot placeholder - Custom placeholder shapes shown while loading instead of the built-in variant.
 * @csspart placeholder - Container of the placeholder items.
 * @csspart item - One repeated placeholder item.
 * @csspart line - One text line.
 * @csspart media - Image area of a card or the avatar of a list item.
 * @csspart content - Wrapper of the slotted content.
 * @cssprop --war-skeleton-color - Placeholder base color.
 * @cssprop --war-skeleton-highlight - Shimmer highlight color.
 * @cssprop --war-skeleton-radius - Placeholder corner radius.
 * @cssprop --war-skeleton-gap - Space between lines and items.
 * @cssprop --war-skeleton-line-height - Default height of a text line.
 * @cssprop --war-skeleton-line-gap - Default space between text lines.
 */
export class WarSkeleton extends WarElement {
  static override properties = {
    loading: { converter: booleanText, reflect: true },
    minDuration: { type: Number, attribute: 'min-duration', reflect: true },
    delay: { type: Number, reflect: true },
    fadeDuration: { type: Number, attribute: 'fade-duration', reflect: true },
    animated: { converter: trueByDefault },
    variant: { reflect: true },
    lines: { type: Number, reflect: true },
    width: { reflect: true },
    height: { reflect: true },
    count: { type: Number, reflect: true },
    lastLineWidth: { attribute: 'last-line-width', reflect: true },
    lineHeight: { attribute: 'line-height', reflect: true },
    lineGap: { attribute: 'line-gap', reflect: true },
    lineWidths: { converter: lineWidthsConverter, attribute: 'line-widths' },
    inline: { converter: booleanText, reflect: true },
    maxWidth: { attribute: 'max-width', reflect: true },
    minWidth: { attribute: 'min-width', reflect: true },
    maxHeight: { attribute: 'max-height', reflect: true },
    minHeight: { attribute: 'min-height', reflect: true },
    gap: { reflect: true },
    responsiveLines: {
      converter: responsiveLinesConverter,
      attribute: 'responsive-lines',
    },
    containerWidth: { state: true },
    aspectRatio: { attribute: 'aspect-ratio', reflect: true },
    animation: { reflect: true },
    group: { reflect: true },
    keepMounted: {
      converter: booleanText,
      attribute: 'keep-mounted',
      reflect: true,
    },
    shown: { state: true },
    revealing: { state: true },
  };

  static override styles = [
    WarElement.styles,
    css`
      :host {
        display: block;
        --_color: var(--war-skeleton-color, var(--war-color-border-subtle));
        --_highlight: var(
          --war-skeleton-highlight,
          color-mix(in oklab, var(--war-color-surface) 55%, transparent)
        );
        --_radius: var(--war-skeleton-radius, var(--war-radius-sm, 0.25rem));
        --_gap: var(--war-skeleton-gap, var(--war-space-sm, 0.5rem));
        --_lh: var(--war-skeleton-line-height, 0.875em);
        --_lg: var(--war-skeleton-line-gap, var(--_gap));
        min-inline-size: 0;
        box-sizing: border-box;
      }
      :host([inline]) {
        display: inline-block;
        vertical-align: middle;
      }
      :host([inline]) .placeholder {
        inline-size: var(--_w, 5em);
      }
      :host([inline]) .line {
        block-size: var(--_h, var(--_lh));
      }
      :host([hidden]) {
        display: none;
      }
      :host([keep-mounted]) {
        position: relative;
      }
      .content.kept {
        position: absolute;
        inset-block-start: 0;
        inset-inline-start: 0;
        inline-size: 100%;
        visibility: hidden;
        pointer-events: none;
      }
      .placeholder {
        display: grid;
        gap: var(--_ig, calc(var(--_gap) * 2));
        inline-size: var(--_w, 100%);
        max-inline-size: var(--_maxw, none);
        min-inline-size: var(--_minw, 0);
        max-block-size: var(--_maxh, none);
        min-block-size: var(--_minh, 0);
        box-sizing: border-box;
        overflow-anchor: none;
      }
      :host(:not([inline])) .placeholder {
        max-inline-size: var(--_maxw, 100%);
      }
      .placeholder.clip {
        overflow: hidden;
      }
      .item {
        display: grid;
        gap: var(--_gap);
        min-inline-size: 0;
      }
      .item.list-item {
        grid-template-columns: auto 1fr;
        align-items: center;
        column-gap: calc(var(--_gap) * 1.5);
      }
      .body {
        display: grid;
        gap: var(--_lg);
      }
      .block {
        background-color: var(--_color);
        border-radius: var(--_radius);
        position: relative;
        overflow: hidden;
      }
      .line {
        block-size: var(--_lh);
      }
      .rect,
      .card .media {
        block-size: var(--_h, 6rem);
      }
      .ratio.rect,
      .card .ratio.media {
        block-size: var(--_h, auto);
        aspect-ratio: var(--_ar);
      }
      .circle {
        inline-size: var(--_d, 3rem);
        block-size: var(--_d, 3rem);
        border-radius: 50%;
      }
      ::slotted([slot='placeholder']) {
        background: linear-gradient(
          90deg,
          var(--_color) 30%,
          var(--_highlight) 50%,
          var(--_color) 70%
        );
        background-size: 300% 100%;
        border-radius: var(--_radius);
        animation: war-skeleton-slot 1.6s linear infinite;
        animation-delay: var(--_phase, 0s);
      }
      :host([animation='none']) ::slotted([slot='placeholder']),
      :host([animation='pulse']) ::slotted([slot='placeholder']) {
        background: var(--_color);
        animation: none;
      }
      :host([animation='pulse']) ::slotted([slot='placeholder']) {
        animation: war-skeleton-pulse 1.6s ease-in-out infinite;
      }
      :host([animated='false']) ::slotted([slot='placeholder']) {
        animation: none;
      }
      .list-item .media {
        inline-size: 2.5rem;
        block-size: 2.5rem;
        border-radius: 50%;
      }
      :host([animation='wave']) .block::after,
      :host(:not([animation])) .block::after {
        content: '';
        position: absolute;
        inset: 0;
        background: linear-gradient(
          90deg,
          transparent,
          var(--_highlight),
          transparent
        );
        transform: translateX(-100%);
        animation: war-skeleton-wave 1.6s linear infinite;
        animation-delay: var(--_phase, 0s);
      }
      :host(:dir(rtl)) .block::after {
        animation-name: war-skeleton-wave-rtl;
      }
      :host([animation='pulse']) .block {
        animation: war-skeleton-pulse 1.6s ease-in-out infinite;
        animation-delay: var(--_phase, 0s);
      }
      :host([animated='false']) .block,
      :host([animated='false']) .block::after {
        animation: none;
      }
      .content {
        min-block-size: var(--_h, 0);
      }
      .content.reveal {
        animation: war-skeleton-reveal var(--_fade, 150ms) ease-out both;
      }
      [hidden] {
        display: none !important;
      }
      @keyframes war-skeleton-wave {
        to {
          transform: translateX(100%);
        }
      }
      @keyframes war-skeleton-wave-rtl {
        from {
          transform: translateX(100%);
        }
        to {
          transform: translateX(-100%);
        }
      }
      @keyframes war-skeleton-slot {
        from {
          background-position: 100% 0;
        }
        to {
          background-position: -100% 0;
        }
      }
      @keyframes war-skeleton-pulse {
        50% {
          opacity: 0.55;
        }
      }
      @keyframes war-skeleton-reveal {
        from {
          opacity: 0;
        }
        to {
          opacity: 1;
        }
      }
      @media (prefers-reduced-motion: reduce) {
        .block,
        .block::after,
        ::slotted([slot='placeholder']),
        .content.reveal {
          animation: none !important;
        }
      }
      @media print {
        .block {
          print-color-adjust: exact;
          -webkit-print-color-adjust: exact;
        }
        .block::after {
          display: none;
        }
      }
      @media (forced-colors: active) {
        .block {
          background-color: GrayText;
          forced-color-adjust: none;
        }
        .block::after {
          display: none;
        }
      }
    `,
  ];

  declare loading: boolean;
  declare minDuration: number;
  declare delay: number;
  declare fadeDuration: number;
  declare animated: boolean;
  declare variant: string;
  declare lines: number;
  declare width: string | undefined;
  declare height: string | undefined;
  declare count: number;
  declare lastLineWidth: string | undefined;
  declare lineHeight: string | undefined;
  declare lineGap: string | undefined;
  declare lineWidths: string[] | undefined;
  declare inline: boolean;
  declare maxWidth: string | number | null | undefined;
  declare minWidth: string | number | null | undefined;
  declare maxHeight: string | number | null | undefined;
  declare minHeight: string | number | null | undefined;
  declare gap: string | number | null | undefined;
  declare responsiveLines: ResponsiveLines | string | undefined;
  declare private containerWidth: number;
  declare aspectRatio: string | undefined;
  declare animation: string;
  declare group: string | undefined;
  declare keepMounted: boolean;
  declare private shown: boolean;
  declare private revealing: boolean;

  private observer: ResizeObserver | undefined;
  private watchingResize = false;
  private readonly onWindowResize = (): void => {
    this.containerWidth = this.measure();
  };
  private delayTimer: ReturnType<typeof setTimeout> | undefined;
  private holdTimer: ReturnType<typeof setTimeout> | undefined;
  private fadeTimer: ReturnType<typeof setTimeout> | undefined;
  private shownAt = 0;
  private fromGroup = false;
  private joinedGroup: string | undefined;

  constructor() {
    super();
    this.loading = false;
    this.minDuration = 0;
    this.delay = 0;
    this.fadeDuration = DEFAULT_FADE_MS;
    this.animated = true;
    this.variant = 'text';
    this.lines = 3;
    this.count = 1;
    this.inline = false;
    this.keepMounted = false;
    this.animation = 'wave';
    this.shown = false;
    this.revealing = false;
    this.containerWidth = 0;
  }

  /** True while `loading` is requested. */
  isLoading(): boolean {
    return this.loading;
  }

  /** The variant in use: `variant` normalized to a known value (`text` when invalid). */
  getVariant(): 'text' | 'rect' | 'circle' | 'card' | 'list-item' {
    return enumOr(this.variant, VARIANTS, 'text');
  }

  /** The number of text lines in use: `lines` normalized to 1..20 (1 when `inline`). */
  getLineCount(): number {
    if (this.inline) return 1;
    const base = sanitizeCount(this.lines, MAX_LINES, 3);
    const map = parseResponsiveLines(this.responsiveLines);
    return map ? resolveResponsiveLines(map, this.currentWidth(), base) : base;
  }

  /** Width used to pick the `responsiveLines` breakpoint: the measured container, else the window. */
  private currentWidth(): number {
    return this.containerWidth > 0
      ? this.containerWidth
      : (globalThis.innerWidth ?? 0);
  }

  private measure(): number {
    return this.getBoundingClientRect?.().width ?? 0;
  }

  /** Observes the container size when `responsiveLines` is set; never throws without `ResizeObserver`. */
  private syncResizeWatch(): void {
    const wanted =
      this.isConnected &&
      parseResponsiveLines(this.responsiveLines) !== undefined;
    if (!wanted) {
      this.stopResizeWatch();
      return;
    }
    if (this.observer || this.watchingResize) return;
    const Observer = (globalThis as { ResizeObserver?: typeof ResizeObserver })
      .ResizeObserver;
    if (typeof Observer === 'function') {
      try {
        this.observer = new Observer((entries) => {
          const width = entries[entries.length - 1]?.contentRect.width;
          if (typeof width === 'number') this.containerWidth = width;
        });
        this.observer.observe(this);
        return;
      } catch {
        this.observer = undefined;
      }
    }
    globalThis.addEventListener?.('resize', this.onWindowResize);
    this.watchingResize = true;
  }

  private stopResizeWatch(): void {
    this.observer?.disconnect();
    this.observer = undefined;
    if (this.watchingResize)
      globalThis.removeEventListener?.('resize', this.onWindowResize);
    this.watchingResize = false;
  }

  /** Number of placeholder items currently on screen; 0 when loaded or while `delay` is pending. */
  getPlaceholderCount(): number {
    if (!this.shown) return 0;
    const custom = this.querySelectorAll(':scope > [slot=placeholder]').length;
    return custom || sanitizeCount(this.count, MAX_COUNT);
  }

  /** True when the default slot holds an element or non-blank text. */
  get hasContent(): boolean {
    return [...this.childNodes].some(
      (node) =>
        (node instanceof Element && node.getAttribute('slot') === null) ||
        (node.nodeType === 3 && node.textContent?.trim() !== ''),
    );
  }

  /** Sets `loading` and returns the new value. */
  setLoading(value: boolean): boolean {
    this.loading = value === true;
    return this.loading;
  }

  /** True while placeholders are on screen; it can lag `loading` because of `delay` and `min-duration`. */
  get placeholderVisible(): boolean {
    return this.shown;
  }

  /** Fade length in milliseconds after `animated` and reduced motion are applied. */
  get effectiveFadeDuration(): number {
    return !this.animated || this.prefersReducedMotion()
      ? 0
      : sanitizeMs(this.fadeDuration, DEFAULT_FADE_MS);
  }

  override connectedCallback(): void {
    super.connectedCallback();
    if (this.hasUpdated) {
      this.shown = false;
      this.revealing = false;
      this.reconcile();
      this.syncGroup();
    }
  }

  override disconnectedCallback(): void {
    this.clearTimers();
    this.stopResizeWatch();
    if (this.joinedGroup) leaveGroup(this.joinedGroup, this);
    this.joinedGroup = undefined;
    super.disconnectedCallback();
  }

  protected override willUpdate(changed: PropertyValues<this>): void {
    if (changed.has('loading')) {
      const previous = changed.get('loading');
      this.reconcile();
      if (this.hasUpdated || previous !== undefined) {
        const previousLoading = previous === true;
        if (previous !== undefined && previousLoading !== this.loading) {
          this.propagate();
          this.emit<WarLoadingChangeDetail>('loading-change', {
            loading: this.loading,
            previousLoading,
          });
        }
      }
    }
    if (changed.has('group')) this.syncGroup();
    if (changed.has('responsiveLines') && this.responsiveLines !== undefined)
      this.containerWidth = this.measure();
    this.setAttribute('aria-busy', String(this.loading || this.shown));
  }

  protected override updated(changed: PropertyValues<this>): void {
    super.updated(changed);
    this.syncResizeWatch();
  }

  private prefersReducedMotion(): boolean {
    return (
      globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches ??
      false
    );
  }

  /** Decides whether placeholders show, wait for `delay` or are held by `min-duration`. */
  private reconcile(): void {
    if (this.loading) {
      this.clearHold();
      if (this.shown) {
        this.shownAt = Date.now();
        return;
      }
      if (this.delayTimer !== undefined) return;
      const delay = sanitizeMs(this.delay);
      if (delay === 0) this.show();
      else
        this.delayTimer = setTimeout(() => {
          this.delayTimer = undefined;
          if (this.loading) this.show();
        }, delay);
      return;
    }
    this.clearDelay();
    if (!this.shown) return;
    const wait = sanitizeMs(this.minDuration) - (Date.now() - this.shownAt);
    if (wait > 0) {
      this.clearHold();
      this.holdTimer = setTimeout(() => {
        this.holdTimer = undefined;
        this.hide();
      }, wait);
    } else this.hide();
  }

  private show(): void {
    this.clearFade();
    this.revealing = false;
    this.shownAt = Date.now();
    this.shown = true;
  }

  private hide(): void {
    this.shown = false;
    const fade = this.effectiveFadeDuration;
    if (fade <= 0) return;
    this.revealing = true;
    this.fadeTimer = setTimeout(() => {
      this.fadeTimer = undefined;
      this.revealing = false;
    }, fade);
  }

  private clearDelay(): void {
    clearTimeout(this.delayTimer);
    this.delayTimer = undefined;
  }

  private clearHold(): void {
    clearTimeout(this.holdTimer);
    this.holdTimer = undefined;
  }

  private clearFade(): void {
    clearTimeout(this.fadeTimer);
    this.fadeTimer = undefined;
  }

  private clearTimers(): void {
    this.clearDelay();
    this.clearHold();
    this.clearFade();
  }

  private syncGroup(): void {
    const name = this.group?.trim() || undefined;
    if (this.joinedGroup === name) return;
    if (this.joinedGroup) leaveGroup(this.joinedGroup, this);
    this.joinedGroup = name;
    if (name) joinGroup(name, this);
  }

  /** Copies a user-driven `loading` change to the other members of the group. */
  private propagate(): void {
    if (this.fromGroup) {
      this.fromGroup = false;
      return;
    }
    if (!this.joinedGroup) return;
    for (const peer of peersOf(this.joinedGroup, this)) {
      if (peer.loading === this.loading) continue;
      peer.fromGroup = true;
      peer.loading = this.loading;
    }
  }

  private renderItem(
    variant: (typeof VARIANTS)[number],
    lines: number,
    ratio: string | undefined,
  ): TemplateResult {
    const widths = parseLineWidths(this.lineWidths);
    const last = sanitizeLength(this.lastLineWidth) ?? '70%';
    const bars = Array.from({ length: lines }, (_, index) => {
      const own = widths[index];
      const width =
        own || (lines > 1 && index === lines - 1 ? last : undefined);
      return html`<div
        class="block line"
        part="line"
        style=${styleMap({ 'inline-size': width })}
      ></div>`;
    });
    const media = ratio ? 'block media ratio' : 'block media';
    switch (variant) {
      case 'rect':
        return html`<div class="item" part="item">
          <div
            class=${ratio ? 'block rect ratio' : 'block rect'}
            part="media"
          ></div>
        </div>`;
      case 'circle':
        return html`<div class="item" part="item">
          <div class="block circle" part="media"></div>
        </div>`;
      case 'card':
        return html`<div class="item card" part="item">
          <div class=${media} part="media"></div>
          <div class="body">${bars}</div>
        </div>`;
      case 'list-item':
        return html`<div class="item list-item" part="item">
          <div class="block media" part="media"></div>
          <div class="body">${bars}</div>
        </div>`;
      default:
        return html`<div class="item" part="item">
          <div class="body">${bars}</div>
        </div>`;
    }
  }

  protected override render(): TemplateResult {
    const variant = this.getVariant();
    const lines = this.getLineCount();
    const count = sanitizeCount(this.count, MAX_COUNT);
    const width = sanitizeLength(this.width);
    const height = sanitizeLength(this.height);
    const animation = enumOr(this.animation, ANIMATIONS, 'wave');
    const grouped = Boolean(this.joinedGroup);
    const ratio = sanitizeRatio(this.aspectRatio);
    const maxHeight = sanitizeBound(this.maxHeight, true);
    const style = {
      '--_w': width,
      '--_h': height,
      '--_d': width && height ? `min(${width}, ${height})` : (height ?? width),
      '--_ar': ratio,
      '--_ig': sanitizeGap(this.gap),
      '--_maxw': sanitizeBound(this.maxWidth, true),
      '--_minw': sanitizeBound(this.minWidth),
      '--_maxh': maxHeight,
      '--_minh': sanitizeBound(this.minHeight),
      '--_lh': sanitizeLength(this.lineHeight),
      '--_lg': sanitizeLength(this.lineGap),
      '--_phase': grouped ? sharedPhase() : undefined,
    };
    const items = Array.from({ length: count }, () =>
      this.renderItem(variant, lines, ratio),
    );
    return html`
      <div
        class=${
          maxHeight && maxHeight !== 'none' ? 'placeholder clip' : 'placeholder'
        }
        part="placeholder"
        aria-hidden="true"
        data-animation=${animation}
        style=${styleMap(style)}
        ?hidden=${!this.shown}
      >
        ${
          this.shown && !this.querySelector(':scope > [slot=placeholder]')
            ? items
            : nothing
        }
        <slot
          name="placeholder"
          @slotchange=${() => this.requestUpdate()}
        ></slot>
      </div>
      <div
        class=${
          this.shown && this.keepMounted
            ? 'content kept'
            : this.revealing
              ? 'content reveal'
              : 'content'
        }
        part="content"
        data-empty=${this.hasContent ? nothing : ''}
        ?inert=${this.shown}
        style=${styleMap({
          '--_h': this.height ? height : undefined,
          '--_fade': `${this.effectiveFadeDuration}ms`,
        })}
        ?hidden=${this.shown && !this.keepMounted}
      >
        <slot @slotchange=${() => this.requestUpdate()}></slot>
      </div>
    `;
  }
}

defineWarElement('skeleton', WarSkeleton);

declare global {
  interface HTMLElementTagNameMap {
    'war-skeleton': WarSkeleton;
  }
}
