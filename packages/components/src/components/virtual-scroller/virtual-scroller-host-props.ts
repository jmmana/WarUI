import { VirtualScrollerThemingProps } from './virtual-scroller-theming-props.js';
import type { WarVirtualScrollerDevWarning, WarVirtualScrollerMeasurementProvider } from './virtual-scroller-api-types.js';

/** Performance, environment and scroll target properties. */
export abstract class VirtualScrollerHostProps extends VirtualScrollerThemingProps {
  static override properties = {
    ...VirtualScrollerThemingProps.properties,
    overscanDirectionBias: {
      type: Boolean,
      attribute: 'overscan-direction-bias',
    },
    recyclePoolSize: { type: Number, attribute: 'recycle-pool-size' },
    useIsScrolling: { type: Boolean, attribute: 'use-is-scrolling' },
    downgradeRendered: { type: Boolean, attribute: 'downgrade-rendered' },
    scrollSettleDelay: { type: Number, attribute: 'scroll-settle-delay' },
    nativeScrollEnd: { attribute: 'native-scroll-end' },
    containment: { reflect: true },
    reorderButtons: { type: Boolean, attribute: 'reorder-buttons' },
    observeContainer: { type: Boolean, attribute: 'observe-container' },
    reestimateOnResize: { attribute: 'reestimate-on-resize' },
    animatedResizeMode: { attribute: 'animated-resize-mode' },
    transitionTimeout: { type: Number, attribute: 'transition-timeout' },
    onDevWarning: { attribute: false },
    devSafetyCap: { type: Number, attribute: 'dev-safety-cap' },
    sizeStabilityThreshold: {
      type: Number,
      attribute: 'size-stability-threshold',
    },
    debugOverlay: { type: Boolean, attribute: 'debug-overlay' },
    showRangeBands: { type: Boolean, attribute: 'show-range-bands' },
    showHud: { type: Boolean, attribute: 'show-hud' },
    hudPosition: { attribute: 'hud-position' },
    measurementProvider: { attribute: false },
    deterministic: { type: Boolean, reflect: true },
    initialItemSizes: { attribute: false },
    testAttributes: { type: Boolean, attribute: 'test-attributes' },
    scrollTarget: { attribute: 'scroll-target' },
    scrollPaddingSync: { type: Boolean, attribute: 'scroll-padding-sync' },
    fitContainer: { type: Boolean, attribute: 'fit-container' },
    resizeDebounce: { type: Number, attribute: 'resize-debounce' },
    anchorOnResize: { type: Boolean, attribute: 'anchor-on-resize' },
    measureStrategy: { attribute: 'measure-strategy' },
    preserveScroll: { type: Boolean, attribute: 'preserve-scroll' },
    adaptiveOverscan: { type: Number, attribute: 'adaptive-overscan' },
    overscrollBehavior: { attribute: 'overscroll-behavior', reflect: true },
    reachThreshold: { type: Number, attribute: 'reach-threshold' },
    useVisualViewport: { type: Boolean, attribute: 'use-visual-viewport' },
    containerType: { attribute: 'container-type', reflect: true },
    sizeBreakpoints: { attribute: false },
    pixelSnapping: { type: Boolean, attribute: 'pixel-snapping' },
    environment: { attribute: false },
    renderMode: { attribute: 'render-mode', reflect: true },
    staticMaxItems: { type: Number, attribute: 'static-max-items' },
    initialRange: { attribute: false },
    hydrationStrategy: { attribute: 'hydration-strategy' },
    fallbackPolicy: { attribute: 'fallback-policy' },
    beforePrintHook: { attribute: false },
  };

