import { type WarVirtualScrollerDevWarning, type WarVirtualScrollerMeasurementProvider } from './virtual-scroller-public-types.js';
import { VirtualScrollerPropertiesMeasureEnvironmentBase } from './virtual-scroller-base-properties-measure-environment.js';

/** Declares the 36 properties from showAll to testAttributes. */
export abstract class VirtualScrollerPropertiesRenderFallbackBase extends VirtualScrollerPropertiesMeasureEnvironmentBase {


  declare showAll: boolean;

  declare printMode: 'full' | 'visible' | 'custom-range';

  declare printMaxItems: number;

  declare printRange: [number, number] | null;

  declare minTargetSize: number;

  declare customScrollbar: boolean;

  declare selectionIndicator: 'background' | 'checkmark' | 'both';

  declare reorderKeyboardShortcut: 'space' | 'ctrl-arrow' | 'alt-arrow' | null;

  declare skin: 'default' | 'none';

  declare passiveListeners: boolean;

  declare renderBatching: boolean;

  declare scheduler: ((callback: () => void) => () => void) | null;

  declare devLayoutGuard: boolean;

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

  declare onDevWarning: ((warning: WarVirtualScrollerDevWarning) => void) | null;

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

  static override properties = {
    ...VirtualScrollerPropertiesMeasureEnvironmentBase.properties,
    showAll: { type: Boolean, attribute: 'show-all' },
    printMode: { attribute: 'print-mode' },
    printMaxItems: { type: Number, attribute: 'print-max-items' },
    printRange: { attribute: false },
    minTargetSize: { type: Number, attribute: 'min-target-size' },
    customScrollbar: { type: Boolean, attribute: 'custom-scrollbar' },
    selectionIndicator: { attribute: 'selection-indicator', reflect: true },
    reorderKeyboardShortcut: { attribute: 'reorder-keyboard-shortcut' },
    skin: { reflect: true },
    passiveListeners: { type: Boolean, attribute: 'passive-listeners' },
    renderBatching: { type: Boolean, attribute: 'render-batching' },
    scheduler: { attribute: false },
    devLayoutGuard: { type: Boolean, attribute: 'dev-layout-guard' },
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
  };

  constructor() {
    super();
    this.showAll = false;
    this.printMode = 'full';
    this.printMaxItems = 2000;
    this.printRange = null;
    this.minTargetSize = 24;
    this.customScrollbar = false;
    this.selectionIndicator = 'background';
    this.reorderKeyboardShortcut = null;
    this.skin = 'default';
    this.passiveListeners = true;
    this.renderBatching = false;
    this.scheduler = null;
    this.devLayoutGuard = false;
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
  }
}
