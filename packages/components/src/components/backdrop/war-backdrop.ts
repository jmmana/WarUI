import { css, html, nothing, type PropertyValues } from 'lit';
import { styleMap } from 'lit/directives/style-map.js';
import { devWarn } from '../../base/dev-warn.js';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import { enumOr } from '../../base/variants.js';
import {
  DEFAULT_DURATION,
  MAX_DELAY,
  MAX_DURATION,
  WAR_BACKDROP_CAUSES,
  WAR_BACKDROP_LAYERS,
  WAR_BACKDROP_SHAPES,
  WAR_BACKDROP_STACKS,
  WAR_BACKDROP_TRANSITIONS,
  parseBackground,
  parseBlur,
  parseColor,
  parseEasing,
  parseMs,
  parseOpacity,
  parseZIndex,
  spotlightPath,
  toNumber,
  type Hole,
  type WarBackdropLayer,
} from './backdrop-values.js';
import {
  joinStack,
  leaveStack,
  stackPosition,
  stackSize,
} from './backdrop-stack.js';

export {
  WAR_BACKDROP_LAYERS,
  type WarBackdropLayer,
} from './backdrop-values.js';

export type WarBackdropCause = (typeof WAR_BACKDROP_CAUSES)[number];
export type WarBackdropState =
  'hidden' | 'pending' | 'opening' | 'open' | 'closing';
export interface WarBackdropEventDetail {
  cause: WarBackdropCause;
}
/** Resolves `true` when the image can be shown. Replaceable for tests. */
export type WarBackdropImageLoader = (url: string) => Promise<boolean>;

type Waiter = { want: boolean; resolve: (done: boolean) => void };
const SCROLL = { capture: true, passive: true } as const;

/**
 * Dimming layer that covers the page or a container. Decorative by default: the dim layer is `aria-hidden`,
 * it never moves or traps focus and never locks scrolling.
 * @tag war-backdrop
 * @attr {boolean} open - Requests the backdrop to be visible. After `delay` it becomes `opening`, then `open`. A cancelled `war-show` or `war-hide` puts it back.
 * @attr {number} opacity - Dim opacity from 0 to 1 (default 0.5, invalid values fall back, others are clamped). 0 is invisible but still intercepts pointer events.
 * @attr {string} color - Dim colour: a hex, named, functional (`rgb()`, `oklch()`, `color-mix()`) or `var(--token)` colour. Invalid values are ignored and the `--war-backdrop-color` token applies.
 * @attr {number} blur - Blur of the content behind in px (0 to 40). Without `backdrop-filter` support, under `prefers-reduced-transparency` or forced colours the layer gets a more opaque fill instead.
 * @attr {string} background - A `linear|radial|conic-gradient(...)` or an image URL (`https:`, same-origin path or `data:image/*`) that replaces the plain colour. Images load lazily on the first show; a failed image fires `war-background-error` and the colour stays.
 * @attr {string} container - CSS selector (or an element through the property) of an ancestor to cover instead of the viewport. The backdrop must be inside it; a static container becomes `position: relative` while covered and is restored exactly afterwards.
 * @attr {boolean} fixed - Covers the viewport with `position: fixed` (default true). `fixed="false"` uses `position: absolute` in the nearest positioned ancestor. A `container` always uses the absolute mode.
 * @attr {number} z-index - Explicit stacking value; replaces the layer value. The stack position is added to it.
 * @attr {string} layer - Named layer `base|dropdown|sticky|overlay|modal|popover|toast|tooltip` (default `overlay`), read from `--war-z-<layer>`.
 * @attr {string} stack - `shared` (default: only the top-most visible backdrop of the document dims, so overlays never darken twice) or `accumulate` (every backdrop dims, intensities add up).
 * @attr {string} transition - `fade|scale|slide|none` (default `fade`). Instant under `prefers-reduced-motion`.
 * @attr {number} duration - Transition time in ms (0 to 5000, default 200).
 * @attr {string} easing - `linear|ease|ease-in|ease-out|ease-in-out` or `cubic-bezier(...)` (default `ease-out`).
 * @attr {number} delay - Milliseconds to wait before showing; a hide inside the delay cancels the show without events.
 * @attr {number} min-duration - Minimum milliseconds visible once shown; an earlier hide waits for the rest.
 * @attr {string} spotlight - CSS selector (or an element through the property) of a target left uncovered. The hole neither dims nor blocks pointer events.
 * @attr {number} spotlight-padding - Space around the target in px (default 8).
 * @attr {string} spotlight-shape - `rect|rounded|circle` (default `rounded`).
 * @attr {number} spotlight-radius - Corner radius in px for `rounded` (default 8).
 * @attr {boolean} safe-area - Pads the slotted content with the device safe-area insets; the dim itself stays edge to edge.
 * @slot - Optional content (for example a spinner) centred above the dim layer.
 * @fires {CustomEvent<{cause:'property'|'method'|'escape'|'outside-click'}>} war-show - Cancelable, before showing (after any delay).
 * @fires {CustomEvent<{cause:'property'|'method'|'escape'|'outside-click'}>} war-shown - After the show transition ended.
 * @fires {CustomEvent<{cause:'property'|'method'|'escape'|'outside-click'}>} war-hide - Cancelable, before hiding; cancelling keeps it open.
 * @fires {CustomEvent<{cause:'property'|'method'|'escape'|'outside-click'}>} war-hidden - After the hide transition ended.
 * @fires {CustomEvent<{background:string}>} war-background-error - The background image failed to load.
 * @csspart base - Positioned layer.
 * @csspart dim - Dimming, blurring or background layer (`aria-hidden`).
 * @csspart content - Wrapper of the default slot.
 * @cssprop --war-backdrop-color - Dim colour (default `--war-color-scrim`).
 * @cssprop --war-backdrop-blur - Blur radius token used when `blur` is not set.
 * @cssprop --war-backdrop-blur-fallback-opacity - Opacity used when blur is unavailable (default 0.7).
 * @cssprop --war-backdrop-inset-top - Minimum top padding of the content (also `-end`, `-bottom`, `-start`).
 * @cssprop --war-z-overlay - Value of the `overlay` layer (also one token per layer).
 */
