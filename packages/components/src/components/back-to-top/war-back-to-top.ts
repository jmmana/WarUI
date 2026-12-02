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
import {
  DEFAULT_EASING,
  adaptiveDuration,
  easingFunction,
  normalizeEasing,
  startMotion,
  type Motion,
  type MotionScroller,
  type WarBackToTopScrollStatus,
} from './scroll-motion.js';

const TRANSITIONS = ['fade', 'slide', 'scale', 'none'] as const;
const FOOTER_BEHAVIORS = ['lift', 'hide'] as const;
const VIEWPORT_MODES = ['layout', 'visual', 'stable'] as const;
const SCROLL_BEHAVIORS = ['smooth', 'auto'] as const;
const DIRECTIONS = ['up', 'down'] as const;
const HASH_MODES = ['keep', 'clear', 'set'] as const;
const HASH_HISTORIES = ['replace', 'push'] as const;
const RESTORE_MODES = ['auto', 'off'] as const;
const DYNAMIC_HEIGHTS = ['fixed', 'follow'] as const;
const JUMP_KEYS = {
  up: ['End', 'PageDown'],
  down: ['Home', 'PageUp'],
} as const;
const FOLLOW_DURATION_MS = 400;

export type WarBackToTopTransition = (typeof TRANSITIONS)[number];
export type WarBackToTopFooterBehavior = (typeof FOOTER_BEHAVIORS)[number];
export type WarBackToTopViewportMode = (typeof VIEWPORT_MODES)[number];
export type WarBackToTopScrollBehavior = (typeof SCROLL_BEHAVIORS)[number];
export type WarBackToTopDirection = (typeof DIRECTIONS)[number];
export type WarBackToTopHashMode = (typeof HASH_MODES)[number];
export type WarBackToTopHashHistory = (typeof HASH_HISTORIES)[number];
export type WarBackToTopRestoreMode = (typeof RESTORE_MODES)[number];
export type WarBackToTopDynamicHeight = (typeof DYNAMIC_HEIGHTS)[number];
export type { WarBackToTopReason, WarBackToTopScrollStatus };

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
  direction: WarBackToTopDirection;
  /** Destination scroll offset in pixels, measured now. */
  top: number;
  /** Element scrolled to, `null` for the start or end of the container. */
  target: Element | null;
  /** Animation length in milliseconds; 0 when the browser or an instant jump does the scrolling. */
  durationMs: number;
}