  declare overscanDirectionBias: boolean;
  declare recyclePoolSize: number;
  declare useIsScrolling: boolean;
  declare downgradeRendered: boolean;
  declare scrollSettleDelay: number;
  declare nativeScrollEnd: 'auto' | 'on' | 'off';
  declare containment: 'standard' | 'strict' | 'none';
  declare reorderButtons: boolean;
  declare observeContainer: boolean;
  declare reestimateOnResize:
    'none' | 'invalidate-all' | 'scale-by-width-ratio';
  declare animatedResizeMode: 'follow-frames' | 'settle-on-transitionend';
  declare transitionTimeout: number;
  declare onDevWarning:
    ((warning: WarVirtualScrollerDevWarning) => void) | null;
  declare devSafetyCap: number;
  declare sizeStabilityThreshold: number;
  declare debugOverlay: boolean;
  declare showRangeBands: boolean;
  declare showHud: boolean;
  declare hudPosition: 'top-start' | 'top-end' | 'bottom-start' | 'bottom-end';
  declare measurementProvider: WarVirtualScrollerMeasurementProvider | null;
  declare deterministic: boolean;
  declare initialItemSizes: number[] | null;
  declare testAttributes: boolean;
  declare scrollTarget:
    | string
    | HTMLElement
    | { current: HTMLElement | null }
    | (() => HTMLElement | null)
    | null;
  declare scrollPaddingSync: boolean;
  declare fitContainer: boolean;
  declare resizeDebounce: number;
  declare anchorOnResize: boolean;
  declare measureStrategy: 'rect' | 'layout';
  declare preserveScroll: boolean;
  declare adaptiveOverscan: number;
  declare overscrollBehavior: 'auto' | 'contain' | 'none';
  declare reachThreshold: number;
  declare useVisualViewport: boolean;
  declare containerType: 'normal' | 'inline-size' | 'size';
  declare sizeBreakpoints: Record<number, number> | null;
  declare pixelSnapping: boolean;
  declare environment: { window?: Window; document?: Document } | null;
  declare renderMode: 'virtual' | 'static';
  declare staticMaxItems: number;
  declare initialRange: [number, number] | null;
  declare hydrationStrategy: 'load' | 'idle' | 'visible';
  declare fallbackPolicy: 'degrade' | 'static' | 'error';
  declare beforePrintHook: (() => Promise<void> | void) | null;

  constructor() {
    super();
    this.overscanDirectionBias = false;
    this.recyclePoolSize = 0;
    this.useIsScrolling = false;
    this.downgradeRendered = false;
    this.scrollSettleDelay = 150;
    this.nativeScrollEnd = 'auto';
    this.containment = 'standard';
    this.reorderButtons = false;
    this.observeContainer = true;
    this.reestimateOnResize = 'invalidate-all';
    this.animatedResizeMode = 'follow-frames';
    this.transitionTimeout = 500;
    this.onDevWarning = null;
    this.devSafetyCap = 1000;
    this.sizeStabilityThreshold = 3;
    this.debugOverlay = false;
    this.showRangeBands = true;
    this.showHud = true;
    this.hudPosition = 'top-end';
    this.measurementProvider = null;
    this.deterministic = false;
    this.initialItemSizes = null;
    this.testAttributes =
      (globalThis as { process?: { env?: { NODE_ENV?: string } } }).process?.env
        ?.NODE_ENV !== 'production';
    this.scrollTarget = null;
    this.scrollPaddingSync = false;
    this.fitContainer = false;
    this.resizeDebounce = 0;
    this.anchorOnResize = false;
    this.measureStrategy = 'rect';
    this.preserveScroll = false;
    this.adaptiveOverscan = 0;
    this.overscrollBehavior = 'auto';
    this.reachThreshold = 0;
    this.useVisualViewport = false;
    this.containerType = 'normal';
    this.sizeBreakpoints = null;
    this.pixelSnapping = false;
    this.environment = null;
    this.renderMode = 'virtual';
    this.staticMaxItems = 1000;
    this.initialRange = null;
    this.hydrationStrategy = 'load';
    this.fallbackPolicy = 'degrade';
    this.beforePrintHook = null;
  }
}