export class WarBackdrop extends WarElement {
  static override properties = {
    open: { type: Boolean, reflect: true },
    opacity: { type: Number },
    color: {},
    blurRadius: { type: Number, attribute: 'blur' },
    background: {},
    container: {},
    fixed: {
      converter: {
        fromAttribute: (value: string | null) => value !== 'false',
        toAttribute: (value: unknown) => (value ? '' : 'false'),
      },
    },
    zIndex: { type: Number, attribute: 'z-index' },
    layer: {},
    stack: {},
    transition: {},
    duration: { type: Number },
    easing: {},
    delay: { type: Number },
    minDuration: { type: Number, attribute: 'min-duration' },
    spotlight: {},
    spotlightPadding: { type: Number, attribute: 'spotlight-padding' },
    spotlightShape: { attribute: 'spotlight-shape' },
    spotlightRadius: { type: Number, attribute: 'spotlight-radius' },
    safeArea: { type: Boolean, attribute: 'safe-area' },
    phase: { state: true },
    hole: { state: true },
    failedImage: { state: true },
    loadedImage: { state: true },
  };

  static override styles = [
    WarElement.styles,
    css`
      :host {
        display: contents;
      }
      [part='base'] {
        display: none;
        position: fixed;
        inset: 0;
        overflow: hidden;
        overscroll-behavior: contain;
      }
      [part='base'].absolute {
        position: absolute;
      }
      [part='base'].visible {
        display: block;
      }
      .motion {
        position: absolute;
        inset: 0;
        animation-duration: var(--_duration, 200ms);
        animation-timing-function: var(--_easing, ease-out);
        animation-fill-mode: both;
      }
      .opening .motion {
        animation-name: war-backdrop-in;
      }
      .closing .motion {
        animation-name: war-backdrop-in;
        animation-direction: reverse;
      }
      .scale.opening .motion,
      .scale.closing .motion {
        animation-name: war-backdrop-scale;
      }
      .slide.opening .motion,
      .slide.closing .motion {
        animation-name: war-backdrop-slide;
      }
      .none .motion {
        animation: none;
      }
      @keyframes war-backdrop-in {
        from {
          opacity: 0;
        }
      }
      @keyframes war-backdrop-scale {
        from {
          opacity: 0;
          transform: scale(1.08);
        }
      }
      @keyframes war-backdrop-slide {
        from {
          transform: translateY(-100%);
        }
      }
      [part='dim'] {
        position: absolute;
        inset: 0;
        background-color: var(
          --_color,
          var(--war-backdrop-color, var(--war-color-scrim, oklch(0 0 0)))
        );
        background-image: var(--_image, none);
        background-size: cover;
        background-position: center;
        opacity: var(--_opacity, 0.5);
        transition: opacity var(--_duration, 200ms) var(--_easing, ease-out);
      }
      [part='dim'].covered {
        opacity: 0;
      }
      [part='dim'].blurred {
        backdrop-filter: blur(var(--_blur, var(--war-backdrop-blur, 0px)));
        -webkit-backdrop-filter: blur(
          var(--_blur, var(--war-backdrop-blur, 0px))
        );
      }
      @supports not (
        (backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))
      ) {
        [part='dim'].blurred:not(.covered) {
          opacity: max(
            var(--_opacity, 0.5),
            var(--war-backdrop-blur-fallback-opacity, 0.7)
          );
        }
      }
      @media (prefers-reduced-transparency: reduce) {
        [part='dim'].blurred {
          backdrop-filter: none;
          -webkit-backdrop-filter: none;
        }
        [part='dim'].blurred:not(.covered) {
          opacity: max(
            var(--_opacity, 0.5),
            var(--war-backdrop-blur-fallback-opacity, 0.7)
          );
        }
      }
      @media (forced-colors: active) {
        [part='dim'] {
          background: Canvas;
          background-image: none;
          backdrop-filter: none;
          -webkit-backdrop-filter: none;
          forced-color-adjust: none;
          opacity: 0.8;
        }
      }
      [part='content'] {
        position: absolute;
        inset: 0;
        display: grid;
        place-items: center;
        pointer-events: none;
        padding-block-start: var(--_inset-top, 0px);
        padding-inline-end: var(--_inset-end, 0px);
        padding-block-end: var(--_inset-bottom, 0px);
        padding-inline-start: var(--_inset-start, 0px);
      }
      .safe {
        --_inset-top: max(
          var(--war-backdrop-inset-top, 0px),
          env(safe-area-inset-top, 0px)
        );
        --_inset-end: max(
          var(--war-backdrop-inset-end, 0px),
          env(safe-area-inset-right, 0px)
        );
        --_inset-bottom: max(
          var(--war-backdrop-inset-bottom, 0px),
          env(safe-area-inset-bottom, 0px)
        );
        --_inset-start: max(
          var(--war-backdrop-inset-start, 0px),
          env(safe-area-inset-left, 0px)
        );
      }
      ::slotted(*) {
        pointer-events: auto;
      }
      @media (prefers-reduced-motion: reduce) {
        .motion {
          animation: none;
        }
        [part='dim'] {
          transition: none;
        }
      }
      @media print {
        [part='base'] {
          display: none;
        }
      }
    `,
  ];

