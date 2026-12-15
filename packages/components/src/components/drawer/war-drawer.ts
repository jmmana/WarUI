import { html, nothing, type PropertyValues } from 'lit';
import { devWarn, WarUITestMode } from '../../base/dev-warn.js';
import { defineWarElement } from '../../base/registration.js';
import { enumOr } from '../../base/variants.js';
import { WarElement } from '../../base/war-element.js';
import {
  LocalizeController,
  registerSharedMessages,
} from '../../controllers/localize-controller.js';
import { drawerStyles } from './drawer-styles.js';
import {
  DrawerSwipe,
  type WarDrawerDragRegion,
  type WarDrawerSwipeDetail,
} from './drawer-swipe.js';
import { en as drawerEnglish } from '@warlockcode/warui-core/i18n/messages/drawer';
import { registerMessages } from '../../base/messages.js';

registerMessages('drawer', 'en', drawerEnglish);

export type WarDrawerPlacement =
  'left' | 'right' | 'top' | 'bottom' | 'start' | 'end';
export type WarDrawerMode = 'temporary' | 'persistent' | 'permanent';
export type WarDrawerBackdrop = 'dimmed' | 'transparent' | 'none';
export type WarDrawerState = 'closed' | 'opening' | 'open' | 'closing';
/**
 * Why the drawer opened or closed. Built-in values are `escape`, `backdrop`,
 * `button`, `programmatic` and `initial`; custom strings are preserved.
 */
export type WarDrawerReason = string;
/** How an open non-modal drawer treats the page content next to it. */
export type WarDrawerContentBehavior = 'overlay' | 'push' | 'shrink' | 'reveal';
/** Modes by minimum viewport width, for example `{0:'temporary',900:'permanent'}`. */
export type WarDrawerModeMap = Record<number, WarDrawerMode>;
export interface WarDrawerMetrics {
  mode: WarDrawerMode;
  open: boolean;
  placement: 'left' | 'right' | 'top' | 'bottom';
  /** Rendered width (side drawers) or height, in pixels; 0 while closed. */
  size: number;
}
export interface WarDrawerOptions {
  heading?: string;
  description?: string;
  /** Text or a node placed in the body. */
  content?: string | Node;
  /** Any other drawer properties, for example `{placement: 'left'}`. */
  props?: Partial<WarDrawer>;
  /** Where to append the element; defaults to `document.body`. */
  parent?: HTMLElement;
  /** `shared` mounts every service drawer in one lazily created host that is removed with the last drawer. */
  portalHost?: 'shared' | 'own';
}
export interface WarDrawerRef {
  readonly element: WarDrawer;
  readonly closed: Promise<WarDrawerResult>;
  close(result?: unknown): Promise<WarDrawerOutcome>;
  update(options: Omit<WarDrawerOptions, 'parent'>): void;
}
export type WarDrawerModeBasis = 'viewport' | 'container';
export interface WarDrawerModeDetail {
  previous: WarDrawerMode;
  mode: WarDrawerMode;
}

export interface WarDrawerOutcome {
  completed: boolean;
  cancelled: boolean;
  interrupted: boolean;
  reason: WarDrawerReason;
}
export interface WarDrawerResult {
  reason: WarDrawerReason;
  result: unknown;
}
export interface WarDrawerLifecycleDetail {
  reason: WarDrawerReason;
  result?: unknown;
  /** Before-events only: delay the action; resolving `false` or rejecting cancels it. */
  waitUntil?: (promise: Promise<unknown>) => void;
}
export interface WarDrawerOpenChangeDetail {
  open: boolean;
  reason: WarDrawerReason;
}
export interface WarDrawerStateDetail {
  previous: WarDrawerState;
  current: WarDrawerState;
}
export interface WarDrawerBackdropDetail {
  originalEvent: MouseEvent;
}
export interface WarDrawerSizeDetail {
  size: number;
}
export interface WarDrawerResizeDetail {
  /** CSS length now applied, for example `360px`. */
  size: string;
}
export interface WarDrawerSnapDetail {
  index: number;
  size: string;
}
/** Sizes by minimum viewport width in pixels, for example `{0:'100%',640:'24rem'}`. */
export type WarDrawerSizeMap = Record<number, string>;

/** Drawers that currently hold the page scroll, and how to give it back. */
const scrollLocks = new Set<WarDrawer>();
let unlockPage: (() => void) | undefined;

function holdScroll(drawer: WarDrawer, hold: boolean): void {
  if (hold) scrollLocks.add(drawer);
  else scrollLocks.delete(drawer);
  if (scrollLocks.size && !unlockPage) {
    const page = document.documentElement;
    const { overflow, paddingRight } = page.style;
    const bar = window.innerWidth - page.clientWidth;
    page.style.overflow = 'hidden';
    if (bar > 0) page.style.paddingRight = `${bar}px`;
    unlockPage = () => Object.assign(page.style, { overflow, paddingRight });
  } else if (!scrollLocks.size && unlockPage) {
    unlockPage();
    unlockPage = undefined;
  }
}

const PLACEMENTS = ['left', 'right', 'top', 'bottom', 'start', 'end'] as const;
const MODES = ['temporary', 'persistent', 'permanent'] as const;
const BACKDROPS = ['dimmed', 'transparent', 'none'] as const;

const DIRECTION_SCAN_LIMIT = 500;

type Source = 'method' | 'user' | 'prop';

const outcome = (
  reason: WarDrawerReason,
  part: Partial<WarDrawerOutcome> = {},
): WarDrawerOutcome => ({
  completed: false,
  cancelled: false,
  interrupted: false,
  reason,
  ...part,
});

/**
 * Panel that slides in from an edge of the viewport or of its container.
 * @tag war-drawer
 * @slot - Body content.
 * @slot header - Title area, next to the close button.
 * @slot header-actions - Controls before the close button.
 * @slot footer - Actions pinned to the bottom.
 *
 * A direct child `<template>` is lazy content: it is mounted on the first open.
 * @fires {CustomEvent<WarDrawerLifecycleDetail>} war-content-ready - Template content was mounted.
 * @fires {CustomEvent<WarDrawerLifecycleDetail>} war-content-destroyed - Template content was removed after closing.
 * @fires {CustomEvent<WarDrawerLifecycleDetail>} war-before-open - Cancelable; fires before the drawer leaves `closed`.
 * @fires {CustomEvent<WarDrawerLifecycleDetail>} war-before-close - Cancelable; fires for every close reason.
 * @fires {CustomEvent<WarDrawerOpenChangeDetail>} war-open-change - The open state changed, or should change in controlled mode.
 * @fires {CustomEvent<WarDrawerLifecycleDetail>} war-after-open - The enter transition completed.
 * @fires {CustomEvent<WarDrawerLifecycleDetail>} war-after-close - The exit transition completed and focus was restored.
 * @fires {CustomEvent<WarDrawerStateDetail>} war-state-change - `state` changed.
 * @fires {CustomEvent<WarDrawerBackdropDetail>} war-backdrop-click - The backdrop was clicked.
 * @fires {CustomEvent<WarDrawerSizeDetail>} war-size-change - The resolved size in pixels changed.
 * @fires {CustomEvent<WarDrawerResizeDetail>} war-resize - The user resized the drawer with the handle.
 * @fires {CustomEvent<WarDrawerSnapDetail>} war-snap-change - The drawer moved to another snap point.
 * @fires {CustomEvent<WarDrawerModeDetail>} war-mode-change - `modeMap` switched the mode.
 * @fires {CustomEvent<WarDrawerSwipeDetail>} war-swipe-start - Cancelable; a swipe is about to move the drawer.
 * @fires {CustomEvent<WarDrawerSwipeDetail>} war-swipe-move - Live drag progress.
 * @fires {CustomEvent<WarDrawerSwipeDetail>} war-swipe-end - The pointer was released.
 * @fires {CustomEvent<{scrollTop: number}>} war-scroll-end - The body was scrolled to its end.
 * @fires {CustomEvent<object>} war-content-loaded - `loadContent` finished and its content was added.
 * @fires {CustomEvent<{message: string}>} war-content-error - `loadContent` failed.
 * @fires {CustomEvent<{open: boolean}>} war-hydrated - A drawer that starts open finished its first open without replaying the animation.
 * @fires {CustomEvent<{duration: number, velocity: number}>} war-settle - `velocity-settle` chose the duration of the finishing motion.
 * @fires {CustomEvent<WarDrawerSwipeDetail>} war-swipe-cancel - The swipe was interrupted.
 * @cssprop --war-drawer-width - Default width of side drawers.
 * @cssprop --war-drawer-height - Default height of top and bottom drawers.
 * @cssprop --war-drawer-radius - Radius of the two inner corners.
 * @cssprop --war-drawer-elevation - Replaces the panel shadow.
 * @cssprop --war-drawer-padding - Body padding.
 * @cssprop --war-drawer-safe-top - Overrides the top safe-area inset.
 * @cssprop --war-drawer-safe-bottom - Overrides the bottom safe-area inset.
 * @csspart grabber - The drag handle shown with `drag-region="handle"`.
 * @csspart edge - The strip that listens for an opening swipe.
 * @cssprop --war-drawer-edge-offset - Keeps the opening strip clear of system gestures.
 * @csspart handle - The resize separator.
 * @csspart heading - The title set with `heading`.
 * @csspart description - The text set with `description`.
 * @csspart loading - The busy overlay.
 * @cssprop --war-drawer-backdrop - Backdrop color.
 * @cssprop --war-drawer-backdrop-blur - Blur behind the backdrop.
 * @cssprop --war-drawer-duration - Enter duration, also used by exit unless overridden.
 * @cssprop --war-drawer-exit-duration - Exit duration.
 * @cssprop --war-drawer-easing - Enter easing.
 * @cssprop --war-drawer-exit-easing - Exit easing.
 * @cssprop --war-drawer-distance - How far the panel travels when sliding (default 100%).
 * @cssprop --war-drawer-origin - Transform origin for scale.
 * @cssprop --war-drawer-inset-top - Space left free above, for an app bar.
 * @cssprop --war-drawer-inset-bottom - Space left free below, for a footer.
 * @cssprop --war-drawer-stack-offset - How far a drawer moves while a nested one is open.
 */
