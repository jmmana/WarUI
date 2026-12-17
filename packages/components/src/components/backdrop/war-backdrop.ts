import type * as Portal from './features/portal.js';
import type { PropertyValues } from 'lit';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import { LocalizeController } from '../../controllers/localize-controller.js';
import { lockScroll } from './backdrop-interaction.js';
import { DEFAULT_DURATION, WAR_BACKDROP_LAYERS, type Hole, type WarBackdropLayer } from './backdrop-values.js';
import { leaveStack } from './backdrop-stack.js';
import { en as backdropEnglish } from '@warlockcode/warui-core/i18n/messages/backdrop';
import { registerMessages } from '../../base/messages.js';
import { defineFeatures } from '../../base/features.js';
import type { WarBackdropCause, WarBackdropState, WarBackdropEventDetail } from './backdrop-types.js';
import { getBackdropHost } from './backdrop-host.js';
import { getBackdropInternals } from './backdrop-internals.js';
import { request, end, unlock, dismiss } from './backdrop-visibility.js';
import { onHover, onFocusState, onRegister, adaptive, onLayerKey, onKey } from './backdrop-events.js';
import { pending, container, releaseContainer, stopTracking } from './backdrop-status.js';
import { eta } from './backdrop-locale.js';
import { settle, later, clearTimers } from './backdrop-motion.js';

import { BACKDROP_LAYOUT_STYLES } from './backdrop-styles-layout.js';
import { BACKDROP_STATES_STYLES } from './backdrop-styles-states.js';
import { BACKDROP_THEME_STYLES } from './backdrop-styles-theme.js';
import { state, visible, scope, show, hide, refresh, registerDialog, toggle, layerPosition } from './backdrop-visibility.js';
import { nextStep, prevStep, endTour } from './backdrop-events.js';
import { retry, getPending, beginLoading, endLoading, succeed } from './backdrop-status.js';
import { setLocale, describe, describeChanges } from './backdrop-locale.js';
import { eventLog, getState, destroy, willUpdate, updated } from './backdrop-lifecycle.js';
import { render } from './backdrop-render.js';

export type { WarBackdropCause, WarBackdropState, WarBackdropEventDetail, WarBackdropImageLoader } from './backdrop-types.js';

registerMessages('backdrop', 'en', backdropEnglish);

