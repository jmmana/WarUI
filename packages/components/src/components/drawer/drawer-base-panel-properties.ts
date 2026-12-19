import { DrawerBaseBehavior } from './drawer-base-behavior.js';
import type { WarDrawerPlacement, WarDrawerMode, WarDrawerBackdrop, WarDrawerSizeMap } from './drawer-types.js';
import type { PropertyDeclarations } from 'lit';

/** Propiedades reactivas de apertura, colocación, modo, tamaño y cabecera de `WarDrawer`. */
export class DrawerBasePanelProperties extends DrawerBaseBehavior {
  static override properties: PropertyDeclarations = {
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
  }
}