export class WarDrawer extends WarElement {
  static override styles = [WarElement.styles, drawerStyles];

  static override properties = {
    open: { type: Boolean, reflect: true },
    defaultOpen: { type: Boolean, attribute: 'default-open' },
    controlled: { type: Boolean, reflect: true },
    placement: { reflect: true },
    mode: { reflect: true },
    backdrop: { reflect: true },
    contained: { type: Boolean, reflect: true },
    size: {},
    minSize: { attribute: 'min-size' },
    maxSize: { attribute: 'max-size' },
    viewportGutter: { attribute: 'viewport-gutter' },
    label: {},
    closeLabel: { attribute: 'close-label' },
    noCloseButton: { type: Boolean, attribute: 'no-close-button' },
    noEscapeClose: { type: Boolean, attribute: 'no-escape-close' },
    noBackdropClose: { type: Boolean, attribute: 'no-backdrop-close' },
    animation: { reflect: true },
    animateOnMount: { type: Boolean, attribute: 'animate-on-mount' },
    keepMounted: { type: Boolean, attribute: 'keep-mounted' },
    destroyOnClose: { type: Boolean, attribute: 'destroy-on-close' },
    hookTimeout: { type: Number, attribute: 'hook-timeout' },
    heading: {},
    description: {},
    loading: { type: Boolean, reflect: true },
    resizable: { type: Boolean, reflect: true },
    resizeLabel: { attribute: 'resize-label' },
    persistKey: { attribute: 'persist-key' },
    sizeMap: { attribute: false },
    fullscreen: { type: Boolean, reflect: true },
    collapsed: { type: Boolean, reflect: true },
    railSize: { attribute: 'rail-size' },
    snapPoints: { attribute: 'snap-points' },
    snapIndex: { type: Number, attribute: 'snap-index' },
    scrollLock: { type: Boolean, attribute: 'scroll-lock' },
    contentBehavior: { attribute: 'content-behavior', reflect: true },
    contentTarget: { attribute: false },
    expandOnHover: { type: Boolean, attribute: 'expand-on-hover' },
    modeMap: { attribute: false },
    collapseThreshold: { type: Number, attribute: 'collapse-threshold' },
    restoreScroll: { type: Boolean, attribute: 'restore-scroll' },
    stagger: { type: Boolean, reflect: true },
    swipeToClose: { type: Boolean, attribute: 'swipe-to-close' },
    edgeSwipe: { type: Boolean, attribute: 'edge-swipe' },
    edgeSize: { type: Number, attribute: 'edge-size' },
    swipeThreshold: { type: Number, attribute: 'swipe-threshold' },
    velocityThreshold: { type: Number, attribute: 'velocity-threshold' },
    dragRegion: { attribute: 'drag-region', reflect: true },
    initialFocus: { attribute: 'initial-focus' },
    hotkey: {},
    announce: { type: Boolean },
    modeBasis: { attribute: 'mode-basis' },
    closeOnModeChange: { type: Boolean, attribute: 'close-on-mode-change' },
    closeOnNavigate: { type: Boolean, attribute: 'close-on-navigate' },
    publishOffsets: { type: Boolean, attribute: 'publish-offsets' },
    unstyled: { type: Boolean, reflect: true },
    hash: {},
    closeOnBack: { type: Boolean, attribute: 'close-on-back' },
    keyboardAware: {
      type: Boolean,
      attribute: 'keyboard-aware',
      reflect: true,
    },
    directionSource: { attribute: 'direction-source' },
    directionSelector: { attribute: 'direction-selector' },
    a11yWarnings: { attribute: 'a11y-warnings' },
    velocitySettle: { type: Boolean, attribute: 'velocity-settle' },
    mountStrategy: { attribute: 'mount-strategy' },
    loadContent: { attribute: false },
    fallback: {},
    contentState: { attribute: 'content-state', reflect: true },
    scrolledToEnd: {
      type: Boolean,
      attribute: 'scrolled-to-end',
      reflect: true,
    },
    testId: { attribute: 'test-id' },
  };

  declare open: boolean;
  declare defaultOpen: boolean;
  declare controlled: boolean;
  declare placement: WarDrawerPlacement;
  declare mode: WarDrawerMode;
  declare backdrop: WarDrawerBackdrop;
  declare contained: boolean;
  declare size: string;
  declare minSize: string;
  declare maxSize: string;
  declare viewportGutter: string;
  declare label: string;
  declare closeLabel: string;
  declare noCloseButton: boolean;
  declare noEscapeClose: boolean;
  declare noBackdropClose: boolean;
  declare animation: string;
  declare animateOnMount: boolean;
  /** Keep template content after closing. This is the default. */
  declare keepMounted: boolean;
  /** Remove template content after closing; wins over `keepMounted`. */
  declare destroyOnClose: boolean;
  declare hookTimeout: number;
  declare heading: string;
  declare description: string;
  declare loading: boolean;
  /** Adds a separator that resizes the drawer by pointer or keyboard. */
  declare resizable: boolean;
  declare resizeLabel: string;
  /** Remember the resized size in `localStorage` under this key. */
  declare persistKey: string;
  declare sizeMap: WarDrawerSizeMap | undefined;
  declare fullscreen: boolean;
  /** Shrink to `railSize`. */
  declare collapsed: boolean;
  declare railSize: string;
  /** Comma separated CSS sizes, smallest first, for example `25%,50%,90%`. */
  declare snapPoints: string;
  declare snapIndex: number;
  /** Stop the page behind from scrolling while open. */
  declare scrollLock: boolean;
  declare contentBehavior: WarDrawerContentBehavior;
  /** Content moved by `contentBehavior`; defaults to the previous sibling. */
  declare contentTarget: HTMLElement | undefined;
  /** A collapsed drawer widens while hovered or focused. */
  declare expandOnHover: boolean;
  declare modeMap: WarDrawerModeMap | undefined;
  /** Releasing the handle below this many pixels collapses the drawer. */
  declare collapseThreshold: number;
  /** Return the body to its last scroll position when reopened. */
  declare restoreScroll: boolean;
  /** Body children enter one after another. */
  declare stagger: boolean;
  /** Drag toward the anchored edge to close. */
  declare swipeToClose: boolean;
  /** Swipe inward from the anchored edge to open. */
  declare edgeSwipe: boolean;
  /** Width in pixels of the opening strip. */
  declare edgeSize: number;
  /** Share of the drawer that must be dragged to close, 0 to 1. */
  declare swipeThreshold: number;
  /** Pixels per millisecond that closes regardless of distance. */
  declare velocityThreshold: number;
  declare dragRegion: WarDrawerDragRegion;
  /** Selector of the light DOM element focused on open. */
  declare initialFocus: string;
  /** For example `alt+m`: toggles the drawer, or focuses a docked one. */
  declare hotkey: string;
  /** Announce opening and closing to screen readers. */
  declare announce: boolean;
  /** Whether `modeMap` widths refer to the viewport or the parent element. */
  declare modeBasis: WarDrawerModeBasis;
  /** Close an open drawer when `modeMap` changes the mode. */
  declare closeOnModeChange: boolean;
  /** A modal drawer closes on link clicks and history navigation. */
  declare closeOnNavigate: boolean;
  /** Set `--war-drawer-offset-<side>` on the parent for layout. */
  declare publishOffsets: boolean;
  /** Remove the built-in look, keeping behaviour. */
  declare unstyled: boolean;
  /** Mirror the open state in the URL hash, so Back closes the drawer. */
  declare hash: string;
  /** Close with the system or browser Back action, which adds a history entry while open. */
  declare closeOnBack: boolean;
  /** Keep the panel inside the visual viewport while an on-screen keyboard is open. */
  declare keyboardAware: boolean;
  /** With `dir="auto"`: take the direction from the `content`, the `locale`, or `both`. */
  declare directionSource: 'locale' | 'content' | 'both';
  /** Element whose text decides the direction; defaults to the heading, then the body. */
  declare directionSelector: string;
  /** `warn` (default) reports misconfigured accessibility; `off` keeps quiet. */
  declare a11yWarnings: 'warn' | 'off';
  /** Prefix of the test ids written on every part. */
  declare testId: string;
  /** After a swipe, finish the motion in a time derived from the release velocity. */
  declare velocitySettle: boolean;
  /** When `loadContent` runs: `eager` on connect, `lazy` on first open, `onIntent` on `prefetchContent()`. */
  declare mountStrategy: 'eager' | 'lazy' | 'onIntent';
  /** Returns the body content; called once. */
  declare loadContent: (() => Promise<Node | string>) | undefined;
  /** Text shown while `loadContent` is pending. */
  declare fallback: string;
  declare contentState: 'idle' | 'loading' | 'ready' | 'error';
  private contentLoad: Promise<void> | undefined;

