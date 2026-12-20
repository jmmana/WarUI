import type { PropertyDeclarations } from 'lit';
import { type WarDataListAriaRole } from './a11y.js';
import { DataListPropsItemsDensityState } from './data-list-props-items-density-state.js';
import { type WarDataListCatalog } from './i18n.js';
import { type WarDataListPerfBudget,type WarDataListPerfMode } from './perf.js';
import { type WarDataListMigration,type WarDataListStateSlice } from './state.js';
import type { WarDataListPartName,WarDataListSizeName,WarDataListThemeName } from './theme.js';
import type { WarDataListKey,WarDataListTemplateResult } from './types.js';

export class DataListPropsPagingKeyboardState extends DataListPropsItemsDensityState {
  static override properties: PropertyDeclarations = {
    showPageSizeSelector: {
      type: Boolean,
      attribute: 'show-page-size-selector',
    },
    showRangeSummary: { type: Boolean, attribute: 'show-range-summary' },
    showPageJump: { type: Boolean, attribute: 'show-page-jump' },
    rangeSummaryTemplate: { attribute: 'range-summary-template' },
    pagerPosition: { attribute: 'pager-position' },
    pagerMaxButtons: { type: Number, attribute: 'pager-max-buttons' },
    pagerLabels: { attribute: false },
    followOutput: { attribute: 'follow-output' },
    atBottomThreshold: { type: Number, attribute: 'at-bottom-threshold' },
    newItemsIndicatorTemplate: { attribute: false },
    scrollStateKey: { attribute: 'scroll-state-key' },
    persistScroll: { attribute: 'persist-scroll' },
    pagingUrlSync: { attribute: false },
    theme: { attribute: 'theme' },
    size: { attribute: 'size' },
    tokens: { attribute: false },
    partClasses: { attribute: false },
    unstyled: { type: Boolean, reflect: true },
    icons: { attribute: false },
    stateKey: { attribute: 'state-key' },
    stateSlices: { attribute: false },
    stateVersion: { type: Number, attribute: 'state-version' },
    stateMigrations: { attribute: false },
    stateAdapter: { attribute: false },
    stateDebounceMs: { type: Number, attribute: 'state-debounce-ms' },
    stateHistory: { type: Boolean, attribute: 'state-history' },
    crossTabSync: { type: Boolean, attribute: 'cross-tab-sync' },
    exportFields: { attribute: false },
    printMode: { type: Boolean, reflect: true, attribute: 'print-mode' },
    performanceMode: { attribute: 'performance-mode' },
    perfBudget: { attribute: false },
    perfOverlay: { type: Boolean, attribute: 'perf-overlay' },
    profile: { type: Boolean },
    ariaRole: { attribute: 'aria-role' },
    unknownTotal: { type: Boolean, attribute: 'unknown-total' },
    activeKey: { attribute: false },
    focusModel: { attribute: 'focus-model' },
    orientation: { attribute: 'orientation' },
    pageStep: { attribute: 'page-step' },
    typeAhead: { type: Boolean, attribute: 'type-ahead' },
    typeAheadTimeout: { type: Number, attribute: 'type-ahead-timeout' },
    typeAheadTextField: { attribute: 'type-ahead-text-field' },
    typeAheadMatcher: { attribute: false },
    selectionFollowsFocus: {
      type: Boolean,
      attribute: 'selection-follows-focus',
    },
    announceFilterResults: {
      type: Boolean,
      attribute: 'announce-filter-results',
    },
    announcementDebounce: { type: Number, attribute: 'announcement-debounce' },
    disableAnnouncements: { type: Boolean, attribute: 'disable-announcements' },
    focusFallback: { attribute: 'focus-fallback' },
    motion: { attribute: 'motion' },
    keymap: { attribute: false },
    disableCharacterKeyShortcuts: {
      type: Boolean,
      attribute: 'disable-character-key-shortcuts',
    },
    a11yCheck: { attribute: 'a11y-check' },
    scrollPaddingTop: { type: Number, attribute: 'scroll-padding-top' },
    scrollPaddingBottom: { type: Number, attribute: 'scroll-padding-bottom' },
    stickyOffsetsAuto: { type: Boolean, attribute: 'sticky-offsets-auto' },
    locale: { attribute: 'locale' },
    fallbackLocale: { attribute: 'fallback-locale' },
    messages: { attribute: false },
    deriveDirFromLocale: { type: Boolean, attribute: 'derive-dir-from-locale' },
    resortOnLocaleChange: {
      type: Boolean,
      attribute: 'resort-on-locale-change',
    },
  };

  declare showPageSizeSelector: boolean;

  declare showRangeSummary: boolean;

  declare showPageJump: boolean;