export interface WarBackToTopScrollResult {
  status: WarBackToTopScrollStatus;
  /** Scroll offset of the tracked container when the motion ended. */
  top: number;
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
 * @attr {number} duration-ms - Length of the scroll animation in milliseconds (0-10000). The default 0 hands the motion to the browser (`scroll-behavior`); any value above 0 runs the animation shaped by `easing`. Ignored under reduced motion.
 * @attr {string} easing - `linear | ease-in | ease-out | ease-in-out` (default) or `cubic-bezier(x1, y1, x2, y2)` with x values in 0-1. Invalid values use the default. Applies when the animation runs (`duration-ms`, `adaptive-duration` or `dynamic-height="follow"`).
 * @attr {boolean} adaptive-duration - Duration = distance / `speed-px-per-ms`, limited to `min-duration-ms`-`max-duration-ms`; replaces `duration-ms`.
 * @attr {number} speed-px-per-ms - Pixels travelled per millisecond for `adaptive-duration` (default 2).
 * @attr {number} min-duration-ms - Shortest adaptive duration (default 200).
 * @attr {number} max-duration-ms - Longest adaptive duration (default 1000).
 * @attr {boolean} interruptible - A wheel, touch or scroll key stops the animation (default true; `interruptible="false"` disables it). The result is reported as `interrupted` in `war-scroll-end`.
 * @attr {string} target - CSS selector of an element to scroll to instead of the start of the page (direction `up` only). A missing or hidden target scrolls nothing (status `unavailable`).
 * @attr {number} offset-px - Gap kept above the `target`, such as a sticky header height (default 0).
 * @attr {string} focus-target - CSS selector of the element that receives focus after the button is activated. Missing or hidden targets fall back to the scrolled region. Programmatic scrolling never moves focus.
 * @attr {WarBackToTopHashMode} hash-mode - After a completed button scroll: `keep` (default), `clear` the URL hash, or `set` it to the id of `target`.
 * @attr {WarBackToTopHashHistory} hash-history - `replace` (default) or `push` a history entry when the hash changes. Uses the History API, so routers keep their state.
 * @attr {boolean} scroll-ancestors - Also scroll every scrolled ancestor of the container (innermost first, the window last) to the top. Ignored with `target`.
 * @attr {WarBackToTopRestoreMode} restore-scroll - `auto` (default): back/forward navigation (`popstate`, `pageshow`) stops a running animation and re-reads the position the browser restored. `off` ignores it. The component never changes `history.scrollRestoration`.
 * @attr {WarBackToTopDirection} scroll-direction - `up` (default) or `down`: a mirrored button that shows past the threshold measured from the bottom and scrolls to the end. Shares every other setting.
 * @attr {WarBackToTopDynamicHeight} dynamic-height - `fixed` (default): the distance is measured when the scroll starts. `follow`: the end of growing content is re-measured every frame; the animation still ends after its duration.
 * @attr {string} label - Accessible name (default: localized "Back to top").
 * @attr {WarTone} tone - Semantic colour role. Invalid values are ignored.
 * @attr {WarAppearance} appearance - `filled | outlined | soft`. Invalid values are ignored.
 * @attr {WarSize} size - `xs | sm | md | lg | xl` (default `md`).
 * @attr {WarShape} shape - `circle | rounded | square | pill` (default `circle`).
 * @attr {string} data-state - Read-only `shown | hidden`, maintained by the component.
 * @slot - Icon (decorative, hidden from assistive technology); default is an arrow.
 * @fires {CustomEvent<WarBackToTopVisibilityDetail>} war-visibility-change - Shown or hidden; at most once per animation frame.
 * @fires {CustomEvent<WarBackToTopScrollDetail>} war-scroll-to-top - Cancelable, before scrolling.
 * @fires {CustomEvent<WarBackToTopScrollResult>} war-scroll-end - After a scroll started: `completed`, `interrupted`, `superseded` or `removed`.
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
    durationMs: { type: Number, attribute: 'duration-ms' },
    easing: {},
    adaptiveDuration: { type: Boolean, attribute: 'adaptive-duration' },
    speedPxPerMs: { type: Number, attribute: 'speed-px-per-ms' },
    minDurationMs: { type: Number, attribute: 'min-duration-ms' },
    maxDurationMs: { type: Number, attribute: 'max-duration-ms' },
    interruptible: {
      converter: { fromAttribute: (value: string | null) => value !== 'false' },
    },
    target: {},
    offsetPx: { type: Number, attribute: 'offset-px' },
    focusTarget: { attribute: 'focus-target' },
    hashMode: { attribute: 'hash-mode' },
    hashHistory: { attribute: 'hash-history' },
    scrollAncestors: { type: Boolean, attribute: 'scroll-ancestors' },
    restoreScroll: { attribute: 'restore-scroll' },
    scrollDirection: { attribute: 'scroll-direction', reflect: true },
    dynamicHeight: { attribute: 'dynamic-height' },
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
      :host([scroll-direction='down']) svg {
        rotate: 180deg;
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
  declare durationMs: number;
  declare easing: string;
  declare adaptiveDuration: boolean;
  declare speedPxPerMs: number;
  declare minDurationMs: number;
  declare maxDurationMs: number;
  declare interruptible: boolean;
  declare target: string | Element | null | undefined;
  declare offsetPx: number;
  declare focusTarget: string | undefined;
  declare hashMode: WarBackToTopHashMode;
  declare hashHistory: WarBackToTopHashHistory;
  declare scrollAncestors: boolean;
  declare restoreScroll: WarBackToTopRestoreMode;
  declare scrollDirection: WarBackToTopDirection;
  declare dynamicHeight: WarBackToTopDynamicHeight;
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
  private active: Motion | undefined;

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
    this.durationMs = 0;
    this.easing = DEFAULT_EASING;
    this.adaptiveDuration = false;
    this.speedPxPerMs = 2;
    this.minDurationMs = 200;
    this.maxDurationMs = 1000;
    this.interruptible = true;
    this.offsetPx = 0;
    this.hashMode = 'keep';
    this.hashHistory = 'replace';
    this.scrollAncestors = false;
    this.restoreScroll = 'auto';
    this.scrollDirection = 'up';
    this.dynamicHeight = 'fixed';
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
   * Scrolls to the `target` or the top of the tracked container. Resolves when
   * the scroll ends; it never rejects and never moves focus. A call during a
   * running scroll supersedes it.
   */
  scrollToTop(): Promise<WarBackToTopScrollResult> {
    return this.performScroll('api', 'up');
  }

  /** Scrolls to the end of the tracked container; same contract as `scrollToTop()`. */
  scrollToBottom(): Promise<WarBackToTopScrollResult> {
    return this.performScroll('api', 'down');
  }

  /** Shows the button regardless of the scroll position (sets `visible`). */
  show(): void {
    this.visible = true;
    this.evaluate();
  }

  /** Hides the button regardless of the scroll position (sets `visible`). */
  hide(): void {
    this.visible = false;
    this.evaluate();
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.active?.stop('removed');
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
    if (changed.has('scrollDirection'))
      this.scrollDirection = enumOr(this.scrollDirection, DIRECTIONS, 'up');
    if (changed.has('hashMode'))
      this.hashMode = enumOr(this.hashMode, HASH_MODES, 'keep');
    if (changed.has('hashHistory'))
      this.hashHistory = enumOr(this.hashHistory, HASH_HISTORIES, 'replace');
    if (changed.has('restoreScroll'))
      this.restoreScroll = enumOr(this.restoreScroll, RESTORE_MODES, 'auto');
    if (changed.has('dynamicHeight'))
      this.dynamicHeight = enumOr(this.dynamicHeight, DYNAMIC_HEIGHTS, 'fixed');
    if (changed.has('easing')) this.easing = normalizeEasing(this.easing);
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
    view.addEventListener('popstate', this.handleRestore);
    view.addEventListener('pageshow', this.handleRestore);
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
      view.removeEventListener('popstate', this.handleRestore);
      view.removeEventListener('pageshow', this.handleRestore);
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

  /** Back/forward navigation: the browser restores its own position, so stop fighting it. */
  private readonly handleRestore = (): void => {
    if (this.restoreScroll === 'off') return;
    this.active?.stop('interrupted');
    this.tracker.reset();
    this.schedule();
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
      !(JUMP_KEYS[this.scrollDirection] as readonly string[]).includes(
        event.key,
      )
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
    const position = top;
    const away =
      this.scrollDirection === 'down' && m ? range - position : position;
    const direction = this.tracker.update(
      away,
      clamp(this.upTolerancePx, 0, 200, 8),
    );
    if (away <= 0) this.jumped = false;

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
      top: away,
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
      position,
    });
  }