  /** Loads the content now; later calls share the first result. */
  prefetchContent(): Promise<void> {
    this.contentLoad ??= (async () => {
      if (!this.loadContent) return;
      this.contentState = 'loading';
      try {
        const content = await this.loadContent();
        this.append(
          typeof content === 'string'
            ? this.ownerDocument.createTextNode(content)
            : content,
        );
        this.contentState = 'ready';
        this.emit('content-loaded', {});
      } catch (error) {
        this.contentState = 'error';
        this.emit('content-error', { message: String(error) });
      }
    })();
    return this.contentLoad;
  }
  /** The body is scrolled to its end (or does not scroll at all). */
  declare scrolledToEnd: boolean;

  /** Attribute that receives the test ids. */
  static testIdAttribute = 'data-testid';

  /** Create, open and, after closing, remove a drawer. */
  static create(options: WarDrawerOptions = {}): WarDrawerRef {
    const element = document.createElement('war-drawer');
    const update: WarDrawerRef['update'] = (next) => {
      Object.assign(element, next.props);
      if (next.heading !== undefined) element.heading = next.heading;
      if (next.description !== undefined)
        element.description = next.description;
      if (next.content !== undefined) element.replaceChildren(next.content);
    };
    update(options);
    if (options.portalHost === 'shared' && !options.parent)
      WarDrawer.acquireHost().append(element);
    else (options.parent ?? document.body).append(element);
    const closed = new Promise<WarDrawerResult>((resolve) => {
      element.addEventListener('war-after-close', (event) => {
        if (event.target !== element) return;
        const { reason, result } = (
          event as CustomEvent<WarDrawerLifecycleDetail>
        ).detail;
        element.remove();
        WarDrawer.releaseHost();
        resolve({ reason, result });
      });
    });
    void element.show();
    return {
      element,
      closed,
      update,
      close: (result) => element.hide('programmatic', result),
    };
  }

  private published = '';

  /** Number of `war-drawer-host` elements in the document. */
  static hostCount(): number {
    return document.querySelectorAll('war-drawer-host').length;
  }

  private static acquireHost(): HTMLElement {
    return (
      document.querySelector<HTMLElement>('war-drawer-host') ??
      document.body.appendChild(document.createElement('war-drawer-host'))
    );
  }

  private static releaseHost(): void {
    const host = document.querySelector('war-drawer-host');
    if (host && !host.childElementCount) host.remove();
  }

  private settleTimer = 0;

  /** Shorten the next transition to the time the release velocity needs (80 to 400 ms). */
  private settleBy(remaining: number, velocity: number): void {
    const speed = Math.max(Math.abs(velocity), 0.2);
    const ms = Math.round(Math.min(400, Math.max(80, remaining / speed)));
    this.style.setProperty('--war-drawer-duration', `${ms}ms`);
    this.style.setProperty('--war-drawer-exit-duration', `${ms}ms`);
    clearTimeout(this.settleTimer);
    this.settleTimer = window.setTimeout(() => {
      this.style.removeProperty('--war-drawer-duration');
      this.style.removeProperty('--war-drawer-exit-duration');
    }, ms + 60);
    this.emit('settle', { duration: ms, velocity });
  }

  private onBodyScroll = (event: Event): void => {
    const body = event.currentTarget as HTMLElement;
    const end = body.scrollHeight - body.clientHeight - body.scrollTop <= 1;
    if (end === this.scrolledToEnd) return;
    this.scrolledToEnd = end;
    if (end) this.emit('scroll-end', { scrollTop: body.scrollTop });
  };

  /** Add or replace built-in text, for example `registerMessages('fr', {drawerClose: 'Fermer'})`. */
  static registerMessages(
    locale: string,
    messages: Readonly<Record<string, string>>,
  ): void {
    registerSharedMessages(locale, messages);
    document.dispatchEvent(new CustomEvent('war-drawer-messages'));
  }

  get metrics(): WarDrawerMetrics {
    return {
      mode: this.mode,
      open: this.mode === 'permanent' || this.target,
      placement: this.resolvedPlacement,
      size: this.pixels(),
    };
  }

  private announcement = '';
  private edgeStart: { x: number; y: number } | null = null;
  private readonly swipe: DrawerSwipe;

  private peeking = false;
  private savedScroll = 0;
  private moved: { element: HTMLElement; style: string } | null = null;

  /** Size chosen with the handle; replaces `size` until it is reset. */
  private resized = '';
  private drag: { pointer: number; start: number; size: number } | null = null;

  private readonly i18n = new LocalizeController(this);
  /** Committed open state; `open` is the requested one. */
  private target = false;
  private phase: WarDrawerState = 'closed';
  private mounted = false;
  private token = 0;
  private settleCurrent: ((part: Partial<WarDrawerOutcome>) => void) | null =
    null;
  private current: Promise<WarDrawerOutcome> | null = null;
  private pending: {
    next: boolean;
    promise: Promise<WarDrawerOutcome>;
    abort: () => void;
  } | null = null;
  private last: WarDrawerResult = { reason: 'programmatic', result: undefined };
  private waiters: ((value: WarDrawerResult) => void)[] = [];
  private returnFocus: HTMLElement | null = null;
  private pressedScrim = false;
  /** Controlled mode: the change the owner was asked to make. */
  private asked: {
    next: boolean;
    reason: WarDrawerReason;
    result: unknown;
  } | null = null;
  private lastSize = -1;
  private footerFilled = false;