  declare open: boolean;
  declare opacity: number;
  declare color: string;
  declare blurRadius: number;
  declare background: string;
  declare container: string | HTMLElement | null | undefined;
  declare fixed: boolean;
  declare zIndex: number | undefined;
  declare layer: string;
  declare stack: string;
  declare transition: string;
  declare duration: number;
  declare easing: string;
  declare delay: number;
  declare minDuration: number;
  declare spotlight: string | HTMLElement | null | undefined;
  declare spotlightPadding: number;
  declare spotlightShape: string;
  declare spotlightRadius: number;
  declare safeArea: boolean;
  declare private phase: WarBackdropState;
  declare private hole: Hole | undefined;
  declare private failedImage: string | undefined;
  declare private loadedImage: string | undefined;

  /** Image probe used for lazy loading; replace it to control loading (tests, service workers). */
  imageLoader: (url: string) => Promise<boolean> = (url) =>
    new Promise((resolve) => {
      const image = new (this.ownerDocument.defaultView?.Image ?? Image)();
      image.onload = () => resolve(true);
      image.onerror = () => resolve(false);
      image.src = url;
    });

  #wanted = false;
  #timer: ReturnType<typeof setTimeout> | undefined;
  #minTimer: ReturnType<typeof setTimeout> | undefined;
  #shownAt = 0;
  #lastPosition = 0;
  #waiters: Waiter[] = [];
  #positioned: { element: HTMLElement; previous: string } | undefined;
  #observer: ResizeObserver | undefined;
  #measureFrame: number | undefined;
  #requestedImage: string | undefined;

