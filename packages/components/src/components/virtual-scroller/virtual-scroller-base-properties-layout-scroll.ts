import { type WarVirtualScrollerSizes, type WarVirtualScrollerTemplateResult } from './virtual-scroller-public-types.js';
import { type WarVirtualScrollerCache } from './virtual-scroller-model.js';
import { VirtualScrollerPropertiesScrollFetchBase } from './virtual-scroller-base-properties-scroll-fetch.js';

/** Declares the 36 properties from items to inverted. */
export abstract class VirtualScrollerPropertiesLayoutScrollBase extends VirtualScrollerPropertiesScrollFetchBase {


  declare items: unknown[] | null;

  declare itemCount: number | null;

  declare itemSize: number;

  declare estimatedItemSize: number | null;

  declare itemSizes: WarVirtualScrollerSizes | null;

  declare overscan: number;

  declare orientation: 'vertical' | 'horizontal';

  declare height: number;

  declare width: number;

  declare padding: number;

  declare paddingStart: number | null;

  declare paddingEnd: number | null;

  declare gap: number;

  declare cache: WarVirtualScrollerCache;

  declare measureItems: boolean;

  declare recycle: boolean;

  declare getItemKey: ((item: unknown, index: number) => unknown) | null;

  declare renderItem:
    | ((
        item: unknown,
        index: number,
      ) => WarVirtualScrollerTemplateResult | string)
    | null;

  declare renderPlaceholder:
    | ((context: {
        index: number;
      }) => WarVirtualScrollerTemplateResult | string)
    | null;

  declare scrollParent: string;

  declare maxScrollSize: number;

  declare velocityOverscan: boolean;

  declare fastScrollThreshold: number;

  declare placeholders: boolean;

  declare itemRole: string;

  declare role: string;

  declare debug: boolean;

  declare activeIndex: number;

  declare keepMounted: ((index: number) => boolean) | null;

  declare layout: 'list' | 'masonry' | 'wrap' | 'grid';

  declare columns: number;

  declare minItemWidth: number;

  declare breakpoints: Record<number, number> | null;

  declare itemWidths: ((index: number) => number) | null;

  declare stretch: boolean;

  declare inverted: boolean;

  static override properties = {
    ...VirtualScrollerPropertiesScrollFetchBase.properties,
    items: { attribute: false },
    itemCount: { type: Number, attribute: 'item-count' },
    itemSize: { type: Number, attribute: 'item-size' },
    estimatedItemSize: { type: Number, attribute: 'estimated-item-size' },
    itemSizes: { attribute: false },
    overscan: { type: Number },
    orientation: { reflect: true },
    height: { type: Number },
    width: { type: Number },
    padding: { type: Number },
    paddingStart: { type: Number, attribute: 'padding-start' },
    paddingEnd: { type: Number, attribute: 'padding-end' },
    gap: { type: Number },
    cache: {},
    measureItems: { type: Boolean, attribute: 'measure-items' },
    recycle: { type: Boolean },
    getItemKey: { attribute: false },
    renderItem: { attribute: false },
    renderPlaceholder: { attribute: false },
    scrollParent: { attribute: 'scroll-parent' },
    maxScrollSize: { type: Number, attribute: 'max-scroll-size' },
    velocityOverscan: { type: Boolean, attribute: 'velocity-overscan' },
    fastScrollThreshold: { type: Number, attribute: 'fast-scroll-threshold' },
    placeholders: { type: Boolean },
    itemRole: { attribute: 'item-role' },
    role: { reflect: true },
    debug: { type: Boolean, reflect: true },
    activeIndex: { type: Number, attribute: 'active-index' },
    keepMounted: { attribute: false },
    layout: { reflect: true },
    columns: { type: Number },
    minItemWidth: { type: Number, attribute: 'min-item-width' },
    breakpoints: { attribute: false },
    itemWidths: { attribute: false },
    stretch: { type: Boolean },
    inverted: { type: Boolean, reflect: true },
  };

  constructor() {
    super();
    this.items = null;
    this.itemCount = null;
    this.itemSize = 32;
    this.estimatedItemSize = null;
    this.itemSizes = null;
    this.overscan = 3;
    this.orientation = 'vertical';
    this.height = 400;
    this.width = 0;
    this.padding = 0;
    this.paddingStart = null;
    this.paddingEnd = null;
    this.gap = 0;
    this.cache = 'fenwick';
    this.measureItems = false;
    this.recycle = false;
    this.getItemKey = null;
    this.renderItem = null;
    this.renderPlaceholder = null;
    this.scrollParent = 'self';
    this.maxScrollSize = 16_000_000;
    this.velocityOverscan = false;
    this.fastScrollThreshold = 2;
    this.placeholders = false;
    this.itemRole = 'listitem';
    this.role = 'list';
    this.debug = false;
    this.activeIndex = -1;
    this.keepMounted = null;
    this.layout = 'list';
    this.columns = 1;
    this.minItemWidth = 0;
    this.breakpoints = null;
    this.itemWidths = null;
    this.stretch = false;
    this.inverted = false;
  }
}