export {
  WAR_BACKDROP_LAYERS,
  type WarBackdropLayer,
} from './backdrop-values.js';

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
  /** Loaded when one of their properties is set; `backdrop/full` loads all. */
  static override features = defineFeatures({
    formatting: {
      props: {
        messages: undefined,
        pseudo: false,
        numberFormat: 'standard',
        numberingSystem: undefined,
        eta: undefined,
        etaMode: 'absolute',
        calendar: undefined,
        timeZone: undefined,
        amount: undefined,
        currency: undefined,
        unit: undefined,
        unitSystem: 'metric',
        showCount: false,
        maxLabel: undefined,
        locale: undefined,
      },
      load: () => import('./features/formatting.js'),
    },
    tour: {
      props: { tour: undefined, tourStep: 0 },
      load: () => import('./features/tour.js'),
    },
    status: {
      props: {
        loading: false,
        message: undefined,
        detail: undefined,
        progress: undefined,
        steps: undefined,
        step: 0,
        cancelAfter: undefined,
        cancelLabel: '',
        timeout: undefined,
        errorMessage: '',
        retryLabel: '',
        skeleton: false,
        skeletonLines: 3,
        successDuration: 800,
        busyText: undefined,
        doneText: undefined,
        showCount: false,
        amount: undefined,
        eta: undefined,
        verbosity: 'brief',
      },
      load: () => import('./features/status.js'),
    },
    spotlight: {
      props: {
        spotlight: undefined,
        spotlightPadding: 8,
        spotlightShape: 'rounded',
        spotlightRadius: 8,
      },
      load: () => import('./features/spotlight.js'),
    },
    portal: {
      props: { portal: false, routeRule: 'keep', theme: 'auto' },
      load: () => import('./features/portal.js'),
    },
  });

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
    dismissOnClick: { type: Boolean, attribute: 'dismiss-on-click' },
    dismissOnEscape: { type: Boolean, attribute: 'dismiss-on-escape' },
    pointer: {},
    lockScroll: { type: Boolean, attribute: 'lock-scroll' },
    swipe: {},
    swipeThreshold: { type: Number, attribute: 'swipe-threshold' },
    passive: { type: Boolean, reflect: true },
    closeButton: { attribute: 'close-button' },
    closeLabel: { attribute: 'close-label' },
    modal: { type: Boolean, reflect: true },
    messages: { attribute: false },
    pseudo: { type: Boolean, reflect: true },
    locale: { reflect: true },
    textDirection: { attribute: 'direction', reflect: true },
    numberFormat: { attribute: 'number-format' },
    numberingSystem: { attribute: 'numbering-system' },
    eta: {},
    etaMode: { attribute: 'eta-mode' },
    calendar: {},
    timeZone: { attribute: 'time-zone' },
    amount: { type: Number },
    currency: {},
    unit: {},
    unitSystem: { attribute: 'unit-system' },
    showCount: { type: Boolean, attribute: 'show-count' },
    maxLabel: { type: Number, attribute: 'max-label' },
    writingMode: { attribute: 'writing-mode', reflect: true },
    theme: { reflect: true },
    density: { reflect: true },
    size: { reflect: true },
    label: { reflect: true },
    description: { reflect: true },
    textAlt: { attribute: 'text-alt', reflect: true },
    verbosity: { reflect: true },
    motion: { reflect: true },
    trapFocus: { type: Boolean, attribute: 'trap-focus' },
    focusFallback: { attribute: 'focus-fallback' },
    closeHint: { attribute: 'close-hint' },
    hintOpen: { state: true },
    edge: { reflect: true },
    adaptiveDim: { type: Number, attribute: 'adaptive-dim' },
    adaptiveThreshold: { type: Number, attribute: 'adaptive-threshold' },
    tour: { attribute: false },
    tourStep: { type: Number, attribute: 'tour-step' },
    focusContent: { type: Boolean, attribute: 'focus-content' },
    focusTarget: { attribute: 'focus-target' },
    inertPage: { type: Boolean, attribute: 'inert-page' },
    inertScope: { attribute: 'inert-scope' },
    portal: { type: Boolean },
    routeRule: { attribute: 'route-rule' },
    print: { reflect: true },
    lightDim: { state: true },
    loading: { type: Boolean, reflect: true },
    message: {},
    detail: {},
    progress: { type: Number },
    steps: {},
    step: { type: Number },
    cancelAfter: { type: Number, attribute: 'cancel-after' },
    cancelLabel: { attribute: 'cancel-label' },
    timeout: { type: Number },
    errorMessage: { attribute: 'error-message' },
    retryLabel: { attribute: 'retry-label' },
    skeleton: { type: Boolean },
    skeletonLines: { type: Number, attribute: 'skeleton-lines' },
    successDuration: { type: Number, attribute: 'success-duration' },
    busyText: { attribute: 'busy-text' },
    doneText: { attribute: 'done-text' },
    shownProgress: { state: true },
    canCancel: { state: true },
    failed: { state: true },
    succeeded: { state: true },
    liveText: { state: true },
    pendingCount: { state: true },
    align: {},
    passZones: { attribute: 'pass-zones' },
    hoverDismiss: { type: Number, attribute: 'hover-dismiss' },
    propagation: {},
    phase: { state: true },
    hole: { state: true },
    failedImage: { state: true },
    loadedImage: { state: true },
  };

  static override styles = [
    WarElement.styles,
    BACKDROP_LAYOUT_STYLES,
    BACKDROP_STATES_STYLES,
    BACKDROP_THEME_STYLES,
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

  declare dismissOnClick: boolean;

  declare dismissOnEscape: boolean;

  declare pointer: string;

  declare lockScroll: boolean;

  declare swipe: string;

  declare swipeThreshold: number;

  declare passive: boolean;

  declare closeButton: string;

  declare closeLabel: string;

  declare modal: boolean;

  declare messages: Readonly<Record<string, string>> | undefined;

  declare pseudo: boolean;

  declare locale: string | undefined;

  declare textDirection: 'auto' | 'ltr' | 'rtl';

  declare numberFormat: 'standard' | 'compact';

  declare numberingSystem: string | undefined;

  declare eta: string | number | Date | undefined;

  declare etaMode: 'absolute' | 'relative';

  declare calendar: string | undefined;

  declare timeZone: string | undefined;

  declare amount: number | undefined;

  declare currency: string | undefined;

  declare unit: string | undefined;

  declare unitSystem: 'metric' | 'imperial';

  declare showCount: boolean;

  declare maxLabel: number | undefined;

  declare writingMode: 'horizontal-tb' | 'vertical-rl' | 'vertical-lr';

  declare theme: 'auto' | 'light' | 'dark' | 'high-contrast';

  declare density: 'compact' | 'comfortable' | 'spacious';

  declare size: 'sm' | 'md' | 'lg';

  declare label: string | undefined;

  declare description: string | undefined;

  declare textAlt: 'visible' | 'sr' | undefined;

  declare verbosity: 'off' | 'brief' | 'verbose';

  declare motion: 'auto' | 'reduce' | 'full';

  declare trapFocus: boolean;

  declare focusFallback: string | undefined;

  declare closeHint: string | undefined;

  declare private hintOpen: boolean;

  declare edge: 'start' | 'end' | 'top' | 'bottom' | undefined;

  declare adaptiveDim: number | undefined;

  declare adaptiveThreshold: number;

  declare tour:
    readonly { target: string; title?: string; text?: string }[] | undefined;

  declare tourStep: number;

  declare focusContent: boolean;

  declare focusTarget: string | undefined;

  declare inertPage: boolean;

  declare inertScope: string | undefined;

  declare portal: boolean;

  declare routeRule: 'keep' | 'close';

  declare print: 'hide' | 'show' | undefined;

  declare private lightDim: number | undefined;

  private readonly i18n = new LocalizeController(this);

  declare loading: boolean;

  declare message: string | undefined;

  declare detail: string | undefined;

  declare progress: number | undefined;

  declare steps: string | readonly string[] | undefined;

  declare step: number;

  declare cancelAfter: number | undefined;

  declare cancelLabel: string;

  declare timeout: number | undefined;

  declare errorMessage: string;

  declare retryLabel: string;

  declare skeleton: boolean;

  declare skeletonLines: number;

  declare successDuration: number;

  declare busyText: string | undefined;

  declare doneText: string | undefined;

  declare private shownProgress: number | undefined;

  declare private canCancel: boolean;

  declare private failed: boolean;

  declare private succeeded: boolean;

  declare private liveText: string;

  declare private pendingCount: number;

  declare align: string;

  declare passZones: string;

  declare hoverDismiss: number;

  declare propagation: string;

  /** Hook asked before a user dismissal; return or resolve `false` to keep the backdrop open. */
  beforeDismiss: (() => boolean | Promise<boolean>) | undefined;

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

  constructor() {
    super();
    const internals = getBackdropInternals(this);
    this.open = false;
    this.dismissOnClick = false;
    this.dismissOnEscape = false;
    this.pointer = 'block';
    this.lockScroll = false;
    this.swipe = 'none';
    this.swipeThreshold = 60;
    this.passive = false;
    this.closeButton = '';
    this.closeLabel = '';
    this.modal = false;
    this.pseudo = false;
    this.textDirection = 'auto';
    this.numberFormat = 'standard';
    this.etaMode = 'absolute';
    this.unitSystem = 'metric';
    this.showCount = false;
    this.writingMode = 'horizontal-tb';
    this.theme = 'auto';
    this.density = 'comfortable';
    this.size = 'md';
    this.verbosity = 'brief';
    this.motion = 'auto';
    this.trapFocus = false;
    this.hintOpen = false;
    this.adaptiveThreshold = 40000;
    this.tourStep = 0;
    this.focusContent = false;
    this.inertPage = false;
    this.portal = false;
    this.routeRule = 'keep';
    this.loading = false;
    this.step = 0;
    this.cancelLabel = '';
    this.errorMessage = '';
    this.retryLabel = '';
    this.skeleton = false;
    this.skeletonLines = 3;
    this.successDuration = 800;
    this.canCancel = false;
    this.failed = false;
    this.succeeded = false;
    this.liveText = '';
    this.pendingCount = 0;
    this.align = 'center';
    this.passZones = '';
    this.hoverDismiss = 0;
    this.propagation = 'pass';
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
    for (const name of ['show', 'shown', 'hide', 'hidden'])
      this.addEventListener(`war-${name}`, (event) => {
        const cause = (event as CustomEvent<WarBackdropEventDetail>).detail
          ?.cause;
        internals.eventLog.push(`${name}:${cause ?? ''}`);
        if (internals.eventLog.length > 50) internals.eventLog.shift();
      });
  }

  /** Recent visibility events, newest last (at most 50), for tests and diagnostics. */
  get eventLog(): readonly string[] { return eventLog(getBackdropHost(this)); }

  /** A snapshot of the state for tests; it does not depend on the markup. */
  getState(): { state: string; visible: boolean; loading: boolean; failed: boolean; modal: boolean; } { return getState(getBackdropHost(this)); }

  /** Releases listeners, timers and observers now; the element can be attached again later. */
  destroy(): void { destroy(getBackdropHost(this)); }

  /** Lifecycle state: `hidden | pending (waiting for delay) | opening | open | closing`. */
  get state(): WarBackdropState { return state(getBackdropHost(this)); }

  /** Whether the layer is currently on screen (opening, open or closing). */
  get visible(): boolean { return visible(getBackdropHost(this)); }

  /** Where the layer sits: the viewport/positioned ancestor (`page`) or a `container`. */
  get scope(): 'page' | 'container' { return scope(getBackdropHost(this)); }

  /** Shows the backdrop. Resolves `true` once fully shown, `false` when cancelled, interrupted or hidden meanwhile. */
  show(): Promise<boolean> { return show(getBackdropHost(this)); }

  /** Hides the backdrop. `cause` is validated; resolves `true` once fully hidden, `false` when cancelled or reopened. */
  hide(cause?: WarBackdropCause): Promise<boolean> { return hide(getBackdropHost(this), cause); }

  /** Re-measures the spotlight target, for example after layout changes the observers cannot see. */
  refresh(): void { refresh(getBackdropHost(this)); }

  override connectedCallback(): void {
    const internals = getBackdropInternals(this);
    super.connectedCallback();
    if (this.feature<typeof Portal>('portal')?.isMoving(this)) return;
    this.addEventListener('keydown', internals.onLayerKey);
    this.addEventListener('mouseenter', internals.onHover);
    this.addEventListener('mouseleave', internals.onHover);
    this.addEventListener('focusin', internals.onFocusState);
    this.addEventListener('focusout', internals.onFocusState);
    this.ownerDocument.addEventListener('keydown', internals.onKey);
    this.ownerDocument.addEventListener(
      'war-backdrop-register',
      internals.onRegister,
    );
    if (this.routeRule === 'close')
      this.feature<typeof Portal>('portal')?.startRouteWatch(this);
    internals.wanted = false;
    if (this.open) void request(getBackdropHost(this), true, 'property');
  }

  override disconnectedCallback(): void {
    const internals = getBackdropInternals(this);
    if (this.feature<typeof Portal>('portal')?.isMoving(this)) {
      super.disconnectedCallback();
      return;
    }
    this.removeEventListener('keydown', internals.onLayerKey);
    this.removeEventListener('mouseenter', internals.onHover);
    this.removeEventListener('mouseleave', internals.onHover);
    this.removeEventListener('focusin', internals.onFocusState);
    this.removeEventListener('focusout', internals.onFocusState);
    this.ownerDocument.removeEventListener('keydown', internals.onKey);
    this.ownerDocument.removeEventListener(
      'war-backdrop-register',
      internals.onRegister,
    );
    this.feature<typeof Portal>('portal')?.stopRouteWatch(this);
    internals.restoreInert?.();
    internals.restoreInert = undefined;
    unlock(getBackdropHost(this));
    clearTimeout(internals.hoverTimer);
    clearTimers(getBackdropHost(this));
    leaveStack(this);
    stopTracking(getBackdropHost(this));
    releaseContainer(getBackdropHost(this));
    this.phase = 'hidden';
    settle(getBackdropHost(this), false, true);
    settle(getBackdropHost(this), true, false);
    internals.wanted = false;
    super.disconnectedCallback();
  }

  protected override willUpdate(changed: PropertyValues): void { willUpdate(getBackdropHost(this), changed); }

  protected override updated(changed: PropertyValues): void { updated(getBackdropHost(this), changed); }

  /** Links a dialog to this backdrop: user dismissals first ask the dialog through `war-dialog-dismiss`. */
  registerDialog(dialog: HTMLElement): () => void { return registerDialog(getBackdropHost(this), dialog); }

  /** Opens or closes depending on the current state. */
  toggle(): Promise<boolean> { return toggle(getBackdropHost(this)); }

  /** 1-based place in the stack of visible layers, or 0 when hidden. */
  get layerPosition(): number { return layerPosition(getBackdropHost(this)); }

  /** Switches language and direction at run time; state and focus are kept. */
  setLocale(locale: string, direction?: 'ltr' | 'rtl' | 'auto'): void { setLocale(getBackdropHost(this), locale, direction); }

  /** The layer as readable text: name, state, position, message, progress and step. */
  describe(): string { return describe(getBackdropHost(this)); }

  /** What changed since the last request, in words; clears the record and fires `war-change-summary`. */
  describeChanges(): string { return describeChanges(getBackdropHost(this)); }

  nextStep(): void { nextStep(getBackdropHost(this)); }

  prevStep(): void { prevStep(getBackdropHost(this)); }

  /** Ends the tour and hides the backdrop. */
  endTour(): Promise<boolean> { return endTour(getBackdropHost(this)); }

  /** Retries after a timeout: clears the error, restarts the timer and fires `war-retry`. */
  retry(): void { retry(getBackdropHost(this)); }

  /** Counted loading: the backdrop shows on the first request and hides when every one has ended. */
  get pending(): number { return getPending(getBackdropHost(this)); }

  beginLoading(): number { return beginLoading(getBackdropHost(this)); }

  endLoading(): number { return endLoading(getBackdropHost(this)); }

  /** Shows a success mark for `success-duration` ms, then hides. */
  succeed(): Promise<boolean> { return succeed(getBackdropHost(this)); }

  protected override render() { return render(getBackdropHost(this)); }
}

defineWarElement('backdrop', WarBackdrop);
