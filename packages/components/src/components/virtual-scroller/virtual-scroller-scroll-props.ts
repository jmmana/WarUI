import { VirtualScrollerLoadingProps } from './virtual-scroller-loading-props.js';
import type { WarVirtualScrollerEasing, WarVirtualScrollerStore } from './virtual-scroller-scroll.js';
import type { WarVirtualScrollerFetchRange } from './virtual-scroller-source.js';
import type { WarVirtualScrollerTemplateResult } from './virtual-scroller-api-types.js';

/** Grid, scroll and jump properties. */
export abstract class VirtualScrollerScrollProps extends VirtualScrollerLoadingProps {
  static override properties = {
    ...VirtualScrollerLoadingProps.properties,
    headerRows: { type: Number, attribute: 'header-rows' },
    footerRows: { type: Number, attribute: 'footer-rows' },
    pinnedStartColumns: { type: Number, attribute: 'pinned-start-columns' },
    pinnedEndColumns: { type: Number, attribute: 'pinned-end-columns' },
    renderCell: { attribute: false },
    anchorStrategy: { attribute: 'anchor-strategy' },
    maxCacheEntries: { type: Number, attribute: 'max-cache-entries' },
    deferCorrections: { type: Boolean, attribute: 'defer-corrections' },
    scrolling: { type: Boolean, reflect: true },
    defaultAlign: { attribute: 'default-align' },
    defaultBehavior: { attribute: 'default-behavior' },
    smoothScrollMaxDistance: {
      type: Number,
      attribute: 'smooth-scroll-max-distance',
    },
    scrollPaddingStart: { type: Number, attribute: 'scroll-padding-start' },
    scrollPaddingEnd: { type: Number, attribute: 'scroll-padding-end' },
    scrollMarginStart: { type: Number, attribute: 'scroll-margin-start' },
    scrollPaddingInline: { type: Number, attribute: 'scroll-padding-inline' },
    respectReducedMotion: {
      type: Boolean,
      attribute: 'respect-reduced-motion',
    },
    reducedMotion: { attribute: false },
    scrollDuration: { type: Number, attribute: 'scroll-duration' },
    scrollEasing: { attribute: false },
    interruptOnUserInput: {
      type: Boolean,
      attribute: 'interrupt-on-user-input',
    },
    maxCorrectionPasses: { type: Number, attribute: 'max-correction-passes' },
    requestPolicy: { attribute: 'request-policy' },
    initialScrollIndex: { type: Number, attribute: 'initial-scroll-index' },
    initialScrollOffset: { type: Number, attribute: 'initial-scroll-offset' },
    initialScrollKey: { attribute: 'initial-scroll-key' },
    initialAlign: { attribute: 'initial-align' },
    jumpTop: { type: Boolean, attribute: 'jump-top' },
    jumpBottom: { type: Boolean, attribute: 'jump-bottom' },
    jumpThreshold: { type: Number, attribute: 'jump-threshold' },
    jumpBehavior: { attribute: 'jump-behavior' },
    renderJumpControl: { attribute: false },
    keyboardNavigation: { type: Boolean, attribute: 'keyboard-navigation' },
    pageStep: { attribute: false },
    focusOnArrive: { type: Boolean, attribute: 'focus-on-arrive' },
    followOutput: { attribute: 'follow-output' },
    unreadFilter: { attribute: false },
    restoreKey: { attribute: 'restore-key' },
    scrollStore: { attribute: false },
    fetchRange: { attribute: false },
    blockSize: { type: Number, attribute: 'block-size' },
    totalCount: { type: Number, attribute: 'total-count' },
    estimatedTotal: { type: Number, attribute: 'estimated-total' },
    overshootBlocks: { type: Number, attribute: 'overshoot-blocks' },
  };

  declare headerRows: number;
  declare footerRows: number;
  declare pinnedStartColumns: number;
  declare pinnedEndColumns: number;
  declare renderCell:
    | ((
        row: number,
        column: number,
      ) => WarVirtualScrollerTemplateResult | string)
    | null;
  declare anchorStrategy: 'first' | 'focused' | 'center';
  declare maxCacheEntries: number;
  declare deferCorrections: boolean;
  declare scrolling: boolean;
  declare defaultAlign: 'start' | 'center' | 'end' | 'auto';
  declare defaultBehavior: 'instant' | 'smooth';
  declare smoothScrollMaxDistance: number;
  declare scrollPaddingStart: number;
  declare scrollPaddingEnd: number;
  declare scrollMarginStart: number;
  declare scrollPaddingInline: number | null;
  declare respectReducedMotion: boolean;
  declare reducedMotion: boolean | 'system' | 'always' | 'never' | null;
  declare scrollDuration: number;
  declare scrollEasing: WarVirtualScrollerEasing;
  declare interruptOnUserInput: boolean;
  declare maxCorrectionPasses: number;
  declare requestPolicy: 'last-wins' | 'queue';
  declare initialScrollIndex: number | null;
  declare initialScrollOffset: number | null;
  declare initialScrollKey: unknown;
  declare initialAlign: 'start' | 'center' | 'end' | 'auto';
  declare jumpTop: boolean;
  declare jumpBottom: boolean;
  declare jumpThreshold: number;
  declare jumpBehavior: 'instant' | 'smooth';
  declare renderJumpControl:
    | ((control: {
        direction: 'top' | 'bottom';
        visible: boolean;
        activate: () => void;
      }) => WarVirtualScrollerTemplateResult | string)
    | null;
  declare keyboardNavigation: boolean;
  declare pageStep: 'viewport' | number;
  declare focusOnArrive: boolean;
  declare followOutput: 'off' | 'instant' | 'smooth';
  declare unreadFilter: ((item: unknown) => boolean) | null;
  declare restoreKey: string;
  declare scrollStore: WarVirtualScrollerStore | null;
  declare fetchRange: WarVirtualScrollerFetchRange | null;
  declare blockSize: number;
  declare totalCount: number | null;
  declare estimatedTotal: number | null;
  declare overshootBlocks: number;

  constructor() {
    super();
    this.headerRows = 0;
    this.footerRows = 0;
    this.pinnedStartColumns = 0;
    this.pinnedEndColumns = 0;
    this.renderCell = null;
    this.anchorStrategy = 'first';
    this.maxCacheEntries = 0;
    this.deferCorrections = false;
    this.scrolling = false;
    this.defaultAlign = 'auto';
    this.defaultBehavior = 'instant';
    this.smoothScrollMaxDistance = 4000;
    this.scrollPaddingStart = 0;
    this.scrollPaddingEnd = 0;
    this.scrollMarginStart = 0;
    this.scrollPaddingInline = null;
    this.respectReducedMotion = true;
    this.reducedMotion = null;
    this.scrollDuration = 0;
    this.scrollEasing = 'ease-out';
    this.interruptOnUserInput = true;
    this.maxCorrectionPasses = 3;
    this.requestPolicy = 'last-wins';
    this.initialScrollIndex = null;
    this.initialScrollOffset = null;
    this.initialScrollKey = undefined;
    this.initialAlign = 'start';
    this.jumpTop = false;
    this.jumpBottom = false;
    this.jumpThreshold = 2;
    this.jumpBehavior = 'instant';
    this.renderJumpControl = null;
    this.keyboardNavigation = true;
    this.pageStep = 'viewport';
    this.focusOnArrive = false;
    this.followOutput = 'off';
    this.unreadFilter = null;
    this.restoreKey = '';
    this.scrollStore = null;
    this.fetchRange = null;
    this.blockSize = 100;
    this.totalCount = null;
    this.estimatedTotal = null;
    this.overshootBlocks = 1;
  }
}
