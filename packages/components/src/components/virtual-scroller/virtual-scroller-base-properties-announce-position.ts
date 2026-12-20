import { type WarVirtualScrollerIndexStrategy } from './virtual-scroller-public-types.js';
import { VirtualScrollerPropertiesRenderFallbackBase } from './virtual-scroller-base-properties-render-fallback.js';

/** Declares the 37 properties from announceThrottleMs to fallbackStrategy. */
export abstract class VirtualScrollerPropertiesAnnouncePositionBase extends VirtualScrollerPropertiesRenderFallbackBase {


  declare announceThrottleMs: number | null;

  declare indexRailAlphabet: 'auto' | string[] | null;

  declare indexRailStrategy: string | WarVirtualScrollerIndexStrategy | null;

  declare collator: Intl.Collator | null;

  declare indexRailOther: string;

  declare logicalPositioning: boolean;

  declare pinStart: number;

  declare pinEnd: number;

  declare indexBase: number;

  declare totalCountMode: 'known' | 'unknown' | 'estimated';

  declare headerRowCount: number;

  declare getArticleLabelId: ((index: number) => string | undefined) | null;

  declare getArticleDescriptionId:
    ((index: number) => string | undefined) | null;

  declare focusMode: 'roving' | 'activedescendant' | null;

  declare defaultActiveIndex: number;

  declare wrapNavigation: boolean;

  declare pinFocusedItem: boolean | null;

  declare focusRecoveryStrategy: 'next' | 'previous' | 'container' | null;

  declare announcementDebounceMs: number;

  declare disableAnnouncements: boolean;

  declare announcePosition: 'off' | 'on-settle' | 'on-focus-jump';

  declare positionShortcut: string | null;

  declare positionSettleMs: number;

  declare labelledBy: string;

  declare describedBy: string;

  declare showKeyboardHint: boolean;

  declare keyboardHintVisible: boolean;

  declare onTypeaheadSearch:
    | ((query: string, from: number) => number | null | Promise<number | null>)
    | null;

  declare typeaheadMatchMode: 'startsWith' | 'includes' | null;

  declare cellInteractionMode: 'enter' | 'none';

  declare scrollAlignment: 'nearest' | 'center' | 'start';

  declare stickyHeaderHeight: number;

  declare stickyFooterHeight: number;

  declare placeholderAnimation: 'auto' | 'none';

  declare virtualization: 'auto' | 'off';

  declare renderAllThreshold: number;

  declare fallbackStrategy:
    'render-all' | 'hidden-until-found' | 'search-box' | null;

  static override properties = {
    ...VirtualScrollerPropertiesRenderFallbackBase.properties,
    announceThrottleMs: { type: Number, attribute: 'announce-throttle-ms' },
    indexRailAlphabet: { attribute: 'index-rail-alphabet' },
    indexRailStrategy: { attribute: 'index-rail-strategy' },
    collator: { attribute: false },
    indexRailOther: { attribute: 'index-rail-other' },
    logicalPositioning: { type: Boolean, attribute: 'logical-positioning' },
    pinStart: { type: Number, attribute: 'pin-start' },
    pinEnd: { type: Number, attribute: 'pin-end' },
    indexBase: { type: Number, attribute: 'index-base' },
    totalCountMode: { attribute: 'total-count-mode' },
    headerRowCount: { type: Number, attribute: 'header-row-count' },
    getArticleLabelId: { attribute: false },
    getArticleDescriptionId: { attribute: false },
    focusMode: { attribute: 'focus-mode' },
    defaultActiveIndex: { type: Number, attribute: 'default-active-index' },
    wrapNavigation: { type: Boolean, attribute: 'wrap-navigation' },
    pinFocusedItem: { attribute: 'pin-focused-item' },
    focusRecoveryStrategy: { attribute: 'focus-recovery-strategy' },
    announcementDebounceMs: {
      type: Number,
      attribute: 'announcement-debounce-ms',
    },
    disableAnnouncements: { type: Boolean, attribute: 'disable-announcements' },
    announcePosition: { attribute: 'announce-position' },
    positionShortcut: { attribute: 'position-shortcut' },
    positionSettleMs: { type: Number, attribute: 'position-settle-ms' },
    labelledBy: { attribute: 'labelled-by' },
    describedBy: { attribute: 'described-by' },
    showKeyboardHint: { type: Boolean, attribute: 'show-keyboard-hint' },
    keyboardHintVisible: { type: Boolean, attribute: 'keyboard-hint-visible' },
    onTypeaheadSearch: { attribute: false },
    typeaheadMatchMode: { attribute: 'typeahead-match-mode' },
    cellInteractionMode: { attribute: 'cell-interaction-mode' },
    scrollAlignment: { attribute: 'scroll-alignment' },
    stickyHeaderHeight: { type: Number, attribute: 'sticky-header-height' },
    stickyFooterHeight: { type: Number, attribute: 'sticky-footer-height' },
    placeholderAnimation: { attribute: 'placeholder-animation' },
    virtualization: { attribute: 'virtualization' },
    renderAllThreshold: { type: Number, attribute: 'render-all-threshold' },
    fallbackStrategy: { attribute: 'fallback-strategy' },
  };

  constructor() {
    super();
    this.announceThrottleMs = null;
    this.indexRailAlphabet = null;
    this.indexRailStrategy = null;
    this.collator = null;
    this.indexRailOther = '#';
    this.logicalPositioning = false;
    this.pinStart = 0;
    this.pinEnd = 0;
    this.indexBase = 1;
    this.totalCountMode = 'known';
    this.headerRowCount = 0;
    this.getArticleLabelId = null;
    this.getArticleDescriptionId = null;
    this.focusMode = null;
    this.defaultActiveIndex = -1;
    this.wrapNavigation = false;
    this.pinFocusedItem = null;
    this.focusRecoveryStrategy = null;
    this.announcementDebounceMs = 150;
    this.disableAnnouncements = false;
    this.announcePosition = 'off';
    this.positionShortcut = 'Ctrl+Shift+P';
    this.positionSettleMs = 400;
    this.labelledBy = '';
    this.describedBy = '';
    this.showKeyboardHint = false;
    this.keyboardHintVisible = false;
    this.onTypeaheadSearch = null;
    this.typeaheadMatchMode = null;
    this.cellInteractionMode = 'enter';
    this.scrollAlignment = 'nearest';
    this.stickyHeaderHeight = 0;
    this.stickyFooterHeight = 0;
    this.placeholderAnimation = 'auto';
    this.virtualization = 'auto';
    this.renderAllThreshold = 5000;
    this.fallbackStrategy = null;
  }
}
