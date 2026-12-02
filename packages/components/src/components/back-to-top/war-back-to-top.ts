import { css, html, type CSSResultGroup, type PropertyValues } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { defineWarElement } from '../../base/registration.js';
import {
  WAR_APPEARANCES,
  WAR_SHAPES,
  WAR_SIZES,
  WAR_TONES,
  clamp,
  enumOr,
  toneStyles,
  type WarAppearance,
  type WarShape,
  type WarSize,
  type WarTone,
} from '../../base/variants.js';
import { WarElement } from '../../base/war-element.js';
import { LocalizeController } from '../../controllers/localize-controller.js';
import {
  DirectionTracker,
  decide,
  thresholdPx,
  type WarBackToTopReason,
} from './appearance.js';

const TRANSITIONS = ['fade', 'slide', 'scale', 'none'] as const;
const FOOTER_BEHAVIORS = ['lift', 'hide'] as const;
const VIEWPORT_MODES = ['layout', 'visual', 'stable'] as const;
const SCROLL_BEHAVIORS = ['smooth', 'auto'] as const;
const JUMP_KEYS = ['End', 'PageDown'];

export type WarBackToTopTransition = (typeof TRANSITIONS)[number];
export type WarBackToTopFooterBehavior = (typeof FOOTER_BEHAVIORS)[number];
export type WarBackToTopViewportMode = (typeof VIEWPORT_MODES)[number];
export type WarBackToTopScrollBehavior = (typeof SCROLL_BEHAVIORS)[number];
export type { WarBackToTopReason };

export interface WarBackToTopVisibilityDetail {
  visible: boolean;
  reason: WarBackToTopReason;
  /** Scroll offset of the tracked container in pixels. */
  position: number;
}

export interface WarBackToTopScrollDetail {
  behavior: WarBackToTopScrollBehavior;
  /** Tracked scroll container, `null` for the window. */
  container: Element | null;
  trigger: 'user' | 'api';
}

interface Metrics {
  top: number;
  scrollHeight: number;
  client: number;
  viewportTop: number;
  viewportBottom: number;
}

/**
 * Button that appears after scrolling and returns the reader to the top.
 * @tag war-back-to-top
 * @attr {string} container - CSS selector of the scroll container to track (default: the window). An unresolved selector keeps the button hidden (reason `container`).
 * @attr {string} threshold - Distance before the button shows: `300`/`300px` or a share of the scrollable distance such as `40%` (default 300px; invalid values fall back to 300px).
 * @attr {boolean} show-on-up - Only show while scrolling up past the threshold.
 * @attr {number} up-tolerance-px - Movement in pixels needed to change direction for `show-on-up` (default 8).
 * @attr {number} delay-ms - Wait this many milliseconds after scrolling stops before showing (default 0, max 10000). Hiding is immediate.
 * @attr {WarBackToTopTransition} transition - `fade | slide | scale | none` (default `fade`); reduced motion makes it instant.
 * @attr {boolean} visible - Manual override of the scroll rules: `visible` or `visible="true"` shows, `visible="false"` hides. Remove the attribute to follow the scroll again. Events still fire.
 * @attr {number} min-page-ratio - Never show when the scrollable height is below this multiple of the viewport height (default 0 = off).
 * @attr {string} avoid-footer - CSS selector of a footer the button must not cover.
 * @attr {number} footer-offset-px - Gap in pixels kept between the button and the footer (default 16).
 * @attr {WarBackToTopFooterBehavior} footer-behavior - `lift | hide` near the footer (default `lift`).
 * @attr {string} show-in - CSS selector list; the button only shows while one matching section is in view.
 * @attr {boolean} show-on-jump - Show after End or Page Down even below the threshold.
 * @attr {WarBackToTopViewportMode} viewport-mode - Viewport height used for percentages and the page ratio: `layout` (default), `visual` (visual viewport) or `stable` (largest height seen, so collapsing mobile address bars do not move anything).
 * @attr {WarBackToTopScrollBehavior} scroll-behavior - `smooth | auto` (default `smooth`); reduced motion always scrolls instantly.
 * @attr {string} label - Accessible name (default: localized "Back to top").
 * @attr {WarTone} tone - Semantic colour role. Invalid values are ignored.
 * @attr {WarAppearance} appearance - `filled | outlined | soft`. Invalid values are ignored.
 * @attr {WarSize} size - `xs | sm | md | lg | xl` (default `md`).
 * @attr {WarShape} shape - `circle | rounded | square | pill` (default `circle`).
 * @attr {string} data-state - Read-only `shown | hidden`, maintained by the component.
 * @slot - Icon (decorative, hidden from assistive technology); default is an arrow.
 * @fires {CustomEvent<WarBackToTopVisibilityDetail>} war-visibility-change - Shown or hidden; at most once per animation frame.
 * @fires {CustomEvent<WarBackToTopScrollDetail>} war-scroll-to-top - Cancelable, before scrolling.
 * @csspart base - Native button.
 * @csspart icon - Decorative icon wrapper.
 * @cssprop --war-back-to-top-background - Custom background.
 * @cssprop --war-back-to-top-foreground - Custom foreground.
 * @cssprop --war-back-to-top-border - Custom border color.
 * @cssprop --war-back-to-top-offset - Distance from the viewport edges.
 * @cssprop --war-back-to-top-duration - Transition duration.
 * @cssprop --war-back-to-top-z-index - Stacking order.
 */