  constructor() {
    super();
    this.open = false;
    this.opacity = 0.5;
    this.color = '';
    this.blurRadius = 0;
    this.background = '';
    this.fixed = true;
    this.zIndex = undefined;
    this.layer = 'overlay';
    this.stack = 'shared';
    this.transition = 'fade';
    this.duration = DEFAULT_DURATION;
    this.easing = 'ease-out';
    this.delay = 0;
    this.minDuration = 0;
    this.spotlightPadding = 8;
    this.spotlightShape = 'rounded';
    this.spotlightRadius = 8;
    this.safeArea = false;
    this.phase = 'hidden';
  }

  /** Lifecycle state: `hidden | pending (waiting for delay) | opening | open | closing`. */
  get state(): WarBackdropState {
    return this.phase;
  }

  /** Whether the layer is currently on screen (opening, open or closing). */
  get visible(): boolean {
    return (
      this.phase === 'opening' ||
      this.phase === 'open' ||
      this.phase === 'closing'
    );
  }

  /** Where the layer sits: the viewport/positioned ancestor (`page`) or a `container`. */
  get scope(): 'page' | 'container' {
    return this.#container() ? 'container' : 'page';
  }

  /** Shows the backdrop. Resolves `true` once fully shown, `false` when cancelled, interrupted or hidden meanwhile. */
  show(): Promise<boolean> {
    return this.#request(true, 'method');
  }

  /** Hides the backdrop. `cause` is validated; resolves `true` once fully hidden, `false` when cancelled or reopened. */
  hide(cause?: WarBackdropCause): Promise<boolean> {
    return this.#request(false, enumOr(cause, WAR_BACKDROP_CAUSES, 'method'));
  }

  /** Re-measures the spotlight target, for example after layout changes the observers cannot see. */
  refresh(): void {
    this.#measure();
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this.#wanted = false;
    if (this.open) void this.#request(true, 'property');
  }

  override disconnectedCallback(): void {
    this.#clearTimers();
    leaveStack(this);
    this.#stopTracking();
    this.#releaseContainer();
    this.phase = 'hidden';
    this.#settle(false, true);
    this.#settle(true, false);
    this.#wanted = false;
    super.disconnectedCallback();
  }

  protected override willUpdate(changed: PropertyValues): void {
    if (changed.has('open') && this.isConnected && this.open !== this.#wanted)
      void this.#request(this.open, 'property');
    if (changed.has('background') || changed.has('phase')) this.#loadImage();
  }

  protected override updated(changed: PropertyValues): void {
    this.setAttribute('data-state', this.phase);
    this.setAttribute('data-scope', this.scope);
    const active = this.visible;
    if (active) this.#holdContainer();
    else this.#releaseContainer();
    if (
      changed.has('spotlight') ||
      changed.has('spotlightPadding') ||
      changed.has('spotlightShape') ||
      changed.has('spotlightRadius') ||
      changed.has('phase')
    ) {
      if (active && this.spotlight) this.#startTracking();
      else this.#stopTracking();
    }
  }

  // ----- request / transitions -----

  #request(want: boolean, cause: WarBackdropCause): Promise<boolean> {
    const result = new Promise<boolean>((resolve) =>
      this.#waiters.push({ want, resolve }),
    );
    this.#wanted = want;
    this.open = want;
    if (!this.isConnected) {
      if (!want) this.#settle(false, true);
      return result;
    }
    if (want) this.#wantOpen(cause);
    else this.#wantClose(cause);
    return result;
  }

