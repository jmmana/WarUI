import { VirtualScrollerHostProps } from './virtual-scroller-host-props.js';

/** Accessibility, keyboard and fallback properties. */
export abstract class VirtualScrollerA11yProps extends VirtualScrollerHostProps {
  static override properties = {
    ...VirtualScrollerHostProps.properties,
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
  };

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

  constructor() {
    super();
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
    this.showAll = false;
    this.printMode = 'full';
    this.printMaxItems = 2000;
    this.printRange = null;
    this.minTargetSize = 24;
    this.customScrollbar = false;
    this.selectionIndicator = 'background';
    this.reorderKeyboardShortcut = null;
    (this as unknown as { density: string }).density = 'standard';
    this.skin = 'default';
    this.passiveListeners = true;
    this.renderBatching = false;
    this.scheduler = null;
    this.devLayoutGuard = false;
  }
}