export class WarBackToTop extends WarElement {
  static override properties = {
    container: { reflect: true },
    threshold: {},
    showOnUp: { type: Boolean, attribute: 'show-on-up' },
    upTolerancePx: { type: Number, attribute: 'up-tolerance-px' },
    delayMs: { type: Number, attribute: 'delay-ms' },
    transition: { reflect: true },
    visible: {
      converter: {
        fromAttribute: (value: string | null) =>
          value === null ? undefined : value !== 'false',
      },
    },
    minPageRatio: { type: Number, attribute: 'min-page-ratio' },
    avoidFooter: { attribute: 'avoid-footer' },
    footerOffsetPx: { type: Number, attribute: 'footer-offset-px' },
    footerBehavior: { attribute: 'footer-behavior' },
    showIn: { attribute: 'show-in' },
    showOnJump: { type: Boolean, attribute: 'show-on-jump' },
    viewportMode: { attribute: 'viewport-mode' },
    scrollBehavior: { attribute: 'scroll-behavior' },
    label: { reflect: true },
    tone: { reflect: true },
    appearance: { reflect: true },
    size: { reflect: true },
    shape: { reflect: true },
    lift: { state: true },
  };

  static override styles: CSSResultGroup = [
    WarElement.styles,
    css`
      :host {
        display: inline-block;
        position: fixed;
        inset-inline-end: var(--war-back-to-top-offset, var(--war-space-lg));
        inset-block-end: var(--war-back-to-top-offset, var(--war-space-lg));
        z-index: var(--war-back-to-top-z-index, 10);
        --war-back-to-top-fill: var(--war-color-primary);
        --war-back-to-top-text: var(--war-color-on-primary);
        --war-back-to-top-stroke: var(--war-color-primary);
        --war-back-to-top-box: var(--war-control-block-size);
      }
      :host([size='xs']) {
        --war-back-to-top-box: calc(var(--war-control-block-size) * 0.75);
      }
      :host([size='sm']) {
        --war-back-to-top-box: calc(var(--war-control-block-size) * 0.875);
      }
      :host([size='lg']) {
        --war-back-to-top-box: calc(var(--war-control-block-size) * 1.25);
      }
      :host([size='xl']) {
        --war-back-to-top-box: calc(var(--war-control-block-size) * 1.5);
      }
      ${toneStyles('back-to-top')}
      [part='base'] {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        position: relative;
        inset-block-start: calc(-1 * var(--war-back-to-top-lift, 0px));
        inline-size: var(--war-back-to-top-box);
        block-size: var(--war-back-to-top-box);
        padding: 0;
        border: var(--war-border-width) solid
          var(--war-back-to-top-border, var(--war-back-to-top-stroke));
        border-radius: 50%;
        background: var(
          --war-back-to-top-background,
          var(--war-back-to-top-fill)
        );
        color: var(--war-back-to-top-foreground, var(--war-back-to-top-text));
        font: inherit;
        cursor: pointer;
        opacity: 0;
        visibility: hidden;
        transition:
          opacity var(--war-back-to-top-duration, var(--war-duration-fast)),
          translate var(--war-back-to-top-duration, var(--war-duration-fast)),
          scale var(--war-back-to-top-duration, var(--war-duration-fast)),
          visibility 0s linear
            var(--war-back-to-top-duration, var(--war-duration-fast));
      }
      :host([data-state='shown']) [part='base'] {
        opacity: 1;
        visibility: visible;
        transition-delay: 0s;
      }
      :host([shape='rounded']) [part='base'] {
        border-radius: var(--war-radius-md);
      }
      :host([shape='square']) [part='base'] {
        border-radius: 0;
      }
      :host([shape='pill']) [part='base'] {
        border-radius: var(--war-radius-full);
      }
      :host([transition='slide']:not([data-state='shown'])) [part='base'] {
        translate: 0 var(--war-space-lg);
      }
      :host([transition='scale']:not([data-state='shown'])) [part='base'] {
        scale: 0.8;
      }
      :host([transition='none']) [part='base'] {
        transition: none;
      }
      [part='icon'] {
        display: inline-flex;
        pointer-events: none;
      }
      svg {
        inline-size: 50%;
        block-size: 50%;
        fill: none;
        stroke: currentColor;
        stroke-width: 2;
        stroke-linecap: round;
        stroke-linejoin: round;
      }
      @media (prefers-reduced-motion: reduce) {
        [part='base'] {
          transition: none;
        }
        :host([transition]:not([data-state='shown'])) [part='base'] {
          translate: none;
          scale: none;
        }
      }
    `,
  ];