  constructor() {
    super();
    this.open = false;
    this.defaultOpen = false;
    this.controlled = false;
    this.placement = 'end';
    this.mode = 'temporary';
    this.backdrop = 'dimmed';
    this.contained = false;
    this.size = '';
    this.minSize = '';
    this.maxSize = '';
    this.viewportGutter = '';
    this.label = '';
    this.closeLabel = '';
    this.velocitySettle = false;
    this.mountStrategy = 'eager';
    this.fallback = '';
    this.contentState = 'idle';
    this.scrolledToEnd = false;
    this.noCloseButton = false;
    this.noEscapeClose = false;
    this.noBackdropClose = false;
    this.animation = 'slide';
    this.animateOnMount = false;
    this.keepMounted = false;
    this.destroyOnClose = false;
    this.hookTimeout = 0;
    this.heading = '';
    this.description = '';
    this.loading = false;
    this.resizable = false;
    this.resizeLabel = '';
    this.persistKey = '';
    this.fullscreen = false;
    this.collapsed = false;
    this.railSize = '3.5rem';
    this.snapPoints = '';
    this.snapIndex = 0;
    this.scrollLock = false;
    this.contentBehavior = 'overlay';
    this.expandOnHover = false;
    this.collapseThreshold = 0;
    this.restoreScroll = false;
    this.stagger = false;
    this.swipeToClose = false;
    this.edgeSwipe = false;
    this.edgeSize = 24;
    this.swipeThreshold = 0.4;
    this.velocityThreshold = 0.5;
    this.dragRegion = 'surface';
    this.initialFocus = '';
    this.hotkey = '';
    this.announce = false;
    this.modeBasis = 'viewport';
    this.closeOnModeChange = false;
    this.closeOnNavigate = false;
    this.publishOffsets = false;
    this.unstyled = false;
    this.hash = '';
    this.closeOnBack = false;
    this.keyboardAware = false;
    this.directionSource = 'both';
    this.directionSelector = '';
    this.a11yWarnings = 'warn';
    this.testId = '';
    this.addEventListener('click', (event) => {
      const link = event
        .composedPath()
        .find((node) => node instanceof HTMLAnchorElement && node.href);
      if (link) this.onNavigate();
    });
    // eslint-disable-next-line @typescript-eslint/no-this-alias
    const drawer = this;
    this.swipe = new DrawerSwipe({
      element: this,
      get edge() {
        return drawer.resolvedPlacement;
      },
      get region() {
        return drawer.dragRegion;
      },
      get threshold() {
        return drawer.swipeThreshold;
      },
      get flick() {
        return drawer.velocityThreshold;
      },
      get snapSizes() {
        return drawer.snapPixels();
      },
      get snapIndex() {
        return drawer.snapIndex;
      },
      panel: () => drawer.panelElement(),
      scrim: () => drawer.renderRoot.querySelector<HTMLElement>('.scrim'),
      report: (type, detail) =>
        drawer.emit<WarDrawerSwipeDetail>(`swipe-${type}`, detail, {
          cancelable: type === 'start',
        }),
      close: (detail) =>
        void drawer.request(false, 'swipe', 'user', { ...detail }),
      snap: (index) => drawer.snapTo(index),
      settle: (remaining, velocity) => {
        if (drawer.velocitySettle) drawer.settleBy(remaining, velocity);
      },
    });
    // A nested drawer reports its state through this one.
    this.addEventListener('war-state-change', (event) => {
      const child = event.target;
      if (child === this || !(child instanceof WarDrawer)) return;
      const { current } = (event as CustomEvent<WarDrawerStateDetail>).detail;
      this.toggleAttribute(
        'data-covered',
        current === 'opening' || current === 'open',
      );
    });
  }

  /** Scroll offset of the body, in pixels. */
  get bodyScroll(): number {
    return this.renderRoot.querySelector('.body')?.scrollTop ?? 0;
  }

  set bodyScroll(top: number) {
    const body = this.renderRoot.querySelector('.body');
    if (body) body.scrollTop = top;
    this.savedScroll = top;
  }

  private applyModeMap(): void {
    if (!this.modeMap) return;
    const match = Object.keys(this.modeMap)
      .map(Number)
      .filter(
        (width) =>
          width <=
          (this.modeBasis === 'container'
            ? (this.parentElement?.clientWidth ?? 0)
            : window.innerWidth),
      )
      .sort((a, b) => b - a)[0];
    if (match === undefined) return;
    const next = this.modeMap[match]!;
    const previous = this.mode;
    if (next === previous) return;
    // A layout change is not an opening: do not animate it.
    this.toggleAttribute('data-instant', true);
    if (this.closeOnModeChange && this.target) void this.hide('mode-change');
    this.mode = next;
    this.emit<WarDrawerModeDetail>('mode-change', { previous, mode: next });
  }

  private restoreContent(): void {
    if (!this.moved) return;
    this.moved.element.style.cssText = this.moved.style;
    this.moved = null;
  }

  private syncContent(): void {
    const behavior = this.contentBehavior;
    const element =
      this.contentTarget ?? (this.previousElementSibling as HTMLElement | null);
    const open = this.phase === 'opening' || this.phase === 'open';
    if (behavior === 'overlay' || this.mode !== 'persistent' || !element) {
      this.restoreContent();
      return;
    }
    if (this.moved?.element !== element) {
      this.restoreContent();
      this.moved = { element, style: element.style.cssText };
    }
    const side = this.resolvedPlacement;
    const size = open ? this.pixels() : 0;
    element.style.cssText = this.moved.style;
    element.style.transition =
      'margin var(--war-drawer-duration, 220ms), translate var(--war-drawer-duration, 220ms)';
    if (behavior === 'shrink') {
      element.style.setProperty(`margin-${side}`, `${size}px`);
      return;
    }
    const away = side === 'left' || side === 'top' ? size : -size;
    element.style.translate =
      side === 'left' || side === 'right' ? `${away}px 0` : `0 ${away}px`;
    if (behavior === 'reveal') {
      element.style.position = 'relative';
      element.style.zIndex = 'calc(var(--war-drawer-layer, 1000) + 1)';
      element.style.background = 'var(--war-color-surface)';
    }
  }

  private get snaps(): string[] {
    return this.snapPoints
      .split(',')
      .map((point) => point.trim())
      .filter(Boolean);
  }

  /** Move to a snap point; out of range values are clamped. */
  snapTo(index: number): void {
    const snaps = this.snaps;
    if (!snaps.length) return;
    const next = Math.max(0, Math.min(snaps.length - 1, index));
    this.resized = '';
    const moved = next !== this.snapIndex;
    this.snapIndex = next;
    this.requestUpdate();
    if (moved)
      this.emit<WarDrawerSnapDetail>('snap-change', {
        index: next,
        size: snaps[next]!,
      });
  }

  /** Forget the size chosen with the handle. */
  resetSize(): void {
    this.resized = '';
    this.store(null);
    this.requestUpdate();
  }

  private store(value: string | null): void {
    if (!this.persistKey) return;
    try {
      const key = this.storageKey();
      if (value === null) localStorage.removeItem(key);
      else localStorage.setItem(key, value);
    } catch {
      // Storage can be blocked; resizing still works for this visit.
    }
  }

  private breakpoint(): number | undefined {
    return Object.keys(this.sizeMap ?? {})
      .map(Number)
      .filter((width) => width <= window.innerWidth)
      .sort((a, b) => b - a)[0];
  }

  /** With a `sizeMap`, each breakpoint remembers its own size. */
  private storageKey(): string {
    const at = this.breakpoint();
    return `war-drawer:${this.persistKey}${at === undefined ? '' : `:${at}`}`;
  }

  private loadSize(): void {
    this.keyLoaded = this.storageKey();
    let saved: string | null = null;
    try {
      saved = localStorage.getItem(this.keyLoaded);
    } catch {
      // Blocked storage: start at the default size.
    }
    this.resized = saved && /^\d+px$/.test(saved) ? saved : '';
    this.requestUpdate();
  }

  private keyLoaded = '';

  private get vertical(): boolean {
    return ['top', 'bottom'].includes(this.resolvedPlacement);
  }

  private panelElement(): HTMLElement | null {
    return this.renderRoot.querySelector<HTMLElement>('.panel');
  }

  private pixels(): number {
    const panel = this.panelElement();
    if (!panel) return 0;
    return this.vertical ? panel.offsetHeight : panel.offsetWidth;
  }

  /** Space the drawer can grow into. */
  private room(): number {
    const root = this.renderRoot.querySelector<HTMLElement>('.root');
    const host =
      this.mode === 'permanent' ? this.parentElement : (root ?? undefined);
    const size = this.vertical ? host?.clientHeight : host?.clientWidth;
    return size || (this.vertical ? window.innerHeight : window.innerWidth);
  }

  private resizeTo(px: number): void {
    this.resized = `${Math.round(Math.max(48, Math.min(this.room(), px)))}px`;
    this.requestUpdate();
    void this.updateComplete.then(() => {
      this.emit<WarDrawerResizeDetail>('resize', { size: this.resized });
      this.requestUpdate();
    });
  }

  /** +1 when moving the pointer right or down makes the drawer bigger. */
  private get growth(): number {
    return ['left', 'top'].includes(this.resolvedPlacement) ? 1 : -1;
  }

  private readonly onHandleDown = (event: PointerEvent): void => {
    event.preventDefault();
    const handle = event.currentTarget as HTMLElement;
    handle.setPointerCapture?.(event.pointerId);
    handle.focus();
    this.drag = {
      pointer: this.vertical ? event.clientY : event.clientX,
      start: this.pixels(),
      size: this.pixels(),
    };
  };

  private readonly onHandleMove = (event: PointerEvent): void => {
    if (!this.drag) return;
    const at = this.vertical ? event.clientY : event.clientX;
    this.drag.size = this.drag.start + (at - this.drag.pointer) * this.growth;
    this.resizeTo(this.drag.size);
  };

