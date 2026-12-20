import { VirtualScrollerPropertiesAnnouncePositionBase } from './virtual-scroller-base-properties-announce-position.js';

/** Declares the 36 properties from keepActiveMounted to formatPosition. */
export abstract class VirtualScrollerPropertiesFocusTypeaheadBase extends VirtualScrollerPropertiesAnnouncePositionBase {


  declare keepActiveMounted: boolean;

  declare typeahead: boolean;

  declare typeaheadTimeout: number;

  declare typeaheadMatcher:
    'prefix' | 'contains' | ((text: string, query: string) => boolean);

  declare getItemText: ((item: unknown, index: number) => string) | null;

  declare foldDiacritics: boolean;

  declare reorderable: boolean;

  declare dragThreshold: number;

  declare grabKey: 'space' | 'ctrl-arrow' | 'alt-arrow';

  declare dragGroup: string;

  declare acceptDrop:
    | ((drop: {
        keys: unknown[];
        items: unknown[];
        source: HTMLElement;
      }) => boolean)
    | null;

  declare dragSelection: boolean;

  declare orderPolicy: 'preserve' | 'selection';

  declare autoScrollEdge: number;

  declare autoScrollSpeed: number;

  declare contextMenuPolicy: 'select-target' | 'keep' | 'add';

  declare longPressDelay: number;

  declare swipeActions: {
    leading?: { id: string; label?: string }[];
    trailing?: { id: string; label?: string }[];
  } | null;

  declare swipeThreshold: number;

  declare swipeAngle: number;

  declare swipeMouse: boolean;

  declare pullToRefresh: boolean;

  declare pullThreshold: number;

  declare onRefresh: (() => Promise<unknown>) | null;

  declare indexRailPosition: 'inline-start' | 'inline-end' | null;

  declare scrollModel: 'auto' | 'negative' | 'reverse' | 'default';

  declare preservePositionOnDirChange: boolean;

  declare itemDir: 'inherit' | 'auto';

  declare itemDirResolver: ((item: unknown) => 'ltr' | 'rtl' | 'auto') | null;

  declare isolateItems: boolean;

  declare scrollAxis: 'block' | 'inline' | null;

  declare scrollbarGutter: string;

  declare stressMode: 'off' | 'expand' | 'expand+rtl';

  declare stressFactor: number;

  declare positionIndicator: boolean;

  declare formatPosition:
    ((first: number, last: number, total: number) => string) | null;

  static override properties = {
    ...VirtualScrollerPropertiesAnnouncePositionBase.properties,
    keepActiveMounted: { type: Boolean, attribute: 'keep-active-mounted' },
    typeahead: { type: Boolean },
    typeaheadTimeout: { type: Number, attribute: 'typeahead-timeout' },
    typeaheadMatcher: { attribute: false },
    getItemText: { attribute: false },
    foldDiacritics: { type: Boolean, attribute: 'fold-diacritics' },
    reorderable: { type: Boolean },
    dragThreshold: { type: Number, attribute: 'drag-threshold' },
    grabKey: { attribute: 'grab-key' },
    dragGroup: { attribute: 'drag-group' },
    acceptDrop: { attribute: false },
    dragSelection: { type: Boolean, attribute: 'drag-selection' },
    orderPolicy: { attribute: 'order-policy' },
    autoScrollEdge: { type: Number, attribute: 'auto-scroll-edge' },
    autoScrollSpeed: { type: Number, attribute: 'auto-scroll-speed' },
    contextMenuPolicy: { attribute: 'context-menu-policy' },
    longPressDelay: { type: Number, attribute: 'long-press-delay' },
    swipeActions: { attribute: false },
    swipeThreshold: { type: Number, attribute: 'swipe-threshold' },
    swipeAngle: { type: Number, attribute: 'swipe-angle' },
    swipeMouse: { type: Boolean, attribute: 'swipe-mouse' },
    pullToRefresh: { type: Boolean, attribute: 'pull-to-refresh' },
    pullThreshold: { type: Number, attribute: 'pull-threshold' },
    onRefresh: { attribute: false },
    indexRailPosition: { attribute: 'index-rail-position' },
    scrollModel: { attribute: 'scroll-model' },
    preservePositionOnDirChange: {
      type: Boolean,
      attribute: 'preserve-position-on-dir-change',
    },
    itemDir: { attribute: 'item-dir' },
    itemDirResolver: { attribute: false },
    isolateItems: { type: Boolean, attribute: 'isolate-items' },
    scrollAxis: { attribute: 'axis' },
    scrollbarGutter: { attribute: 'scrollbar-gutter' },
    stressMode: { attribute: 'stress-mode' },
    stressFactor: { type: Number, attribute: 'stress-factor' },
    positionIndicator: { type: Boolean, attribute: 'position-indicator' },
    formatPosition: { attribute: false },
  };

  constructor() {
    super();
    this.keepActiveMounted = true;
    this.typeahead = false;
    this.typeaheadTimeout = 500;
    this.typeaheadMatcher = 'prefix';
    this.getItemText = null;
    this.foldDiacritics = true;
    this.reorderable = false;
    this.dragThreshold = 4;
    this.grabKey = 'space';
    this.dragGroup = '';
    this.acceptDrop = null;
    this.dragSelection = false;
    this.orderPolicy = 'preserve';
    this.autoScrollEdge = 60;
    this.autoScrollSpeed = 600;
    this.contextMenuPolicy = 'select-target';
    this.longPressDelay = 500;
    this.swipeActions = null;
    this.swipeThreshold = 80;
    this.swipeAngle = 30;
    this.swipeMouse = false;
    this.pullToRefresh = false;
    this.pullThreshold = 70;
    this.onRefresh = null;
    this.indexRailPosition = null;
    this.scrollModel = 'auto';
    this.preservePositionOnDirChange = true;
    this.itemDir = 'inherit';
    this.itemDirResolver = null;
    this.isolateItems = false;
    this.scrollAxis = null;
    this.scrollbarGutter = 'auto';
    this.stressMode = 'off';
    this.stressFactor = 40;
    this.positionIndicator = false;
    this.formatPosition = null;
  }
}