  declare container: string | Element | null | undefined;
  declare threshold: string | number;
  declare showOnUp: boolean;
  declare upTolerancePx: number;
  declare delayMs: number;
  declare transition: WarBackToTopTransition;
  declare visible: boolean | undefined;
  declare minPageRatio: number;
  declare avoidFooter: string | undefined;
  declare footerOffsetPx: number;
  declare footerBehavior: WarBackToTopFooterBehavior;
  declare showIn: string | undefined;
  declare showOnJump: boolean;
  declare viewportMode: WarBackToTopViewportMode;
  declare scrollBehavior: WarBackToTopScrollBehavior;
  declare label: string;
  declare tone: WarTone | undefined;
  declare appearance: WarAppearance | undefined;
  declare size: WarSize;
  declare shape: WarShape;
  declare private lift: number;

  private readonly localize = new LocalizeController(this);
  private readonly tracker = new DirectionTracker();
  private shownState = false;
  private lastReason: WarBackToTopReason = 'top';
  private unbind: (() => void) | undefined;
  private tracked: Element | null | undefined;
  private frame: number | undefined;
  private delayTimer: ReturnType<typeof setTimeout> | undefined;
  private jumped = false;
  private stableHeight = 0;

  constructor() {
    super();
    this.threshold = 300;
    this.showOnUp = false;
    this.upTolerancePx = 8;
    this.delayMs = 0;
    this.transition = 'fade';
    this.minPageRatio = 0;
    this.footerOffsetPx = 16;
    this.footerBehavior = 'lift';
    this.showOnJump = false;
    this.viewportMode = 'layout';
    this.scrollBehavior = 'smooth';
    this.label = '';
    this.size = 'md';
    this.shape = 'circle';
    this.lift = 0;
  }

  /** Read-only: whether the button is currently shown. */
  get shown(): boolean {
    return this.shownState;
  }

  /** Read-only: why the button is shown or hidden. */
  get reason(): WarBackToTopReason {
    return this.lastReason;
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this.setAttribute('data-state', this.shownState ? 'shown' : 'hidden');
    if (this.hasUpdated) this.requestUpdate();
  }

  override click(): void {
    this.renderRoot.querySelector<HTMLElement>('[part=base]')?.click();
  }

  /** Re-reads the container and the page geometry, for dynamic content. */
  refresh(): void {
    this.bind();
    this.evaluate();
  }

  /**
   * Scrolls the tracked container to the top. Returns `false` when
   * `war-scroll-to-top` was canceled or the container is missing. Never moves focus.
   */
  scrollToTop(): boolean {
    return this.performScroll('api');
  }

  protected override willUpdate(changed: PropertyValues<this>): void {
    if (changed.has('tone') && this.tone !== undefined)
      this.tone = enumOr(this.tone, WAR_TONES, undefined);
    if (changed.has('appearance') && this.appearance !== undefined)
      this.appearance = enumOr(this.appearance, WAR_APPEARANCES, undefined);
    if (changed.has('size')) this.size = enumOr(this.size, WAR_SIZES, 'md');
    if (changed.has('shape'))
      this.shape = enumOr(this.shape, WAR_SHAPES, 'circle');
    if (changed.has('viewportMode'))
      this.viewportMode = enumOr(this.viewportMode, VIEWPORT_MODES, 'layout');
    if (changed.has('transition'))
      this.transition = enumOr(this.transition, TRANSITIONS, 'fade');
  }

  protected override updated(changed: PropertyValues<this>): void {
    if (!this.unbind || changed.has('container') || changed.has('showOnJump')) {
      this.bind();
    }
    if (changed.size > 0) this.evaluate();
  }

  private get view(): Window | null {
    return this.ownerDocument.defaultView;
  }

