import { DrawerBasePanelProperties } from './drawer-base-panel-properties.js';
import type * as Swipe from './features/swipe.js';
import type { WarDrawerDragRegion } from './drawer-swipe.js';
import type { WarDrawerContentBehavior, WarDrawerModeMap, WarDrawerModeBasis } from './drawer-types.js';
import { prefetchContent, pixels, state } from './drawer-layout.js';
import type { PropertyDeclarations } from 'lit';

/** Propiedades reactivas de gestos, redimensionamiento, contenido, accesibilidad y rutas de `WarDrawer`. */
export class DrawerBaseBehaviorProperties extends DrawerBasePanelProperties {
  static override properties: PropertyDeclarations = {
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

  /** After a swipe, finish the motion in a time derived from the release velocity. */
  declare velocitySettle: boolean;

  /** When `loadContent` runs: `eager` on connect, `lazy` on first open, `onIntent` on `prefetchContent()`. */
  declare mountStrategy: 'eager' | 'lazy' | 'onIntent';

  /** Returns the body content; called once. */
  declare loadContent: (() => Promise<Node | string>) | undefined;

  /** Text shown while `loadContent` is pending. */
  declare fallback: string;

  declare contentState: 'idle' | 'loading' | 'ready' | 'error';

  /** The body is scrolled to its end (or does not scroll at all). */
  declare scrolledToEnd: boolean;

  /** Prefix of the test ids written on every part. */
  declare testId: string;

  constructor() {
    super();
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
    this.velocitySettle = false;
    this.mountStrategy = 'eager';
    this.fallback = '';
    this.contentState = 'idle';
    this.scrolledToEnd = false;
    this.testId = '';
  }
}