  private readonly onHandleUp = (): void => {
    const drag = this.drag;
    this.drag = null;
    if (!drag || drag.size === drag.start) return;
    if (drag.size < this.collapseThreshold) {
      this.resized = '';
      this.collapsed = true;
      this.emit<WarDrawerResizeDetail>('resize', { size: this.railSize });
      return;
    }
    if (this.snaps.length) this.snapTo(this.nearestSnap(drag.size));
    else this.store(this.resized);
  };

  private snapPixels(): number[] {
    const room = this.room();
    const root = parseFloat(
      getComputedStyle(document.documentElement).fontSize,
    );
    return this.snaps.map((snap) => {
      const value = parseFloat(snap);
      if (snap.endsWith('px')) return value;
      if (snap.endsWith('rem')) return value * (root || 16);
      return (value / 100) * room;
    });
  }

  private nearestSnap(px: number): number {
    const sizes = this.snapPixels();
    return sizes.reduce(
      (best, size, i) =>
        Math.abs(size - px) < Math.abs(sizes[best]! - px) ? i : best,
      0,
    );
  }

  private readonly onHandleKey = (event: KeyboardEvent): void => {
    const [less, more] = this.vertical
      ? ['ArrowUp', 'ArrowDown']
      : ['ArrowLeft', 'ArrowRight'];
    const sign =
      event.key === more ? this.growth : event.key === less ? -this.growth : 0;
    const edge = event.key === 'Home' ? -1 : event.key === 'End' ? 1 : 0;
    if (!sign && !edge && event.key !== 'Enter') return;
    event.preventDefault();
    if (this.snaps.length) {
      if (edge) this.snapTo(edge < 0 ? 0 : this.snaps.length - 1);
      else if (sign) this.snapTo(this.snapIndex + sign);
      else this.snapTo((this.snapIndex + 1) % this.snaps.length);
      return;
    }
    if (event.key === 'Enter') return this.resetSize();
    if (edge) this.resizeTo(edge < 0 ? 48 : this.room());
    else this.resizeTo(this.pixels() + sign * (event.shiftKey ? 64 : 16));
    this.store(this.resized);
  };

  private readonly onSwipeDown = (event: PointerEvent): void => {
    if (this.swipeToClose && this.mode !== 'permanent' && !this.fullscreen)
      this.swipe.down(event);
  };

  private readonly onSwipeMove = (event: PointerEvent): void =>
    this.swipe.move(event);

  private readonly onSwipeUp = (event: PointerEvent): void =>
    this.swipe.up(event);

  private readonly onSwipeCancel = (): void => this.swipe.cancel();

  private readonly onEdgeDown = (event: PointerEvent): void => {
    (event.currentTarget as HTMLElement).setPointerCapture?.(event.pointerId);
    this.edgeStart = { x: event.clientX, y: event.clientY };
  };

  private readonly onEdgeMove = (event: PointerEvent): void => {
    const start = this.edgeStart;
    if (!start) return;
    const side = this.resolvedPlacement;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    const inward = { left: dx, right: -dx, top: dy, bottom: -dy }[side];
    const across = Math.abs(this.vertical ? dx : dy);
    if (inward < 32 || across > inward) return;
    this.edgeStart = null;
    void this.request(true, 'swipe', 'user', {
      pointerType: event.pointerType,
      distance: inward,
    });
  };

  private readonly onEdgeUp = (): void => {
    this.edgeStart = null;
  };

  private readonly onHotkey = (event: KeyboardEvent): void => {
    if (!this.hotkey || event.defaultPrevented) return;
    const keys = this.hotkey.toLowerCase().split('+');
    const key = keys.pop()!;
    const code = `key${key}`;
    if (
      (event.key.toLowerCase() !== key && event.code.toLowerCase() !== code) ||
      event.altKey !== keys.includes('alt') ||
      event.ctrlKey !== keys.includes('ctrl') ||
      event.metaKey !== keys.includes('meta') ||
      event.shiftKey !== keys.includes('shift')
    )
      return;
    event.preventDefault();
    if (this.mode === 'permanent') this.panelElement()?.focus();
    else void this.toggle('hotkey');
  };

  private readonly onNavigate = (): void => {
    if (this.closeOnNavigate && this.mode === 'temporary' && this.target)
      void this.hide('navigation');
  };

  private readonly onHash = (): void => {
    if (!this.hash || this.mode === 'permanent') return;
    const wanted = location.hash === `#${this.hash}`;
    if (wanted !== this.target)
      void this.request(wanted, 'navigation', 'method');
  };

  private writeHash(open: boolean): void {
    if (!this.hash) return;
    const present = location.hash === `#${this.hash}`;
    if (open && !present) history.pushState(history.state, '', `#${this.hash}`);
    else if (!open && present)
      history.replaceState(
        history.state,
        '',
        location.pathname + location.search,
      );
  }

  private backEntry = false;
  private skipBack = false;

  /** Adds one history entry while open, so Back closes the drawer instead of leaving the page. */
  private syncBack(open: boolean): void {
    if (!this.closeOnBack || this.mode !== 'temporary') return;
    if (open && !this.backEntry) {
      history.pushState({ ...history.state, warDrawer: true }, '');
      this.backEntry = true;
    } else if (!open && this.backEntry) {
      this.backEntry = false;
      // Removing our own entry must not be read as a Back action.
      this.skipBack = true;
      history.back();
    }
  }

  private readonly onBack = (): void => {
    if (this.skipBack) {
      this.skipBack = false;
      return;
    }
    if (!this.backEntry) return;
    this.backEntry = false;
    if (this.target) void this.request(false, 'navigation', 'user');
  };

  private detected: 'ltr' | 'rtl' | null = null;
  private detectedText = '';

  /** The direction of the first strong character in `text`, or `null` when there is none. */
  detectDirection(text: string): 'ltr' | 'rtl' | null {
    const strong = /[\p{L}]/u;
    const rtl =
      /[\p{Script=Hebrew}\p{Script=Arabic}\p{Script=Syriac}\p{Script=Thaana}\p{Script=Nko}]/u;
    for (const char of text.slice(0, DIRECTION_SCAN_LIMIT)) {
      if (char === '\u200f' || char === '\u202b' || char === '\u2067')
        return 'rtl';
      if (char === '\u200e' || char === '\u202a' || char === '\u2066')
        return 'ltr';
      if (!strong.test(char)) continue;
      return rtl.test(char) ? 'rtl' : 'ltr';
    }
    return null;
  }

  private syncDirection(): void {
    let next: 'ltr' | 'rtl' | null = null;
    if (
      this.getAttribute('dir') === 'auto' &&
      this.directionSource !== 'locale'
    ) {
      const node = this.directionSelector
        ? this.querySelector(this.directionSelector)
        : (this.renderRoot.querySelector('[part="heading"]') ?? this);
      const text = node?.textContent ?? '';
      if (text === this.detectedText) next = this.detected;
      else {
        this.detectedText = text;
        next = this.detectDirection(text);
      }
    }
    if (next === this.detected) return;
    this.detected = next;
    this.requestUpdate();
    this.emit('direction-change', { direction: next ?? this.i18n.direction });
  }

  private readonly diagnosed = new Set<string>();

  /** The accessibility codes reported so far for this instance. */
  get a11yReport(): readonly string[] {
    return [...this.diagnosed];
  }

  private diagnose(): void {
    if (this.a11yWarnings === 'off') return;
    const issues: [string, string, boolean][] = [
      [
        'WAR-DRAWER-A11Y-001',
        'a modal drawer needs an accessible name: set label or heading.',
        this.mode === 'temporary' && !this.label && !this.heading,
      ],
      [
        'WAR-DRAWER-A11Y-002',
        'with no close button and no Escape, keyboard users cannot dismiss the drawer.',
        this.mode === 'temporary' && this.noCloseButton && this.noEscapeClose,
      ],
      [
        'WAR-DRAWER-A11Y-003',
        'initial-focus="none" leaves focus outside a modal drawer.',
        this.mode === 'temporary' && this.initialFocus === 'none',
      ],
    ];
    for (const [code, message, failing] of issues) {
      if (!failing) this.diagnosed.delete(code);
      else if (!this.diagnosed.has(code)) {
        this.diagnosed.add(code);
        devWarn('war-drawer', `${code}: ${message}`);
        this.emit('a11y-warning', {
          code,
          message,
          docs: `https://ui.warlockcode.com/components/drawer#${code.toLowerCase()}`,
        });
      }
    }
  }