  private get reducedMotion(): boolean {
    return (
      this.view?.matchMedia?.('(prefers-reduced-motion: reduce)').matches ===
      true
    );
  }

  /** `null` is the window, `undefined` a container that cannot be found. */
  private resolveContainer(): Element | null | undefined {
    const value = this.container;
    if (value instanceof Element) return value.isConnected ? value : undefined;
    const selector = typeof value === 'string' ? value.trim() : '';
    if (selector === '' || selector === 'window') return null;
    const root = this.getRootNode() as Document | ShadowRoot;
    try {
      return (
        root.querySelector?.(selector) ??
        this.ownerDocument.querySelector(selector) ??
        undefined
      );
    } catch {
      return undefined;
    }
  }

  private queryAll(selector: string | undefined): Element[] {
    if (!selector?.trim()) return [];
    try {
      return [...this.ownerDocument.querySelectorAll(selector)];
    } catch {
      return [];
    }
  }

  private bind(): void {
    this.unbind?.();
    const view = this.view;
    if (!view || !this.isConnected) return;
    const target = this.resolveContainer();
    this.tracked = target;
    this.tracker.reset();
    const doc = this.ownerDocument;
    const schedule = (): void => this.schedule();
    const onKey = (event: KeyboardEvent): void => this.handleKey(event);
    const scrollEmitter: EventTarget = target ?? view;
    scrollEmitter.addEventListener('scroll', schedule, { passive: true });
    view.addEventListener('resize', schedule);
    view.addEventListener('load', this.handleLoad);
    view.visualViewport?.addEventListener('resize', schedule);
    doc.addEventListener('keydown', onKey);
    let observer: ResizeObserver | undefined;
    if (typeof ResizeObserver === 'function') {
      observer = new ResizeObserver(schedule);
      observer.observe(target ?? doc.documentElement);
      if (!target && doc.body) observer.observe(doc.body);
    }
    this.unbind = () => {
      scrollEmitter.removeEventListener('scroll', schedule);
      view.removeEventListener('resize', schedule);
      view.removeEventListener('load', this.handleLoad);
      view.visualViewport?.removeEventListener('resize', schedule);
      doc.removeEventListener('keydown', onKey);
      observer?.disconnect();
      if (this.frame !== undefined) view.cancelAnimationFrame?.(this.frame);
      this.frame = undefined;
      clearTimeout(this.delayTimer);
      this.delayTimer = undefined;
      this.disposables.delete(this.unbind as () => void);
      this.unbind = undefined;
    };
    this.disposables.add(this.unbind);
  }

  private readonly handleLoad = (): void => {
    if (this.tracked === undefined) this.refresh();
  };

  private schedule(): void {
    if (this.frame !== undefined) return;
    const view = this.view;
    if (!view) return;
    const run = (): void => {
      this.frame = undefined;
      this.evaluate();
    };
    this.frame =
      typeof view.requestAnimationFrame === 'function'
        ? view.requestAnimationFrame(run)
        : setTimeout(run, 16);
  }

  private handleKey(event: KeyboardEvent): void {
    if (
      !this.showOnJump ||
      event.defaultPrevented ||
      event.altKey ||
      event.metaKey ||
      !JUMP_KEYS.includes(event.key)
    ) {
      return;
    }
    const origin = event.composedPath()[0];
    if (origin instanceof HTMLElement) {
      if (
        origin.isContentEditable ||
        /^(input|textarea|select)$/i.test(origin.localName)
      )
        return;
      if (this.tracked && !this.tracked.contains(origin)) return;
    }
    this.jumped = true;
    this.schedule();
  }

  private metrics(): Metrics | undefined {
    const target = this.tracked;
    if (target === undefined) return undefined;
    if (target) {
      const rect = target.getBoundingClientRect();
      return {
        top: target.scrollTop,
        scrollHeight: target.scrollHeight,
        client: target.clientHeight,
        viewportTop: rect.top,
        viewportBottom: rect.bottom,
      };
    }
    const view = this.view;
    const root = this.ownerDocument.documentElement;
    const layout = root.clientHeight || view?.innerHeight || 0;
    this.stableHeight = Math.max(this.stableHeight, layout);
    const visual = view?.visualViewport?.height || layout;
    const client =
      this.viewportMode === 'visual'
        ? visual
        : this.viewportMode === 'stable'
          ? this.stableHeight
          : layout;
    return {
      top: Math.max(view?.scrollY ?? 0, root.scrollTop),
      scrollHeight: root.scrollHeight,
      client,
      viewportTop: 0,
      viewportBottom: client,
    };
  }