  #wantOpen(cause: WarBackdropCause): void {
    clearTimeout(this.#minTimer);
    this.#minTimer = undefined;
    this.#settle(false, false);
    if (this.phase === 'open') this.#settle(true, true);
    if (this.phase === 'closing') {
      clearTimeout(this.#timer);
      this.#shownAt = Date.now();
      joinStack(this);
      this.#enter('opening', cause);
    } else if (this.phase === 'hidden') {
      const delay = parseMs(this.delay, 0, MAX_DELAY);
      if (delay === 0) this.#begin(cause);
      else {
        this.phase = 'pending';
        this.#timer = setTimeout(() => this.#begin(cause), delay);
      }
    }
  }

  #wantClose(cause: WarBackdropCause): void {
    if (this.phase === 'pending') {
      clearTimeout(this.#timer);
      this.phase = 'hidden';
      this.#settle(true, false);
      this.#settle(false, true);
      return;
    }
    if (this.phase !== 'opening' && this.phase !== 'open') {
      if (this.phase === 'hidden') this.#settle(false, true);
      return;
    }
    clearTimeout(this.#minTimer);
    const minimum = parseMs(this.minDuration, 0, MAX_DELAY);
    const wait = this.#shownAt + minimum - Date.now();
    if (wait > 0) this.#minTimer = setTimeout(() => this.#end(cause), wait);
    else this.#end(cause);
  }

  #begin(cause: WarBackdropCause): void {
    if (!this.emit('show', { cause }, { cancelable: true })) {
      this.phase = 'hidden';
      this.#wanted = false;
      this.open = false;
      this.#settle(true, false);
      return;
    }
    this.#shownAt = Date.now();
    joinStack(this);
    this.#enter('opening', cause);
  }

  #end(cause: WarBackdropCause): void {
    this.#minTimer = undefined;
    if (!this.emit('hide', { cause }, { cancelable: true })) {
      this.#wanted = true;
      this.open = true;
      this.#settle(false, false);
      return;
    }
    this.#lastPosition = Math.max(stackPosition(this), 0);
    leaveStack(this);
    this.#enter('closing', cause);
  }

  /** Runs the `opening`/`closing` phase; the phase ends after the duration, at once under reduced motion. */
  #enter(phase: 'opening' | 'closing', cause: WarBackdropCause): void {
    clearTimeout(this.#timer);
    this.phase = phase;
    const ms = this.#motionMs();
    const finish = () => {
      this.#timer = undefined;
      if (phase === 'opening') {
        this.phase = 'open';
        this.emit('shown', { cause });
        this.#settle(true, true);
      } else {
        this.phase = 'hidden';
        this.emit('hidden', { cause });
        this.#settle(false, true);
      }
    };
    if (ms === 0) finish();
    else this.#timer = setTimeout(finish, ms);
  }