  private readonly onKeyboard = (): void => {
    if (!this.keyboardAware) return;
    const height = window.visualViewport?.height ?? window.innerHeight;
    this.style.setProperty('--war-visual-viewport-height', `${height}px`);
    if (height < window.innerHeight)
      this.querySelector<HTMLElement>(':focus')?.scrollIntoView({
        block: 'nearest',
      });
  };

  private syncTestIds(): void {
    if (!this.testId) return;
    const name = (this.constructor as typeof WarDrawer).testIdAttribute;
    for (const element of this.renderRoot.querySelectorAll('[part]'))
      element.setAttribute(
        name,
        `${this.testId}-${element.getAttribute('part')}`,
      );
  }

  private warnConfiguration(): void {
    const gestures = this.swipeToClose || this.edgeSwipe;
    if (gestures && this.mode === 'permanent')
      devWarn('war-drawer', 'gestures are ignored in permanent mode.');
    if (this.contentBehavior !== 'overlay' && this.mode !== 'persistent')
      devWarn('war-drawer', 'content-behavior needs mode="persistent".');
    if (this.fullscreen && this.snapPoints)
      devWarn('war-drawer', 'fullscreen overrides snap-points.');
    if (this.expandOnHover && !this.collapsed)
      devWarn('war-drawer', 'expand-on-hover has no effect unless collapsed.');
  }

  private readonly onMessages = (): void => this.requestUpdate();

  private syncOffsets(): void {
    const side = this.resolvedPlacement;
    const shown =
      this.mode === 'permanent' ||
      this.phase === 'opening' ||
      this.phase === 'open';
    const name = `--war-drawer-offset-${side}`;
    if (this.published && this.published !== name)
      this.parentElement?.style.removeProperty(this.published);
    if (!this.publishOffsets) return;
    this.published = name;
    this.parentElement?.style.setProperty(
      name,
      `${shown ? this.pixels() : 0}px`,
    );
  }

  private readonly onViewport = (): void => {
    this.applyModeMap();
    if (this.persistKey && this.keyLoaded !== this.storageKey())
      this.loadSize();
    if (this.sizeMap) this.requestUpdate();
  };

  private readonly onPeek = (event: Event): void => {
    const peeking =
      this.expandOnHover &&
      (event.type === 'pointerenter' || event.type === 'focusin');
    if (peeking === this.peeking) return;
    this.peeking = peeking;
    this.requestUpdate();
  };

  private requestedSize(): string {
    if (this.fullscreen) return '100%';
    if (this.collapsed && !this.peeking) return this.railSize;
    if (this.resized) return this.resized;
    const snap = this.snaps[this.snapIndex];
    if (snap) return snap;
    const match = this.breakpoint();
    if (match !== undefined) return this.sizeMap![match]!;
    return this.size;
  }

  private content: Node[] = [];

  private mountContent(reason: WarDrawerReason): void {
    const template =
      this.querySelector<HTMLTemplateElement>(':scope > template');
    if (!template || this.content.length > 0) return;
    const fragment = document.importNode(template.content, true);
    this.content = [...fragment.childNodes];
    this.append(fragment);
    this.emit<WarDrawerLifecycleDetail>('content-ready', { reason });
  }

  private destroyContent(reason: WarDrawerReason): void {
    if (!this.destroyOnClose || this.content.length === 0) return;
    if (this.keepMounted)
      devWarn('war-drawer', 'destroy-on-close overrides keep-mounted.');
    for (const node of this.content.splice(0))
      node.parentNode?.removeChild(node);
    this.emit<WarDrawerLifecycleDetail>('content-destroyed', { reason });
  }

  /** Lifecycle state; mirrored on the `data-state` attribute. */
  get state(): WarDrawerState {
    return this.phase;
  }

  /** The physical edge the drawer is anchored to. */
  get resolvedPlacement(): 'left' | 'right' | 'top' | 'bottom' {
    const placement = enumOr(this.placement, PLACEMENTS, 'end');
    if (placement !== 'start' && placement !== 'end') return placement;
    const scoped = this.closest('[dir]')?.getAttribute('dir');
    const rtl =
      (this.detected ??
        (scoped === 'rtl' || scoped === 'ltr'
          ? scoped
          : this.i18n.direction)) === 'rtl';
    return (placement === 'start') !== rtl ? 'left' : 'right';
  }

  show(reason: WarDrawerReason = 'programmatic'): Promise<WarDrawerOutcome> {
    return this.request(true, reason, 'method');
  }

  hide(
    reason: WarDrawerReason = 'programmatic',
    result?: unknown,
  ): Promise<WarDrawerOutcome> {
    return this.request(false, reason, 'method', result);
  }

  toggle(reason: WarDrawerReason = 'programmatic'): Promise<WarDrawerOutcome> {
    const next = !(this.pending ? this.pending.next : this.target);
    return this.request(next, reason, 'method');
  }

  /** Resolves with the reason and result of the next (or last) completed close. */
  closed(): Promise<WarDrawerResult> {
    if (this.phase === 'closed') return Promise.resolve(this.last);
    return new Promise((resolve) => this.waiters.push(resolve));
  }

  override connectedCallback(): void {
    super.connectedCallback();
    const observer = new MutationObserver(() => this.requestUpdate());
    for (let node = this.parentElement; node; node = node.parentElement)
      observer.observe(node, { attributeFilter: ['dir'] });
    this.disposables.add(() => observer.disconnect());
    window.addEventListener('resize', this.onViewport);
    window.addEventListener('popstate', this.onBack);
    window.visualViewport?.addEventListener('resize', this.onKeyboard);
    this.disposables.add(() => {
      window.removeEventListener('popstate', this.onBack);
      window.visualViewport?.removeEventListener('resize', this.onKeyboard);
    });
    document.addEventListener('keydown', this.onHotkey);
    document.addEventListener('war-drawer-messages', this.onMessages);
    window.addEventListener('popstate', this.onNavigate);
    window.addEventListener('popstate', this.onHash);
    window.addEventListener('hashchange', this.onHash);
    this.disposables.add(() => {
      window.removeEventListener('popstate', this.onHash);
      window.removeEventListener('hashchange', this.onHash);
    });
    if (typeof ResizeObserver === 'function' && this.parentElement) {
      const parent = new ResizeObserver(() => {
        if (this.modeBasis === 'container') this.applyModeMap();
      });
      parent.observe(this.parentElement);
      this.disposables.add(() => parent.disconnect());
    }
    this.disposables.add(() => {
      document.removeEventListener('war-drawer-messages', this.onMessages);
      window.removeEventListener('popstate', this.onNavigate);
      if (this.published)
        this.parentElement?.style.removeProperty(this.published);
    });
    this.disposables.add(() => {
      document.removeEventListener('keydown', this.onHotkey);
      this.swipe.cancel();
    });
    this.disposables.add(() => {
      window.removeEventListener('resize', this.onViewport);
      holdScroll(this, false);
    });
    this.disposables.add(() => this.restoreContent());
    if (this.mounted) this.requestUpdate();
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    // Settle everything quietly: no events fire after removal.
    this.token += 1;
    this.pending?.abort();
    this.pending = null;
    this.settleCurrent?.({ interrupted: true });
    const dialog = this.renderRoot.querySelector('dialog');
    if (dialog?.open) dialog.close();
    this.phase = this.target ? 'open' : 'closed';
    for (const resolve of this.waiters.splice(0)) resolve(this.last);
  }

  protected override willUpdate(changed: PropertyValues): void {
    if (changed.has('modeMap')) this.applyModeMap();
    if (changed.has('controlled') && this.mounted && this.controlled)
      devWarn(
        'war-drawer',
        'switching from uncontrolled to controlled at runtime is not supported.',
      );
  }

  private measureScrollEnd = (): void => {
    const body = this.renderRoot.querySelector<HTMLElement>('.body');
    if (!body) return;
    this.scrolledToEnd =
      body.scrollHeight - body.clientHeight - body.scrollTop <= 1;
  };

  protected override firstUpdated(): void {
    this.mounted = true;
    if (this.loadContent && this.mountStrategy === 'eager')
      void this.prefetchContent();
    this.measureScrollEnd();
    this.warnConfiguration();
    this.onHash();
    if (this.persistKey) this.loadSize();
    if ((this.defaultOpen || this.open) && this.mode !== 'permanent')
      void this.request(true, 'initial', 'prop').then(() =>
        this.emit('hydrated', { open: this.open }),
      );
  }