  private readTop(el: Element | null): number {
    return el
      ? el.scrollTop
      : Math.max(
          this.view?.scrollY ?? 0,
          this.ownerDocument.documentElement.scrollTop,
        );
  }

  private maxTop(el: Element | null): number {
    if (el) return Math.max(0, el.scrollHeight - el.clientHeight);
    const root = this.ownerDocument.documentElement;
    return Math.max(
      0,
      root.scrollHeight - (root.clientHeight || this.view?.innerHeight || 0),
    );
  }

  private scroller(el: Element | null, to: () => number): MotionScroller {
    return {
      read: () => this.readTop(el),
      write: (top, behavior) => {
        const options = { top, behavior };
        if (!el) this.view?.scrollTo?.(options);
        else if (typeof el.scrollTo === 'function') el.scrollTo(options);
        else el.scrollTop = top;
      },
      target: to,
    };
  }

  private isHidden(el: Element): boolean {
    for (let node: Element | null = el; node; node = node.parentElement) {
      if (
        node.hasAttribute('hidden') ||
        this.view?.getComputedStyle(node).display === 'none'
      ) {
        return true;
      }
    }
    return false;
  }

  /** A connected, visible element, or `null` (missing or hidden). */
  private resolveElement(value: unknown): Element | null {
    const el =
      value instanceof Element
        ? value
        : typeof value === 'string'
          ? this.queryAll(value)[0]
          : undefined;
    return el?.isConnected && !this.isHidden(el) ? el : null;
  }

  /** The scrolled region first, then (with `scroll-ancestors`) every scrolled ancestor, window last. */
  private buildScrollers(
    container: Element | null,
    direction: WarBackToTopDirection,
    target: Element | null,
  ): MotionScroller[] {
    const main = (): number => this.readTop(container);
    const frameTop = (): number => container?.getBoundingClientRect().top ?? 0;
    const offset = clamp(this.offsetPx, -10_000, 10_000, 0);
    const scrollers = [
      this.scroller(container, () => {
        if (direction === 'down') return this.maxTop(container);
        if (!target) return 0;
        const delta = target.getBoundingClientRect().top - frameTop() - offset;
        return clamp(main() + delta, 0, this.maxTop(container));
      }),
    ];
    if (this.scrollAncestors && direction === 'up' && !target && container) {
      let node: Element | null = container;
      while (node) {
        const parent: Element | null =
          node.parentElement ?? (node.getRootNode() as ShadowRoot).host ?? null;
        if (
          parent &&
          parent.scrollTop > 0 &&
          /auto|scroll|overlay/.test(
            this.view?.getComputedStyle(parent).overflowY ?? '',
          )
        ) {
          scrollers.push(this.scroller(parent, () => 0));
        }
        node = parent;
      }
      if (this.readTop(null) > 0) scrollers.push(this.scroller(null, () => 0));
    }
    return scrollers;
  }