  private evaluate(skipDelay = false): void {
    if (!this.isConnected) return;
    const m = this.metrics();
    const range = m ? Math.max(0, m.scrollHeight - m.client) : 0;
    const top = m
      ? clamp(m.top, 0, range > 0 ? range : Number.MAX_SAFE_INTEGER)
      : 0;
    const direction = this.tracker.update(
      top,
      clamp(this.upTolerancePx, 0, 200, 8),
    );
    if (top <= 0) this.jumped = false;

    let overlap = 0;
    const footer = m ? this.queryAll(this.avoidFooter)[0] : undefined;
    if (m && footer) {
      const offset = clamp(this.footerOffsetPx, 0, 1000, 16);
      const footerTop = footer.getBoundingClientRect().top;
      if (footerTop < m.viewportBottom)
        overlap = m.viewportBottom - footerTop + offset;
    }
    const sections = this.showIn?.trim()
      ? this.queryAll(this.showIn)
      : undefined;
    const behavior = enumOr(this.footerBehavior, FOOTER_BEHAVIORS, 'lift');
    const { want, reason } = decide({
      containerMissing: !m,
      manual: this.visible,
      top,
      scrollHeight: m?.scrollHeight ?? 0,
      client: m?.client ?? 0,
      thresholdPx: thresholdPx(this.threshold, range),
      showOnUp: this.showOnUp,
      direction,
      minPageRatio: clamp(this.minPageRatio, 0, 50, 0),
      hideForFooter: overlap > 0 && behavior === 'hide',
      inSection:
        m && sections
          ? sections.some((section) => {
              const rect = section.getBoundingClientRect();
              return rect.bottom > m.viewportTop && rect.top < m.viewportBottom;
            })
          : undefined,
      jumped: this.showOnJump && this.jumped,
    });
    const lift = behavior === 'lift' ? Math.round(overlap) : 0;
    if (lift !== this.lift) this.lift = lift;

    clearTimeout(this.delayTimer);
    this.delayTimer = undefined;
    if (want === this.shownState) {
      this.lastReason = reason;
      return;
    }
    const delay = clamp(this.delayMs, 0, 10_000, 0);
    if (want && delay > 0 && reason !== 'manual' && !skipDelay) {
      this.delayTimer = setTimeout(() => {
        this.delayTimer = undefined;
        this.evaluate(true);
      }, delay);
      return;
    }
    this.shownState = want;
    this.lastReason = reason;
    this.setAttribute('data-state', want ? 'shown' : 'hidden');
    this.emit<WarBackToTopVisibilityDetail>('visibility-change', {
      visible: want,
      reason,
      position: top,
    });
  }

  private performScroll(trigger: 'user' | 'api'): boolean {
    const target = this.tracked;
    if (target === undefined) return false;
    const behavior = this.reducedMotion
      ? 'auto'
      : enumOr(this.scrollBehavior, SCROLL_BEHAVIORS, 'smooth');
    if (
      !this.emit<WarBackToTopScrollDetail>(
        'scroll-to-top',
        { behavior, container: target, trigger },
        { cancelable: true },
      )
    ) {
      return false;
    }
    const options = { top: 0, behavior } as const;
    if (target) {
      if (typeof target.scrollTo === 'function') target.scrollTo(options);
      else target.scrollTop = 0;
    } else {
      this.view?.scrollTo?.(options);
    }
    if (trigger === 'user') this.returnFocus(target ?? this.ownerDocument.body);
    return true;
  }

  /** The button hides after use: hand focus back to the scrolled region. */
  private returnFocus(region: Element | null): void {
    const base = this.renderRoot.querySelector('[part=base]');
    if (!region || this.shadowRoot?.activeElement !== base) return;
    const hadTabindex = region.hasAttribute('tabindex');
    if (!hadTabindex) {
      region.setAttribute('tabindex', '-1');
      region.addEventListener(
        'blur',
        () => region.removeAttribute('tabindex'),
        { once: true },
      );
    }
    (region as HTMLElement).focus({ preventScroll: true });
  }

  private readonly handleClick = (): void => {
    this.performScroll('user');
  };

  override render() {
    const name = this.label.trim() || this.localize.message('backToTop');
    return html`<button
      part="base"
      type="button"
      aria-label=${name}
      style=${ifDefined(
        this.lift ? `--war-back-to-top-lift: ${this.lift}px` : undefined,
      )}
      @click=${this.handleClick}
    >
      <span part="icon" aria-hidden="true"
        ><slot
          ><svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M12 19V5M5 12l7-7 7 7" /></svg></slot
      ></span>
    </button>`;
  }
}

defineWarElement('back-to-top', WarBackToTop);