  protected override updated(changed: PropertyValues): void {
    if (
      changed.has('open') &&
      this.open &&
      this.loadContent &&
      this.mountStrategy !== 'eager'
    )
      void this.prefetchContent();
    if (
      changed.has('open') &&
      changed.get('open') !== undefined &&
      this.open !== this.target
    ) {
      const asked = this.asked;
      // An answer to our own request already ran the before event.
      if (asked?.next === this.open)
        void this.commit(asked.next, asked.reason, 'prop', asked.result);
      else void this.request(this.open, 'programmatic', 'prop');
    }
    this.syncDialog();
    // A mode change while open renders a new root, which starts hidden.
    if (changed.has('mode') && this.phase === 'open')
      this.renderRoot
        .querySelector('.root')
        ?.toggleAttribute('data-visible', true);
    this.syncContent();
    this.syncOffsets();
    this.syncTestIds();
    this.syncDirection();
    this.diagnose();
    if (changed.has('keyboardAware')) {
      if (this.keyboardAware) this.onKeyboard();
      else this.style.removeProperty('--war-visual-viewport-height');
    }
    holdScroll(this, this.scrollLock && this.phase !== 'closed');
    const panel = this.renderRoot.querySelector<HTMLElement>('.panel');
    if (panel && typeof ResizeObserver === 'function' && !this.sizeObserver) {
      this.sizeObserver = new ResizeObserver(() => this.reportSize());
      this.sizeObserver.observe(panel);
      this.disposables.add(() => {
        this.sizeObserver?.disconnect();
        this.sizeObserver = null;
      });
    }
  }

  private sizeObserver: ResizeObserver | null = null;

  private reportSize(): void {
    const panel = this.renderRoot.querySelector<HTMLElement>('.panel');
    if (!panel) return;
    const vertical = ['top', 'bottom'].includes(this.resolvedPlacement);
    const size = vertical ? panel.offsetHeight : panel.offsetWidth;
    if (size === 0 || size === this.lastSize) return;
    this.lastSize = size;
    this.syncContent();
    this.syncOffsets();
    this.emit<WarDrawerSizeDetail>('size-change', { size });
  }

  /** Puts a modal root in the top layer, which traps focus and makes the page inert. */
  private syncDialog(): void {
    const dialog = this.renderRoot.querySelector('dialog');
    if (!dialog || !this.isConnected) return;
    const wanted = this.phase !== 'closed';
    if (wanted && !dialog.open) {
      // A contained drawer must not make the rest of the page inert.
      if (this.contained) dialog.show();
      else dialog.showModal();
    } else if (!wanted && dialog.open) dialog.close();
  }

  private setPhase(current: WarDrawerState): void {
    const previous = this.phase;
    if (previous === current) return;
    this.phase = current;
    this.setAttribute('data-state', current);
    this.requestUpdate();
    this.emit<WarDrawerStateDetail>('state-change', { previous, current });
  }

  private request(
    next: boolean,
    reason: WarDrawerReason,
    source: Source,
    result?: unknown,
  ): Promise<WarDrawerOutcome> {
    if (this.mode === 'permanent') return Promise.resolve(outcome(reason));
    if (this.pending?.next === next) return this.pending.promise;
    if (this.pending) {
      this.pending.abort();
      this.pending = null;
      this.removeAttribute('data-pending');
    }
    if (next === this.target)
      return this.current ?? Promise.resolve(outcome(reason));

    const waits: Promise<unknown>[] = [];
    const allowed = this.emit<WarDrawerLifecycleDetail>(
      next ? 'before-open' : 'before-close',
      {
        reason,
        result,
        waitUntil: (promise) => void waits.push(promise),
      },
      { cancelable: true },
    );
    const cancel = (): WarDrawerOutcome => {
      if (source === 'prop') {
        this.open = this.target;
        if (this.controlled)
          this.emit<WarDrawerOpenChangeDetail>('open-change', {
            open: this.target,
            reason,
          });
      }
      return outcome(reason, { cancelled: true });
    };
    if (!allowed) return Promise.resolve(cancel());
    if (waits.length === 0) return this.commit(next, reason, source, result);

    let abort = (): void => {};
    const aborted = new Promise<'aborted'>((resolve) => {
      abort = () => resolve('aborted');
    });
    let timer: ReturnType<typeof setTimeout> | undefined;
    const settled = Promise.all(waits).then(
      (values) => !values.includes(false),
      () => false,
    );
    const limit = new Promise<boolean>((resolve) => {
      if (this.hookTimeout > 0)
        timer = setTimeout(() => resolve(false), this.hookTimeout);
    });
    this.setAttribute('data-pending', '');
    const promise = Promise.race([settled, limit, aborted]).then((value) => {
      clearTimeout(timer);
      if (value === 'aborted') return outcome(reason, { interrupted: true });
      this.pending = null;
      this.removeAttribute('data-pending');
      return value ? this.commit(next, reason, source, result) : cancel();
    });
    this.pending = { next, promise, abort };
    return promise;
  }

  private commit(
    next: boolean,
    reason: WarDrawerReason,
    source: Source,
    result: unknown,
  ): Promise<WarDrawerOutcome> {
    // The initial open and external property changes are not reported back.
    if (source !== 'prop') {
      this.emit<WarDrawerOpenChangeDetail>('open-change', {
        open: next,
        reason,
      });
      // Controlled: only the owner's `open` value moves the drawer.
      if (this.controlled && this.open !== next) {
        this.asked = { next, reason, result };
        return new Promise((resolve) =>
          setTimeout(() => {
            if (this.target !== next) resolve(outcome(reason));
            else resolve(this.current ?? outcome(reason, { completed: true }));
          }),
        );
      }
    }
    this.asked = null;
    this.settleCurrent?.({ interrupted: true });
    this.writeHash(next);
    this.syncBack(next);
    this.target = next;
    this.open = next;
    if (next && this.phase === 'closed')
      this.returnFocus = document.activeElement as HTMLElement | null;
    if (!next) this.last = { reason, result };
    const token = ++this.token;
    const promise = new Promise<WarDrawerOutcome>((resolve) => {
      this.settleCurrent = (part) => {
        this.settleCurrent = null;
        this.current = null;
        resolve(outcome(reason, part));
      };
    });
    this.current = promise;
    void this.transition(next, reason, result, token);
    return promise;
  }

  private async transition(
    next: boolean,
    reason: WarDrawerReason,
    result: unknown,
    token: number,
  ): Promise<void> {
    const instant =
      WarUITestMode.instantTransitions ||
      (reason === 'initial' && !this.animateOnMount);
    this.toggleAttribute('data-instant', instant);
    if (!next) this.savedScroll = this.bodyScroll;
    this.swipe.cancel();
    this.setPhase(next ? 'opening' : 'closing');
    if (next) this.mountContent(reason);
    await this.updateComplete;
    if (token !== this.token) return;
    this.syncDialog();
    if (next && this.restoreScroll) this.bodyScroll = this.savedScroll;
    const root = this.renderRoot.querySelector<HTMLElement>('.root');
    const panel = this.renderRoot.querySelector<HTMLElement>('.panel');
    // Force a style flush so the transition starts from the off-screen position.
    void panel?.offsetWidth;
    root?.toggleAttribute('data-visible', next);
    // Browsers report seconds; some DOM shims keep the authored unit.
    const authored =
      instant || !panel ? '' : getComputedStyle(panel).transitionDuration;
    const first = authored.split(',')[0]!.trim();
    const duration =
      (parseFloat(first) || 0) * (first.endsWith('ms') ? 1 : 1000);
    if (duration > 0 && panel) {
      await new Promise<void>((resolve) => {
        const done = (event?: Event): void => {
          if (event && event.target !== panel) return;
          clearTimeout(fallback);
          panel.removeEventListener('transitionend', done);
          resolve();
        };
        const fallback = setTimeout(done, duration + 100);
        panel.addEventListener('transitionend', done);
      });
    } else await Promise.resolve();
    if (token !== this.token) return;
    this.setPhase(next ? 'open' : 'closed');
    if (this.announce)
      this.announcement = `${this.heading || this.label || this.i18n.message('drawerLabel')}: ${this.i18n.message(next ? 'drawerOpened' : 'drawerClosed')}`;
    if (next) {
      if (!this.heading && !this.label && !this.hasAttribute('aria-label'))
        devWarn(
          'war-drawer',
          'no accessible name: set `heading` or `label`; a generic one is used.',
        );
      if (this.initialFocus)
        this.querySelector<HTMLElement>(this.initialFocus)?.focus();
    }
    await this.updateComplete;
    if (token !== this.token) return;
    this.syncDialog();
    if (!next) {
      const active = document.activeElement;
      if (!active || active === document.body || this.contains(active))
        this.returnFocus?.focus();
    }
    this.emit<WarDrawerLifecycleDetail>(next ? 'after-open' : 'after-close', {
      reason,
      result,
    });
    // A listener may have reopened the drawer from `war-after-close`.
    if (!next && token === this.token) this.destroyContent(reason);
    if (!next) for (const resolve of this.waiters.splice(0)) resolve(this.last);
    this.settleCurrent?.({ completed: true });
  }