  #motionMs(): number {
    const view = this.ownerDocument.defaultView;
    if (view?.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches)
      return 0;
    if (enumOr(this.transition, WAR_BACKDROP_TRANSITIONS, 'fade') === 'none')
      return 0;
    return parseMs(this.duration, DEFAULT_DURATION, MAX_DURATION);
  }

  #settle(want: boolean, done: boolean): void {
    const rest: Waiter[] = [];
    for (const waiter of this.#waiters) {
      if (waiter.want === want) waiter.resolve(done);
      else rest.push(waiter);
    }
    this.#waiters = rest;
  }

  #clearTimers(): void {
    clearTimeout(this.#timer);
    clearTimeout(this.#minTimer);
    this.#timer = this.#minTimer = undefined;
  }

  // ----- scope -----

  #container(): HTMLElement | undefined {
    const value = this.container;
    let found: Element | null | undefined;
    if (value instanceof Element) found = value;
    else if (typeof value === 'string' && value.trim()) {
      try {
        found =
          this.parentElement?.closest(value) ??
          (this.getRootNode() as Document | ShadowRoot).querySelector?.(value);
      } catch {
        devWarn('war-backdrop', `invalid container selector "${value}".`);
      }
    }
    if (!(found instanceof HTMLElement)) return undefined;
    if (!found.contains(this)) {
      devWarn(
        'war-backdrop',
        'the container must contain the backdrop; covering the page instead.',
      );
      return undefined;
    }
    return found;
  }

  #holdContainer(): void {
    const element = this.#container();
    if (this.#positioned && this.#positioned.element !== element)
      this.#releaseContainer();
    if (!element || this.#positioned) return;
    const view = this.ownerDocument.defaultView;
    const position = view?.getComputedStyle(element).position;
    if (!position || position === 'static') {
      this.#positioned = { element, previous: element.style.position };
      element.style.position = 'relative';
    }
  }

  #releaseContainer(): void {
    if (!this.#positioned) return;
    const { element, previous } = this.#positioned;
    this.#positioned = undefined;
    if (previous) element.style.position = previous;
    else element.style.removeProperty('position');
  }

  // ----- spotlight -----

  #target(): HTMLElement | undefined {
    const value = this.spotlight;
    if (value instanceof HTMLElement) return value;
    if (typeof value !== 'string' || !value.trim()) return undefined;
    try {
      const root = this.getRootNode() as Document | ShadowRoot;
      return root.querySelector<HTMLElement>(value) ?? undefined;
    } catch {
      devWarn('war-backdrop', `invalid spotlight selector "${value}".`);
      return undefined;
    }
  }

  #startTracking(): void {
    this.#stopTracking();
    const view = this.ownerDocument.defaultView;
    const schedule = () => {
      if (this.#measureFrame !== undefined) return;
      const raf = view?.requestAnimationFrame?.bind(view);
      if (!raf) return this.#measure();
      this.#measureFrame = raf(() => {
        this.#measureFrame = undefined;
        this.#measure();
      });
    };
    view?.addEventListener('resize', schedule);
    view?.addEventListener('scroll', schedule, SCROLL);
    const target = this.#target();
    if (typeof ResizeObserver !== 'undefined') {
      this.#observer = new ResizeObserver(schedule);
      if (target) this.#observer.observe(target);
      this.#observer.observe(this);
    }
    this.#untrack = () => {
      view?.removeEventListener('resize', schedule);
      view?.removeEventListener('scroll', schedule, SCROLL);
    };
    this.#measure();
  }
  #untrack: (() => void) | undefined;

  #stopTracking(): void {
    this.#untrack?.();
    this.#untrack = undefined;
    this.#observer?.disconnect();
    this.#observer = undefined;
    const view = this.ownerDocument.defaultView;
    if (this.#measureFrame !== undefined)
      view?.cancelAnimationFrame?.(this.#measureFrame);
    this.#measureFrame = undefined;
    if (this.hole) this.hole = undefined;
  }

  #measure(): void {
    const target = this.#target();
    const base = this.renderRoot.querySelector<HTMLElement>('[part="base"]');
    if (!target || !base || !this.visible) {
      if (this.hole) this.hole = undefined;
      return;
    }
    if (!target.isConnected) {
      this.hole = undefined;
      return;
    }
    const t = target.getBoundingClientRect();
    const b = base.getBoundingClientRect();
    const pad = Math.max(toNumber(this.spotlightPadding) ?? 8, 0);
    const hole = {
      x: t.left - b.left - pad,
      y: t.top - b.top - pad,
      width: t.width + pad * 2,
      height: t.height + pad * 2,
    };
    const old = this.hole;
    if (
      !old ||
      old.x !== hole.x ||
      old.y !== hole.y ||
      old.width !== hole.width ||
      old.height !== hole.height
    )
      this.hole = hole;
  }

  // ----- background image -----

  #loadImage(): void {
    const fill = parseBackground(this.background);
    if (!fill || fill.kind !== 'image' || !this.visible) return;
    if (this.#requestedImage === fill.url) return;
    const url = (this.#requestedImage = fill.url);
    void this.imageLoader(url).then(
      (ok) => this.#imageDone(url, ok),
      () => this.#imageDone(url, false),
    );
  }

  #imageDone(url: string, ok: boolean): void {
    if (this.#requestedImage !== url) return;
    if (ok) {
      this.loadedImage = url;
      this.failedImage = undefined;
    } else {
      this.failedImage = url;
      this.loadedImage = undefined;
      this.emit('background-error', { background: url });
    }
  }

  // ----- render -----

  protected override render() {
    const transition = enumOr(
      this.transition,
      WAR_BACKDROP_TRANSITIONS,
      'fade',
    );
    const layer = enumOr(
      this.layer,
      Object.keys(WAR_BACKDROP_LAYERS) as WarBackdropLayer[],
      'overlay',
    );
    const stack = enumOr(this.stack, WAR_BACKDROP_STACKS, 'shared');
    const explicit = parseZIndex(this.zIndex);
    const position =
      stackPosition(this) >= 0 ? stackPosition(this) : this.#lastPosition;
    const baseZ =
      explicit === undefined
        ? `var(--war-z-${layer}, ${WAR_BACKDROP_LAYERS[layer]})`
        : `${explicit}`;
    const top = this.#isTop();
    const color = parseColor(this.color);
    const blur = parseBlur(this.blurRadius);
    const fill = parseBackground(this.background);
    const image =
      fill?.kind === 'image'
        ? this.loadedImage === fill.url
          ? `url("${fill.url}")`
          : undefined
        : fill?.css;
    const style = styleMap({
      'z-index': `calc(${baseZ} + ${position})`,
      '--_opacity': String(parseOpacity(this.opacity)),
      '--_duration': `${this.#motionMs()}ms`,
      '--_easing': parseEasing(this.easing),
      ...(color ? { '--_color': color } : {}),
      ...(blur > 0 ? { '--_blur': `${blur}px` } : {}),
      ...(image ? { '--_image': image } : {}),
    });
    const classes = [
      this.phase,
      transition,
      this.visible ? 'visible' : '',
      this.scope === 'container' || !this.fixed ? 'absolute' : '',
      this.safeArea ? 'safe' : '',
    ]
      .filter(Boolean)
      .join(' ');
    const dim = [
      blur > 0 ? 'blurred' : '',
      stack === 'shared' && !top ? 'covered' : '',
    ]
      .filter(Boolean)
      .join(' ');
    const clip =
      this.hole && this.spotlight
        ? spotlightPath(
            this.hole,
            enumOr(this.spotlightShape, WAR_BACKDROP_SHAPES, 'rounded'),
            Math.max(toNumber(this.spotlightRadius) ?? 8, 0),
          )
        : undefined;
    return html`<div part="base" class=${classes} style=${style}>
      <div class="motion">
        <div
          part="dim"
          class=${dim}
          aria-hidden="true"
          style=${clip ? `clip-path: ${clip}` : nothing}
        ></div>
        <div part="content"><slot></slot></div>
      </div>
    </div>`;
  }

  /** Top-most of the stack; a closing backdrop (already off the stack) only dims while nothing else is stacked. */
  #isTop(): boolean {
    const position = stackPosition(this);
    const size = stackSize(this.ownerDocument);
    return position < 0 ? size === 0 : position === size - 1;
  }
}

defineWarElement('backdrop', WarBackdrop);