  /** Pattern with {from}, {to} and {total} placeholders. */
  declare rangeSummaryTemplate: string;

  declare pagerPosition: 'top' | 'bottom' | 'both';

  declare pagerMaxButtons: number;

  declare pagerLabels?: Partial<
    Record<'previous' | 'next' | 'page' | 'pageSize' | 'jump' | 'go', string>
  >;

  declare followOutput: 'auto' | 'smooth' | false;

  declare atBottomThreshold: number;

  declare newItemsIndicatorTemplate?: (
    unseen: number,
  ) => WarDataListTemplateResult | string;

  declare scrollStateKey?: string;

  declare persistScroll: 'memory' | 'session' | 'none';

  declare pagingUrlSync?: {
    paramNames?: { page?: string; pageSize?: string; cursor?: string };
    historyMode?: 'push' | 'replace';
  };

  declare theme: WarDataListThemeName;

  declare size: WarDataListSizeName;

  declare tokens?: Record<string, string>;

  declare partClasses?: Partial<Record<WarDataListPartName, string>>;

  declare unstyled: boolean;

  declare icons?: Partial<
    Record<'expand' | 'collapse' | 'drag' | 'sortAsc' | 'sortDesc', string>
  >;

  declare stateKey?: string;

  declare stateSlices?: WarDataListStateSlice[];

  declare stateVersion: number;

  declare stateMigrations?: Record<number, WarDataListMigration>;

  declare stateAdapter?: {
    getItem(key: string): string | null;
    setItem(key: string, value: string): void;
  };

  declare stateDebounceMs: number;

  declare stateHistory: boolean;

  declare crossTabSync: boolean;

  declare exportFields?: string[];

  declare printMode: boolean;

  declare performanceMode: 'auto' | WarDataListPerfMode;

  declare perfBudget?: WarDataListPerfBudget;

  declare perfOverlay: boolean;

  declare profile: boolean;

  declare ariaRole: WarDataListAriaRole;

  declare unknownTotal: boolean;

  declare activeKey?: WarDataListKey;

  declare focusModel: 'roving' | 'activedescendant';

  declare orientation: 'vertical' | 'horizontal';

  declare pageStep: 'viewport' | number;

  declare typeAhead: boolean;

  declare typeAheadTimeout: number;

  declare typeAheadTextField?: string;

  declare typeAheadMatcher?: (text: string, query: string) => boolean;

  declare selectionFollowsFocus: boolean;

  declare announceFilterResults: boolean;

  declare announcementDebounce: number;

  declare disableAnnouncements: boolean;

  declare focusFallback: 'previous' | 'next' | 'first' | 'container';

  declare motion: 'system' | 'reduce' | 'full';

  declare keymap?: Record<string, string>;

  declare disableCharacterKeyShortcuts: boolean;

  declare a11yCheck: 'off' | 'warn' | 'report';

  declare scrollPaddingTop: number;

  declare scrollPaddingBottom: number;

  declare stickyOffsetsAuto: boolean;

  declare locale?: string;

  declare fallbackLocale?: string;

  declare messages?: WarDataListCatalog;

  declare deriveDirFromLocale: boolean;

  declare resortOnLocaleChange: boolean;

  constructor() {
    super();
    this.showPageSizeSelector = false;
    this.showRangeSummary = false;
    this.showPageJump = false;
    this.rangeSummaryTemplate = '{from}-{to} of {total}';
    this.pagerPosition = 'bottom';
    this.pagerMaxButtons = 7;
    this.followOutput = false;
    this.atBottomThreshold = 1;
    this.persistScroll = 'none';
    this.theme = 'system';
    this.size = 'md';
    this.unstyled = false;
    this.stateVersion = 1;
    this.stateDebounceMs = 300;
    this.stateHistory = false;
    this.crossTabSync = false;
    this.printMode = false;
    this.performanceMode = 'auto';
    this.perfOverlay = false;
    this.profile = false;
    this.ariaRole = 'list';
    this.unknownTotal = false;
    this.focusModel = 'roving';
    this.orientation = 'vertical';
    this.pageStep = 'viewport';
    this.typeAhead = false;
    this.typeAheadTimeout = 700;
    this.selectionFollowsFocus = false;
    this.announceFilterResults = false;
    this.announcementDebounce = 150;
    this.disableAnnouncements = false;
    this.focusFallback = 'next';
    this.motion = 'system';
    this.disableCharacterKeyShortcuts = false;
    this.a11yCheck = 'off';
    this.scrollPaddingTop = 0;
    this.scrollPaddingBottom = 0;
    this.stickyOffsetsAuto = false;
    this.deriveDirFromLocale = false;
    this.resortOnLocaleChange = false;
  }
}
