import { VirtualScrollerPropertiesThemeTextBase } from './virtual-scroller-base-properties-theme-text.js';

/** Declares the 37 properties from scrollTarget to styleHref. */
export abstract class VirtualScrollerPropertiesMeasureEnvironmentBase extends VirtualScrollerPropertiesThemeTextBase {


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

  declare perfHud: boolean;

  declare metricsInterval: number;

  declare devLeakCheck: boolean;

  declare headless: boolean;

  declare themeTokens: Record<string, string> | null;

  declare itemClass:
    | ((
        item: unknown,
        index: number,
        state: {
          focused: boolean;
          selected: boolean;
          active: boolean;
          scrolling: boolean;
        },
      ) => string | string[] | null)
    | null;

  declare viewportClass: string;

  declare classPrefix: string;

  declare scrollbar: 'native' | 'overlay' | 'auto' | null;

  declare scrollbarVisibility: 'always' | 'hover' | 'scrolling';

  declare positioning: 'absolute' | 'transform';

  declare devDiagnostics: boolean;

  declare styleInjection: 'constructable' | 'link' | 'none';

  declare styleHref: string;

  static override properties = {
    ...VirtualScrollerPropertiesThemeTextBase.properties,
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
    perfHud: { type: Boolean, attribute: 'perf-hud', reflect: true },
    metricsInterval: { type: Number, attribute: 'metrics-interval' },
    devLeakCheck: { type: Boolean, attribute: 'dev-leak-check' },
    motion: { reflect: true },
    headless: { type: Boolean, reflect: true },
    theme: { reflect: true },
    themeTokens: { attribute: false },
    itemClass: { attribute: false },
    viewportClass: { attribute: 'viewport-class' },
    classPrefix: { attribute: 'class-prefix' },
    scrollbar: { reflect: true },
    scrollbarVisibility: { attribute: 'scrollbar-visibility', reflect: true },
    positioning: {},
    devDiagnostics: { type: Boolean, attribute: 'dev-diagnostics' },
    styleInjection: { attribute: 'style-injection' },
    styleHref: { attribute: 'style-href' },
  };

  constructor() {
    super();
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
    this.perfHud = false;
    this.metricsInterval = 1000;
    this.devLeakCheck = false;
    this.headless = false;
    this.themeTokens = null;
    this.itemClass = null;
    this.viewportClass = '';
    this.classPrefix = 'war-vs';
    this.scrollbar = null;
    this.scrollbarVisibility = 'always';
    this.positioning = 'absolute';
    this.devDiagnostics = false;
    this.styleInjection = 'constructable';
    this.styleHref = '';
  }
}