  private readonly onKeydown = (event: KeyboardEvent): void => {
    if (event.key !== 'Escape' || this.mode === 'permanent') return;
    if (event.defaultPrevented) return;
    event.preventDefault();
    event.stopPropagation();
    if (!this.noEscapeClose) void this.request(false, 'escape', 'user');
  };

  private readonly onCancel = (event: Event): void => {
    event.preventDefault();
    if (!this.noEscapeClose) void this.request(false, 'escape', 'user');
  };

  private readonly onScrimClick = (event: MouseEvent): void => {
    if (!this.pressedScrim) return;
    this.pressedScrim = false;
    this.emit<WarDrawerBackdropDetail>('backdrop-click', {
      originalEvent: event,
    });
    if (!this.noBackdropClose) void this.request(false, 'backdrop', 'user');
  };

  private readonly onFooterSlot = (event: Event): void => {
    const filled = (event.target as HTMLSlotElement).assignedNodes().length > 0;
    if (filled === this.footerFilled) return;
    this.footerFilled = filled;
    this.requestUpdate();
  };

  private panelStyle(): string {
    const vertical = this.vertical;
    const fallback = vertical
      ? 'var(--war-drawer-height, 16rem)'
      : 'var(--war-drawer-width, 20rem)';
    const size = this.requestedSize() || fallback;
    const clamped =
      size === 'auto'
        ? 'fit-content'
        : this.fullscreen || (this.collapsed && !this.peeking)
          ? size
          : `clamp(${this.minSize || '0px'}, ${size}, ${this.maxSize || '100%'})`;
    if (this.mode === 'permanent')
      return `${vertical ? 'block-size' : 'inline-size'}:${clamped}`;
    const gutter = this.fullscreen ? '0px' : this.viewportGutter || '0px';
    const limit = `calc(100% - ${gutter})`;
    const property = vertical ? 'height' : 'width';
    return size === 'auto'
      ? `${property}:fit-content;max-${property}:min(${this.maxSize || '100%'}, ${limit})`
      : `${property}:min(${clamped}, ${limit})`;
  }

  private renderHandle() {
    if (!this.resizable || this.fullscreen || this.collapsed) return nothing;
    const snaps = this.snaps;
    const now = snaps.length ? this.snapIndex : this.pixels();
    return html`<div
      part="handle"
      class="handle"
      role="separator"
      tabindex="0"
      aria-orientation=${this.vertical ? 'horizontal' : 'vertical'}
      aria-label=${this.resizeLabel || this.i18n.message('drawerResize')}
      aria-valuemin=${snaps.length ? 0 : 48}
      aria-valuemax=${snaps.length ? snaps.length - 1 : this.room()}
      aria-valuenow=${now}
      aria-valuetext=${
        snaps.length
          ? snaps[this.snapIndex]!
          : `${new Intl.NumberFormat(this.i18n.locale).format(now)} px`
      }
      @pointerdown=${this.onHandleDown}
      @pointermove=${this.onHandleMove}
      @pointerup=${this.onHandleUp}
      @pointercancel=${this.onHandleUp}
      @keydown=${this.onHandleKey}
      @dblclick=${() => this.resetSize()}
    ></div>`;
  }

  override render() {
    const mode = enumOr(this.mode, MODES, 'temporary');
    const modal = mode === 'temporary';
    const permanent = mode === 'permanent';
    const instant = this.hasAttribute('data-instant');
    const classes = `root ${mode}${instant ? ' instant' : ''}`;
    // A `role` on the host replaces the default landmark.
    const role = this.hasAttribute('role')
      ? nothing
      : permanent
        ? 'navigation'
        : 'complementary';
    const label = this.label || this.i18n.message('drawerLabel');
    const panel = html`<div
      class="panel ${this.resolvedPlacement}"
      part="panel"
      style=${this.panelStyle()}
      role=${modal ? nothing : role}
      aria-label=${modal || this.heading ? nothing : label}
      aria-labelledby=${!modal && this.heading ? 'heading' : nothing}
      aria-busy=${this.loading ? 'true' : nothing}
      data-placement=${this.resolvedPlacement}
      dir=${this.detected ?? nothing}
      tabindex=${permanent && this.hotkey ? '-1' : nothing}
      @pointerdown=${this.onSwipeDown}
      @pointermove=${this.onSwipeMove}
      @pointerup=${this.onSwipeUp}
      @pointercancel=${this.onSwipeCancel}
      @pointerenter=${this.onPeek}
      @pointerleave=${this.onPeek}
      @focusin=${this.onPeek}
      @focusout=${this.onPeek}
    >
      ${
        this.swipeToClose && this.dragRegion === 'handle'
          ? html`<div part="grabber" class="grabber" aria-hidden="true"></div>`
          : nothing
      }
      <header part="header">
        ${
          this.heading || this.description
            ? html`<div class="titles">
                <h2 part="heading" id="heading" dir="auto">${this.heading}</h2>
                ${
                  this.description
                    ? html`<p part="description" id="description" dir="auto">
                        ${this.description}
                      </p>`
                    : nothing
                }
              </div>`
            : nothing
        }
        <slot name="header"></slot>
        <span class="actions"><slot name="header-actions"></slot></span>
        ${
          this.noCloseButton || permanent
            ? nothing
            : html`<button
                type="button"
                class="close"
                part="close-button"
                aria-label=${
                  this.closeLabel || this.i18n.message('drawerClose')
                }
                @click=${() => void this.request(false, 'button', 'user')}
              >
                <span aria-hidden="true">&#x2715;</span>
              </button>`
        }
      </header>
      <div class="body" part="body" @scroll=${this.onBodyScroll}>
        ${
          this.contentState === 'loading'
            ? html`<p part="fallback" role="status">${this.fallback}</p>`
            : nothing
        }
        <slot @slotchange=${this.measureScrollEnd}></slot>
      </div>
      ${
        this.loading
          ? html`<div part="loading" class="loading" role="status">
              <span class="spinner" aria-hidden="true"></span>
              ${this.i18n.message('drawerLoading')}
            </div>`
          : nothing
      }
      <footer part="footer" class=${this.footerFilled ? 'filled' : ''}>
        <slot name="footer" @slotchange=${this.onFooterSlot}></slot>
      </footer>
      ${this.renderHandle()}
    </div>`;
    const scrim =
      modal && this.backdrop !== 'none'
        ? html`<div
            class="scrim ${enumOr(this.backdrop, BACKDROPS, 'dimmed')}"
            part="backdrop"
            @pointerdown=${() => (this.pressedScrim = true)}
            @click=${this.onScrimClick}
          ></div>`
        : nothing;
    // Outside the dialog, which is not rendered while closed.
    const edge =
      this.edgeSwipe && modal && this.phase === 'closed'
        ? html`<div
            part="edge"
            class="edge ${this.resolvedPlacement}"
            style="--size:${this.edgeSize}px"
            aria-hidden="true"
            @pointerdown=${this.onEdgeDown}
            @pointermove=${this.onEdgeMove}
            @pointerup=${this.onEdgeUp}
            @pointercancel=${this.onEdgeUp}
          ></div>`
        : nothing;
    const live = this.announce
      ? html`<span class="live" role="status">${this.announcement}</span>`
      : nothing;
    if (modal)
      return html`${edge}${live}
        <dialog
          class=${classes}
          aria-label=${this.heading ? nothing : label}
          aria-labelledby=${this.heading ? 'heading' : nothing}
          aria-describedby=${this.description ? 'description' : nothing}
          aria-modal=${this.contained ? nothing : 'true'}
          @keydown=${this.onKeydown}
          @cancel=${this.onCancel}
        >
          ${scrim}${panel}
        </dialog>`;
    return html`${edge}${live}
      <div
        class=${classes}
        ?hidden=${!permanent && this.phase === 'closed'}
        @keydown=${this.onKeydown}
      >
        ${panel}
      </div>`;
  }
}

defineWarElement('drawer', WarDrawer);

declare global {
  interface HTMLElementTagNameMap {
    'war-drawer': WarDrawer;
  }
}