  private performScroll(
    trigger: 'user' | 'api',
    direction: WarBackToTopDirection,
  ): Promise<WarBackToTopScrollResult> {
    const outcome = (
      status: WarBackToTopScrollStatus,
      top: number,
    ): WarBackToTopScrollResult => ({ status, top, trigger });
    if (this.isConnected && !this.unbind) this.bind();
    const container = this.tracked;
    const view = this.view;
    if (container === undefined || !view || !this.isConnected)
      return Promise.resolve(outcome('unavailable', 0));
    let target: Element | null = null;
    if (direction === 'up' && this.target) {
      target = this.resolveElement(this.target);
      if (!target)
        return Promise.resolve(outcome('unavailable', this.readTop(container)));
    }
    const scrollers = this.buildScrollers(container, direction, target);
    const main = scrollers[0]!;
    const behavior = this.reducedMotion
      ? 'auto'
      : enumOr(this.scrollBehavior, SCROLL_BEHAVIORS, 'smooth');
    const follow = this.dynamicHeight === 'follow';
    let duration = this.adaptiveDuration
      ? adaptiveDuration(
          Math.abs(main.target() - main.read()),
          this.speedPxPerMs,
          this.minDurationMs,
          this.maxDurationMs,
        )
      : clamp(this.durationMs, 0, 10_000, 0);
    if (follow && duration === 0) duration = FOLLOW_DURATION_MS;
    const animate = behavior === 'smooth' && duration > 0;
    const top = Math.round(main.target());
    if (
      !this.emit<WarBackToTopScrollDetail>(
        'scroll-to-top',
        {
          behavior,
          container,
          trigger,
          direction,
          top,
          target,
          durationMs: animate ? duration : 0,
        },
        { cancelable: true },
      )
    ) {
      return Promise.resolve(outcome('canceled', main.read()));
    }
    this.active?.stop('superseded');

    let done: Promise<WarBackToTopScrollStatus> = Promise.resolve('completed');
    if (behavior === 'smooth') {
      if (!animate)
        for (const s of scrollers) s.write(Math.round(s.target()), 'smooth');
      const motion = startMotion(
        view,
        scrollers,
        animate
          ? {
              kind: 'animate',
              durationMs: duration,
              ease: easingFunction(this.easing),
              follow,
            }
          : { kind: 'native' },
        this.interruptible,
      );
      this.active = motion;
      done = motion.done.finally(() => {
        if (this.active === motion) this.active = undefined;
      });
    } else {
      for (const s of scrollers) s.write(Math.round(s.target()), 'auto');
    }
    if (trigger === 'user') {
      this.returnFocus(
        this.resolveElement(this.focusTarget) ??
          container ??
          this.ownerDocument.body,
      );
    }
    return done.then((status) => {
      const result = outcome(status, main.read());
      this.emit<WarBackToTopScrollResult>('scroll-end', result);
      if (status === 'completed' && trigger === 'user') this.applyHash(target);
      return result;
    });
  }

  /** Optionally tidies the URL hash with the History API (no jump, router state kept). */
  private applyHash(target: Element | null): void {
    const view = this.view;
    if (!view || this.hashMode === 'keep') return;
    try {
      const { location, history } = view;
      let next = '';
      if (this.hashMode === 'set') {
        if (!target?.id) return;
        next = `#${encodeURIComponent(target.id)}`;
      }
      if (location.hash === next) return;
      const url = `${location.pathname}${location.search}${next}`;
      if (this.hashHistory === 'push')
        history.pushState(history.state, '', url);
      else history.replaceState(history.state, '', url);
    } catch {
      // Sandboxed or restricted documents may refuse history changes.
    }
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
    void this.performScroll('user', this.scrollDirection);
  };

  override render() {
    const name =
      this.label.trim() ||
      this.localize.message(
        this.scrollDirection === 'down' ? 'backToBottom' : 'backToTop',
      );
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
