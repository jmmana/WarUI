import {
  accordionMessages,
  accordionMessage,
  type WarAccordionPluralForms,
  type WarAccordionMissingMessageHandler,
  type WarAccordionFallbackLocales,
  type WarAccordionMessageResolution,
  accordionTemplate,
  subscribeAccordionLocale,
  registerLocale,
  type WarAccordionMessages,
  type WarAccordionAriaMessages,
} from './accordion-messages.js';
import { html, nothing, type PropertyValues } from 'lit';
import type {
  WarAccordionEvent,
  WarAccordionEventDetail,
  WarAccordionEventName,
} from './accordion-events.js';
import type {
  WarAccordionPrintOptions,
  DragState,
  WarAccordionDragHandle,
  WarAccordionReorderAnnouncements,
} from './accordion-reorder.js';
import {
  OTHER_SECTION,
  groupEntries,
  type WarAccordionGroupBy,
  type WarAccordionGroupConfig,
  type WarAccordionGroupOrder,
  type WarAccordionSection,
} from './accordion-sections.js';
import { ifDefined } from 'lit/directives/if-defined.js';
import {
  WarTheme,
  subscribeAccordionTheme,
  type WarAccordionThemeName,
} from './accordion-theme.js';
import {
  accordionCollator,
  accordionSort,
  accordionNumber,
  accordionDate,
  type WarAccordionSortDirection,
  type WarAccordionCollatorOptions,
  type WarAccordionSortCompare,
  type WarAccordionContentDirMode,
  type WarAccordionHeaderMetadata,
  type WarAccordionMetaFormat,
  type WarAccordionWritingMode,
  type WarAccordionDirection,
  type WarAccordionHeaderTextOverflow,
} from './accordion-intl.js';
import { unsafeHTML } from 'lit/directives/unsafe-html.js';
import { repeat } from 'lit/directives/repeat.js';
import { defineWarElement } from '../../base/registration.js';
import { devWarn } from '../../base/dev-warn.js';
import {
  resolveTestIds,
  type WarAccordionEnvironment,
  type WarAccordionTestIds,
} from './accordion-testids.js';
import { WarElement } from '../../base/war-element.js';
import { accordionStyles } from './accordion-styles.js';
import {
  findRanges,
  queryTerms,
  textMatches,
  textNodes,
  unwrap,
  wrapRanges,
  type WarAccordionMatchMode,
  type WarAccordionMatchOptions,
} from './accordion-search.js';
import {
  WarAccordionItem,
  type WarAccordionSlotRenderer,
} from './war-accordion-item.js';
import { defineFeatures } from '../../base/features.js';

export type WarAccordionExpandMode = 'single' | 'multiple';
export type WarAccordionOverflowPolicy =
  'close-oldest' | 'close-newest' | 'block';
export type WarAccordionModeChangeStrategy =
  'keep-first' | 'keep-last-opened' | 'keep-focused' | 'collapse-all';
export type WarAccordionSearchScope = 'header' | 'content' | 'both';
export type WarAccordionAutoExpand = 'none' | 'content' | 'all';
export type WarAccordionFilterCombine = 'and' | 'or';
export type WarAccordionFilterPredicate = (
  item: WarAccordionItem,
  data: WarAccordionData,
  query: string,
) => boolean;
export type WarAccordionSource =
  | 'user'
  | 'api'
  | 'find'
  | 'mode-change'
  | 'search'
  | 'hash'
  | 'storage'
  | 'parentCollapse';
export type WarAccordionErrorCode =
  | 'item-not-found'
  | 'blocked-by-limit'
  | 'not-collapsible'
  | 'guard-failed'
  | 'REENTRANCY_LIMIT';
export type WarAccordionGuard = (
  detail: WarAccordionChangeDetail,
) => boolean | Promise<boolean>;
/** Where open values are kept between visits; `load` may be asynchronous. */
export interface WarAccordionPersistence {
  load(): string[] | null | Promise<string[] | null>;
  save(values: string[]): void | Promise<void>;
}
export interface WarAccordionBulkResult {
  changed: string[];
  blocked: string[];
}
export type WarAccordionData = Readonly<Record<string, unknown>>;

export interface WarAccordionChangeDetail {
  value: string;
  index: number;
  expanded: boolean;
  source: WarAccordionSource;
}
export interface WarAccordionExpandedDetail extends WarAccordionChangeDetail {
  /** Expanded values in document order. */
  values: string[];
  reason: WarAccordionSource;
}
export interface WarAccordionResult {
  status:
    | 'opened'
    | 'closed'
    | 'unchanged'
    | 'blocked'
    | 'not-found'
    | 'pending'
    | 'queued';
  code?: WarAccordionErrorCode;
  /** Present when the call was queued; resolves with the final result. */
  done?: Promise<WarAccordionResult>;
}
export interface WarAccordionMethodOptions {
  /** Skips the cancelable before event and the guard. */
  silent?: boolean;
  focus?: boolean;
  scrollIntoView?: boolean;
}

export type WarAccordionFocusOnRemove = 'next' | 'previous' | 'container';
export type WarAccordionOrientation = 'vertical' | 'horizontal';
export type WarAccordionHeaderWrap = 'wrap' | 'truncate';
export type WarAccordionAlignment = 'start' | 'center' | 'end';
export type WarAccordionSSRMountStrategy =
  'same' | 'eager-all' | 'expanded-only';
export type WarAccordionMountStrategy = 'eager' | 'lazy' | 'unmount';
/** Global defaults applied to every accordion created afterwards. */
export interface WarAccordionDefaults {
  collapsible: boolean;
  expandMode: WarAccordionExpandMode;
  duration: number;
  density: 'compact' | 'comfortable' | 'spacious' | '';
  variant: string;
}
type Persist = typeof import('./features/persist.js');

const accordionDefaults: Partial<WarAccordionDefaults> = {};
export function setWarAccordionDefaults(
  defaults: Partial<WarAccordionDefaults>,
): void {
  Object.assign(accordionDefaults, defaults);
}
export function resetWarAccordionDefaults(): void {
  for (const key of Object.keys(accordionDefaults))
    delete accordionDefaults[key as keyof WarAccordionDefaults];
}
const testIdRegistry = new Map<string, Set<WarAccordion>>();
let instanceCounter = 0;
let generated = 0;
const text = (value: unknown): string =>
  typeof value === 'string' ||
  typeof value === 'number' ||
  typeof value === 'boolean'
    ? String(value)
    : '';

type UnitOf =
  | { kind: 'item'; entry: WarAccordionData; index: number; collapsed: boolean }
  | { kind: 'section'; section: WarAccordionSection; collapsed: boolean };

/**
 * A group of expandable sections.
 *
 * The tag is `war-accordion-list` because `war-accordion` is the disclosure
 * panel group of `war-collapse`.
 *
 * @tag war-accordion-list
 *
 * @slot - `war-accordion-item` elements.
 * @slot empty - Shown while there are no items.
 * @fires war-expanded-change - Requested or applied expanded values after one action.
 * @fires war-before-expand - Cancelable, before an item opens.
 * @fires war-before-collapse - Cancelable, before an item closes.
 * @fires war-item-expand - An item opened.
 * @fires war-item-collapse - An item closed.
 * @fires war-items-change - A new `items` array was set.
 */
export class WarAccordion extends WarElement {
  /** Loaded when one of their properties is set; `accordion/full` loads all. */
  static override features = defineFeatures({
    persist: {
      props: { persistKey: '', persistStorage: 'local' },
      load: () => import('./features/persist.js'),
    },
  });

  static override properties = {
    showItemCount: { type: Boolean, attribute: 'show-item-count' },
    sortBy: { attribute: 'sort-by' },
    sortDirection: { attribute: 'sort-direction' },
    sortLocale: { attribute: 'sort-locale' },
    sortCollatorOptions: { attribute: false },
    sortCompare: { attribute: false },
    itemContentDirMode: { attribute: 'item-content-dir-mode' },
    headerMeta: { attribute: false },
    metaFormat: { attribute: false },
    numberingSystem: { attribute: 'numbering-system' },
    calendar: {},
    writingModeAware: { type: Boolean, attribute: 'writing-mode-aware' },
    fallbackLocales: { attribute: false },
    onMissingMessage: { attribute: false },
    headerTextOverflow: { attribute: 'header-text-overflow' },
    headerMaxLines: { type: Number, attribute: 'header-max-lines' },
    ssrDirHint: { attribute: 'ssr-dir-hint' },
    dir: { reflect: true },
    theme: { reflect: true },
    contrastMapping: { type: Boolean, attribute: 'contrast-mapping' },
    resolvedTheme: { state: true },

    virtualize: { type: Boolean },
    itemHeight: { type: Number, attribute: 'item-height' },
    estimatedItemHeight: { type: Number, attribute: 'estimated-item-height' },
    overscan: { type: Number },
    viewportHeight: { type: Number, attribute: 'viewport-height' },
    focusedIndex: { type: Number },
    focusOnRemove: { attribute: 'focus-on-remove' },
    orientation: { reflect: true },
    keyboardNavigation: { type: Boolean },
    headingLevel: { attribute: 'heading-level' },
    headerWrap: { attribute: 'header-wrap', reflect: true },
    messages: { attribute: false },
    ariaMessages: { attribute: false },
    regionLabelTemplate: { attribute: false },
    toggleLabelTemplate: { attribute: false },
    toolbar: { type: Boolean },
    idPrefix: { attribute: 'id-prefix' },
    ssrMountStrategy: { attribute: 'ssr-mount-strategy' },
    mountStrategy: { attribute: 'mount-strategy' },
    expandedIds: { attribute: false },
    regionRole: { type: Boolean },

    focusMode: { attribute: 'focus-mode' },
    activeItemId: { attribute: 'active-item-id' },
    arrowNavigation: {
      converter: (v: string | null) => v !== 'false',
      attribute: 'arrow-navigation',
    },
    announce: { type: String },
    announceMessages: { attribute: false },
    announceDebounce: { type: Number, attribute: 'announce-debounce' },
    showBulkControls: { type: Boolean, attribute: 'show-bulk-controls' },
    bulkLabels: { attribute: false },
    groups: { attribute: false },
    groupBy: { attribute: false },
    groupField: { type: String, attribute: 'group-field' },
    groupOrder: { type: String, attribute: 'group-order' },
    sectionCollapsible: { type: Boolean, attribute: 'section-collapsible' },
    collapsedSections: { attribute: false },
    sectionHeadingLevel: { type: Number, attribute: 'section-heading-level' },
    otherSectionLabel: { type: String, attribute: 'other-section-label' },
    showSectionCounts: { type: Boolean, attribute: 'show-section-counts' },
    hideEmptySections: {
      converter: (v: string | null) => v !== 'false',
      attribute: 'hide-empty-sections',
    },
    autoExpandSections: {
      converter: (v: string | null) => v !== 'false',
      attribute: 'auto-expand-sections',
    },
    sectionMatchCount: { type: Boolean, attribute: 'section-match-count' },
    restoreSectionsOnClear: {
      converter: (v: string | null) => v !== 'false',
      attribute: 'restore-sections-on-clear',
    },
    sectionCounts: { state: true },
    stickyHeaders: { type: Boolean, attribute: 'sticky-headers' },
    scrollIntoViewOnOpen: {
      type: String,
      attribute: 'scroll-into-view-on-open',
    },
    scrollBehavior: { type: String, attribute: 'scroll-behavior' },
    scrollBlock: { type: String, attribute: 'scroll-block' },
    scrollOffset: { type: Number, attribute: 'scroll-offset' },
    stickySections: {
      type: Boolean,
      attribute: 'sticky-sections',
      reflect: true,
    },
    stickyStacking: {
      type: String,
      attribute: 'sticky-stacking',
      reflect: true,
    },
    stickyOffset: { type: Number, attribute: 'sticky-offset' },
    stickyContainer: { type: String, attribute: 'sticky-container' },
    selectionMode: { type: String, attribute: 'selection-mode' },
    selectedIds: { attribute: false },
    printMode: { type: String, attribute: 'print-mode' },
    printScope: { type: String, attribute: 'print-scope' },
    printPageBreak: { type: String, attribute: 'print-page-break' },
    printToc: { type: Boolean, attribute: 'print-toc' },
    printNested: {
      converter: (v: string | null) => v !== 'false',
      attribute: 'print-nested',
    },
    printTocEntries: { state: true },
    printIncludeFiltered: {
      type: Boolean,
      attribute: 'print-include-filtered',
    },
    selectAllScope: { type: String, attribute: 'select-all-scope' },
    keepHiddenSelection: {
      converter: (v: string | null) => v !== 'false',
      attribute: 'keep-hidden-selection',
    },
    bulkActions: { attribute: false },
    bulkSummary: { attribute: false },
    sectionSelection: { type: Boolean, attribute: 'section-selection' },
    selectionPosition: { type: String, attribute: 'selection-position' },
    reentrancyLimit: { type: Number, attribute: 'reentrancy-limit' },
    revealInvalid: { type: String, attribute: 'reveal-invalid' },
    focusFirstInvalid: {
      converter: (v: string | null) => v !== 'false',
      attribute: 'focus-first-invalid',
    },
    historyMode: { type: String, attribute: 'history-mode' },
    hashFormat: { type: String, attribute: 'hash-format' },
    scrollOnHashOpen: {
      converter: (v: string | null) => v !== 'false',
      attribute: 'scroll-on-hash-open',
    },
    scrollMarginTop: { type: Number, attribute: 'scroll-margin-top' },
    renderMode: { type: String, attribute: 'render-mode' },
    disableInitialAnimation: {
      converter: (v: string | null) => v !== 'false',
      attribute: 'disable-initial-animation',
    },
    testIds: { type: String, attribute: 'test-ids' },
    testIdPrefix: { type: String, attribute: 'test-id-prefix' },
    testIdsEnvironment: { attribute: false },
    idSeed: { type: String, attribute: 'id-seed' },
    testMode: { type: Boolean, attribute: 'test-mode' },
    loopFocus: {
      converter: (v: string | null) => v !== 'false',
      attribute: 'loop-focus',
    },
    reorderable: { type: Boolean },
    crossSectionReorder: { type: Boolean, attribute: 'cross-section-reorder' },
    canDrop: { attribute: false },
    lockedItems: { attribute: false },
    expandOnDragHover: {
      converter: (v: string | null) => v !== 'false',
      attribute: 'expand-on-drag-hover',
    },
    dragHandle: { type: String, attribute: 'drag-handle' },
    reorderDisabledWhileFiltering: {
      converter: (v: string | null) => v !== 'false',
      attribute: 'reorder-disabled-while-filtering',
    },
    keyboardReorder: { type: Boolean, attribute: 'keyboard-reorder' },
    reorderAnnouncements: { attribute: false },
    hiddenUntilFound: { type: Boolean, attribute: 'hidden-until-found' },
    keepMounted: {
      converter: (v: string | null) => v !== 'false',
      attribute: 'keep-mounted',
    },
    stateAnnouncement: { state: true },
    expandMode: { type: String, attribute: 'expand-mode' },
    collapsible: {
      converter: (value: string | null) => value !== 'false',
    },
    expanded: { type: Array },
    value: {
      attribute: 'value',
      converter: (v: string | null) =>
        v === null ? undefined : v.split(',').filter(Boolean),
    },
    disabledItems: { attribute: false },
    renderHeader: { attribute: false },
    renderIndicator: { attribute: false },
    defaultValue: {
      attribute: 'default-value',
      converter: (v: string | null) =>
        v === null ? undefined : v.split(',').filter(Boolean),
    },
    defaultExpanded: { type: Array, attribute: 'default-expanded' },
    maxExpanded: { type: Number, attribute: 'max-expanded' },
    overflowPolicy: { type: String, attribute: 'overflow-policy' },
    modeChangeStrategy: { type: String, attribute: 'mode-change-strategy' },
    items: { type: Array },
    headerField: { type: String, attribute: 'header-field' },
    subtitleField: { type: String, attribute: 'subtitle-field' },
    contentField: { type: String, attribute: 'content-field' },
    footerField: { type: String, attribute: 'footer-field' },
    expandedField: { type: String, attribute: 'expanded-field' },
    emptyText: { type: String, attribute: 'empty-text' },
    variant: { type: String, reflect: true },
    density: { type: String, reflect: true },
    elevation: { type: String, reflect: true },
    unstyled: { type: Boolean, reflect: true },
    duration: { type: Number },
    collapseDuration: { type: Number, attribute: 'collapse-duration' },
    easing: { type: String },
    fade: { type: Boolean },
    childrenField: { type: String, attribute: 'children-field' },
    contentRendering: { type: String, attribute: 'content-rendering' },
    keepAlive: { type: Boolean, attribute: 'keep-alive' },
    keepAliveInclude: { attribute: false },
    keepAliveExclude: { attribute: false },
    deferMount: { type: String, attribute: 'defer-mount' },
    deferMountTimeout: { type: Number, attribute: 'defer-mount-timeout' },
    prefetchOn: { attribute: false },
    prefetchDelay: { type: Number, attribute: 'prefetch-delay' },
    animationStrategy: { type: String, attribute: 'animation-strategy' },
    scrollAnchoring: { type: Boolean, attribute: 'scroll-anchoring' },
    scrollIntoViewOnExpand: {
      type: Boolean,
      attribute: 'scroll-into-view-on-expand',
    },
    measureStrategy: { type: String, attribute: 'measure-strategy' },
    heightTransition: { type: String, attribute: 'height-transition' },
    hashLinking: { type: Boolean, attribute: 'hash-linking' },
    collapseDescendants: { type: Boolean, attribute: 'collapse-descendants' },
    closeChildrenOnCollapse: {
      type: Boolean,
      attribute: 'close-children-on-collapse',
    },
    staggerDelay: { type: Number, attribute: 'stagger-delay' },
    maxStaggerTotal: { type: Number, attribute: 'max-stagger-total' },
    hashSync: { type: Boolean, attribute: 'hash-sync' },
    persistKey: { type: String, attribute: 'persist-key' },
    persistStorage: { type: String, attribute: 'persist-storage' },
    loading: { type: Boolean, reflect: true },
    skeletonCount: { type: Number, attribute: 'skeleton-count' },
    count: { state: true },
    searchable: { type: Boolean },
    searchQuery: { type: String, attribute: 'search-query' },
    searchPlaceholder: { type: String, attribute: 'search-placeholder' },
    searchScope: { type: String, attribute: 'search-scope' },
    searchContentSelector: {
      type: String,
      attribute: 'search-content-selector',
    },
    searchTextExtractor: { attribute: false },
    highlightMatches: { type: Boolean, attribute: 'highlight-matches' },
    highlightClass: { type: String, attribute: 'highlight-class' },
    highlightTag: { type: String, attribute: 'highlight-tag' },
    activeHighlightClass: { type: String, attribute: 'active-highlight-class' },
    autoExpandMatches: { type: String, attribute: 'auto-expand-matches' },
    restoreExpandedOnClear: {
      type: Boolean,
      attribute: 'restore-expanded-on-clear',
    },
    maxAutoExpanded: { type: Number, attribute: 'max-auto-expanded' },
    caseSensitive: { type: Boolean, attribute: 'case-sensitive' },
    ignoreDiacritics: { type: Boolean, attribute: 'ignore-diacritics' },
    wholeWord: { type: Boolean, attribute: 'whole-word' },
    matchMode: { type: String, attribute: 'match-mode' },
    searchDebounce: { type: Number, attribute: 'search-debounce' },
    minSearchLength: { type: Number, attribute: 'min-search-length' },
    locale: { type: String },
    announceResults: { type: Boolean, attribute: 'announce-results' },
    noResultsText: { type: String, attribute: 'no-results-text' },
    resultSummaryTemplate: { attribute: false },
    matchNavigation: { type: Boolean, attribute: 'match-navigation' },
    wrapMatches: { type: Boolean, attribute: 'wrap-matches' },
    activeMatchIndex: { type: Number, attribute: 'active-match-index' },
    filterPredicate: { attribute: false },
    filterCombine: { type: String, attribute: 'filter-combine' },
    matchCount: { state: true },
    visibleCount: { state: true },
    announcement: { state: true },
  };

  declare showItemCount: boolean;
  declare sortBy: string;
  declare sortDirection: WarAccordionSortDirection;
  declare sortLocale: string;
  declare sortCollatorOptions: WarAccordionCollatorOptions;
  declare sortCompare?: WarAccordionSortCompare;
  declare itemContentDirMode: WarAccordionContentDirMode;
  declare headerMeta: WarAccordionHeaderMetadata;
  declare metaFormat: WarAccordionMetaFormat;
  declare numberingSystem: string;
  declare calendar: string;
  declare writingModeAware: boolean;
  declare fallbackLocales: WarAccordionFallbackLocales;
  declare onMissingMessage?: WarAccordionMissingMessageHandler;
  declare headerTextOverflow: WarAccordionHeaderTextOverflow;
  declare headerMaxLines: number;
  declare ssrDirHint?: WarAccordionDirection;
  declare dir: string;
  declare theme: WarAccordionThemeName;
  declare contrastMapping: boolean;
  declare resolvedTheme: WarAccordionThemeName;
  #missingMessages = new Map<string, Set<string>>();
  #themeCleanup?: () => void;
  #mediaCleanup?: () => void;
  #dateTimer?: ReturnType<typeof setInterval>;
  #themeSource: 'api' | 'system' | 'registry' = 'api';
  #sortCache: WarAccordionData[] = [];
  #sorted = false;
  #reportMissing = (key: string, locale: string): void => {
    const keys = this.#missingMessages.get(locale) ?? new Set<string>();
    if (keys.has(key)) return;
    keys.add(key);
    this.#missingMessages.set(locale, keys);
    this.onMissingMessage?.(key, locale);
    devWarn('war-accordion-list', `Missing message ${key} for ${locale}`);
  };
  getMissingMessages(): Record<string, string[]> {
    return Object.fromEntries(
      [...this.#missingMessages].map(([locale, keys]) => [locale, [...keys]]),
    );
  }
  resolveMessage(key: string): WarAccordionMessageResolution {
    const resolved = accordionMessage(
      this.locale || 'en',
      key,
      this.fallbackLocales,
      this.messages,
      this.#reportMissing,
    );
    return {
      text:
        typeof resolved.value === 'string'
          ? resolved.value
          : resolved.value.other,
      locale: resolved.locale,
    };
  }
  formatCount(
    count: number,
    message: string | WarAccordionPluralForms = this.localizedMessages
      .itemCount ?? '{count}',
  ): string {
    let category: Intl.LDMLPluralRule = 'other';
    try {
      category = new Intl.PluralRules(this.locale || 'en').select(count);
    } catch {
      /* Invalid locales use the other form. */
    }
    const template =
      typeof message === 'string'
        ? message
        : (message[category] ?? message.other);
    return accordionTemplate(template, {
      count: accordionNumber(this.locale || 'en', count, this.numberingSystem),
    });
  }
  getWritingMode(): WarAccordionWritingMode {
    const mode =
      this.ownerDocument?.defaultView?.getComputedStyle(this).writingMode;
    return mode === 'vertical-rl' || mode === 'vertical-lr'
      ? mode
      : 'horizontal-tb';
  }
  #resolveTheme(): void {
    const previous = this.resolvedTheme;
    this.resolvedTheme =
      this.theme === 'auto'
        ? this.contrastMapping &&
          globalThis.matchMedia?.('(prefers-contrast: more)').matches
          ? 'high-contrast'
          : globalThis.matchMedia?.('(prefers-color-scheme: dark)').matches
            ? 'dark'
            : 'light'
        : this.theme;
    if (
      this.theme &&
      (previous !== this.resolvedTheme || this.#themeSource === 'registry')
    ) {
      const detail = {
        theme: this.resolvedTheme,
        source: this.theme === 'auto' ? 'system' : this.#themeSource,
      };
      this.emit('theme-change', detail);
      this.dispatchEvent(
        new CustomEvent('themeChange', {
          detail,
          bubbles: true,
          composed: true,
        }),
      );
    }
    this.#themeSource = 'api';
  }
  #themeCSS(): string {
    if (!this.theme) return '';
    const rule = (name: string) =>
      Object.entries(WarTheme.resolve(name))
        .map(([key, value]) => `${key}:${value}`)
        .join(';');
    try {
      if (this.theme === 'auto')
        return `:host{${rule('light')}}@media(prefers-color-scheme:dark){:host{${rule('dark')}}}${this.contrastMapping ? `@media(prefers-contrast:more){:host{${rule('high-contrast')}}}` : ''}`;
      return `:host{${rule(this.resolvedTheme || this.theme)}}`;
    } catch {
      devWarn('war-accordion-list', `Unknown theme: ${this.theme}`);
      return '';
    }
  }
  #grouped(): boolean {
    return this.groups.length > 0 || !!this.groupBy;
  }
  #units(
    data: ReadonlyArray<{ entry: WarAccordionData; index: number }>,
  ): Array<
    | {
        kind: 'item';
        entry: WarAccordionData;
        index: number;
        collapsed: boolean;
      }
    | { kind: 'section'; section: WarAccordionSection; collapsed: boolean }
  > {
    if (!this.#grouped())
      return data.map((unit) => ({ kind: 'item', ...unit, collapsed: false }));
    const sections = groupEntries(data, {
      groups: this.groups,
      groupBy: this.groupBy,
      groupField: this.groupField,
      groupOrder: this.groupOrder,
      otherLabel: this.otherSectionLabel,
      locale: this.locale,
    });
    this.#sectionIds = sections.map((section) => section.id);
    return sections.flatMap((section) => {
      const found = this.sectionCounts?.[section.id];
      const searching =
        (this.#searching() || !!this.#printState) && found !== undefined;
      const collapsed =
        this.sectionCollapsible &&
        this.collapsedSections.includes(section.id) &&
        !(searching && this.autoExpandSections && found > 0);
      this.#sectionLabels.set(section.id, section.label);
      for (const unit of section.items)
        this.#sectionOf.set(this.#key(unit.entry, unit.index), section.id);
      return [
        { kind: 'section' as const, section, collapsed },
        ...section.items.map((unit) => ({
          kind: 'item' as const,
          ...unit,
          collapsed,
        })),
      ];
    });
  }
  toggleSection(id: string, collapsed?: boolean): void {
    const next = collapsed ?? !this.collapsedSections.includes(id);
    if (next === this.collapsedSections.includes(id)) return;
    this.collapsedSections = next
      ? [...this.collapsedSections, id]
      : this.collapsedSections.filter((entry) => entry !== id);
    this.emit('section-toggle', { id, collapsed: next });
  }
  #sectionHeading(section: WarAccordionSection, collapsed: boolean) {
    const level = Math.min(6, Math.max(2, this.sectionHeadingLevel));
    const found =
      this.#searching() || this.#printState
        ? this.sectionCounts?.[section.id]
        : undefined;
    const filtered = found !== undefined && this.sectionMatchCount;
    const label =
      this.showSectionCounts || filtered
        ? `${section.label} (${filtered ? found : section.items.length})`
        : section.label;
    const empty = found === 0;
    if (empty && this.hideEmptySections) return nothing;
    const selectable = this.#selectableIn(section.id);
    const chosen = selectable.filter((id) => this.selectedIds.includes(id));
    const box =
      this.sectionSelection &&
      this.selectionMode === 'multiple' &&
      selectable.length > 0
        ? html`<input
            type="checkbox"
            class="section-select"
            part="section-select"
            .checked=${chosen.length === selectable.length}
            .indeterminate=${chosen.length > 0 && chosen.length < selectable.length}
            aria-label=${`Select all in ${section.label}`}
            @change=${(event: Event) =>
              (event.target as HTMLInputElement).checked
                ? this.selectSection(section.id)
                : this.deselectSection(section.id)}
          />`
        : nothing;
    return html`<div
      class="section"
      part="section"
      role="heading"
      aria-level=${level}
      data-section=${section.id}
    >
      ${box}
      ${
        this.sectionCollapsible
          ? html`<button
              type="button"
              aria-expanded=${collapsed ? 'false' : 'true'}
              @click=${() => this.toggleSection(section.id)}
            >
              ${label}
            </button>`
          : label
      }
      ${empty ? html`<span class="section-empty" role="note">${this.localizedMessages.empty}</span>` : nothing}
    </div>`;
  }
  #isSelectable(id: string): boolean {
    const item = this.getItems().find((candidate) => candidate.value === id);
    return !!item && item.selectable && !item.disabled;
  }
  #setSelection(next: string[]): void {
    const before = this.selectedIds;
    const added = next.filter((id) => !before.includes(id));
    const removed = before.filter((id) => !next.includes(id));
    if (added.length === 0 && removed.length === 0) return;
    this.selectedIds = next;
    this.emit('selection-change', { selectedIds: next, added, removed });
  }
  /** Selectable item ids of a section (all sections when omitted). */
  #selectableIn(section?: string): string[] {
    return (this.items ?? []).flatMap((entry, index) => {
      if (!entry || entry.selectable === false || entry.disabled === true)
        return [];
      const id = text(entry.value) || `item-${index}`;
      if (
        this.selectAllScope === 'visible' &&
        this.#searchActive() &&
        this.getItems().find((item) => item.value === id)?.hidden
      )
        return [];
      return section === undefined || this.#sectionOf.get(id) === section
        ? [id]
        : [];
    });
  }
  #searchActive(): boolean {
    return this.#searching() || !!this.filterPredicate;
  }
  getSelectedItems(): WarAccordionItem[] {
    return this.getItems().filter((item) =>
      this.selectedIds.includes(item.value),
    );
  }
  #hiddenSelected(): number {
    return this.getItems().filter(
      (item) => item.hidden && this.selectedIds.includes(item.value),
    ).length;
  }
  #toc() {
    if (this.printTocEntries.length === 0) return nothing;
    return html`<nav class="print-toc" part="print-toc" aria-label="Contents">
      <ol>
        ${this.printTocEntries.map(
          (entry) =>
            html`<li>
              ${entry.section ? html`<span>${entry.section}: </span>` : nothing}${entry.title}
            </li>`,
        )}
      </ol>
    </nav>`;
  }
  #bulkBar() {
    if (this.selectedIds.length === 0 || this.bulkActions.length === 0)
      return nothing;
    const hidden = this.#hiddenSelected();
    const summary = accordionTemplate(
      this.bulkSummary ??
        (hidden > 0
          ? '{count} selected ({hidden} hidden by filter)'
          : '{count} selected'),
      { count: this.selectedIds.length, hidden },
    );
    return html`<div
      class="bulk-bar"
      part="bulk-bar"
      role="toolbar"
      aria-label="Bulk actions"
    >
      <span role="status">${summary}</span>
      ${this.bulkActions.map(
        (action) =>
          html`<button
            type="button"
            @click=${() =>
              this.emit('bulk-action', {
                actionId: action.id,
                ids: [...this.selectedIds],
              })}
          >
            ${action.label}
          </button>`,
      )}
    </div>`;
  }
  selectSection(section: string): void {
    if (this.selectionMode !== 'multiple') return;
    const ids = this.#selectableIn(section);
    this.#setSelection([
      ...this.selectedIds,
      ...ids.filter((id) => !this.selectedIds.includes(id)),
    ]);
  }
  deselectSection(section: string): void {
    const ids = this.#selectableIn(section);
    this.#setSelection(this.selectedIds.filter((id) => !ids.includes(id)));
  }
  selectAll(): void {
    if (this.selectionMode !== 'multiple') return;
    const ids = this.#selectableIn();
    this.#setSelection(
      this.selectAllScope === 'visible' && this.#searchActive()
        ? [
            ...this.selectedIds,
            ...ids.filter((id) => !this.selectedIds.includes(id)),
          ]
        : ids,
    );
  }
  selectItem(id: string): void {
    if (this.selectionMode === 'none' || !this.#isSelectable(id)) return;
    this.#setSelection(
      this.selectionMode === 'single'
        ? [id]
        : this.selectedIds.includes(id)
          ? this.selectedIds
          : [...this.selectedIds, id],
    );
  }
  deselectItem(id: string): void {
    this.#setSelection(this.selectedIds.filter((entry) => entry !== id));
  }
  clearSelection(): void {
    this.#setSelection([]);
  }
  #invalidFields(item: WarAccordionItem): HTMLElement[] {
    return [
      ...item.querySelectorAll<HTMLInputElement>('input,select,textarea'),
    ].filter((field) => !field.validity.valid);
  }
  #onInvalid(event: Event): void {
    const item = (event.target as Element | null)?.closest?.(
      'war-accordion-item',
    ) as WarAccordionItem | null;
    if (!item || !this.getItems().includes(item)) return;
    item.errorCount = this.#invalidFields(item).length;
    const first = this.#invalidQueue.size === 0;
    this.#invalidQueue.add(item);
    if (first)
      queueMicrotask(() => {
        const batch = this.getItems().filter((entry) =>
          this.#invalidQueue.has(entry),
        );
        this.#invalidQueue.clear();
        this.#reveal(batch);
      });
  }
  #reveal(batch: WarAccordionItem[]): void {
    if (this.revealInvalid === 'off' || batch.length === 0) return;
    const targets = this.revealInvalid === 'first' ? batch.slice(0, 1) : batch;
    for (const item of targets) this.#request(item, true, 'api');
    this.emit('invalid-reveal', { ids: targets.map((item) => item.value) });
    const field = this.#invalidFields(targets[0]!)[0];
    if (this.focusFirstInvalid && field)
      void targets[0]!.updateComplete.then(() => field.focus());
  }
  /** Manual validation reporting for custom validators and novalidate forms. */
  reportInvalid(itemId: string, count: number): void {
    const item = this.#find(itemId);
    if (!item) return;
    item.errorCount = Math.max(0, count);
    if (count > 0) this.#reveal([item]);
  }
  /** Replaces native details/summary children with enhanced items, keeping open state. */
  #upgradeDetails(): void {
    if (this.renderMode !== 'progressive' || this.#upgraded) return;
    const doc = this.ownerDocument;
    const details = [...this.children].filter(
      (child): child is HTMLDetailsElement =>
        child instanceof HTMLDetailsElement,
    );
    if (details.length === 0) return;
    this.#upgraded = true;
    if (
      details.some((entry) => entry.getAttribute('name')) &&
      !this.hasAttribute('expand-mode')
    )
      this.expandMode = 'single';
    else if (!details.some((entry) => entry.getAttribute('name')))
      this.expandMode = 'multiple';
    details.forEach((entry, index) => {
      const item = doc.createElement('war-accordion-item') as WarAccordionItem;
      item.value = entry.id || `details-${index + 1}`;
      const summary = entry.querySelector(':scope > summary');
      item.header = summary?.textContent?.trim() ?? '';
      item.defaultOpen = entry.open;
      const panel = doc.createElement('div');
      panel.slot = 'panel';
      for (const node of [...entry.childNodes])
        if (node !== summary) panel.append(node);
      item.append(panel);
      entry.replaceWith(item);
    });
    this.#sync();
    this.emit('upgrade', { items: details.length });
  }
  /** Current order of item values. */
  get order(): string[] {
    const markup = this.getItems()
      .filter((item) => item.parentNode === this)
      .map((item) => item.value);
    const data = (this.items ?? []).flatMap((entry, index) =>
      entry ? [text(entry.value) || `item-${index}`] : [],
    );
    return [...markup, ...data];
  }
  #canReorder(): boolean {
    return (
      this.reorderable &&
      !(this.reorderDisabledWhileFiltering && this.#searching())
    );
  }
  /** Moves an item and reports it; false when a listener cancelled the move. */
  reorderItem(
    value: string,
    toIndex: number,
    source: 'pointer' | 'keyboard' | 'api' = 'api',
  ): boolean {
    const items = this.getItems();
    const fromIndex = items.findIndex((item) => item.value === value);
    if (fromIndex < 0) return false;
    const target = Math.max(0, Math.min(items.length - 1, toIndex));
    if (target === fromIndex) return false;
    if (
      !this.emit(
        'before-reorder',
        { itemId: value, fromIndex, toIndex: target, source },
        { cancelable: true },
      )
    )
      return false;
    const before = this.getItems().map((item) => item.value);
    this.move(value, target);
    const order = before.filter((id) => id !== value);
    order.splice(target, 0, value);
    this.emit('item-reorder', {
      itemId: value,
      fromIndex,
      toIndex: target,
      order,
      source,
    });
    return true;
  }
  /** Moves an item programmatically; emits item-reorder with source "api". */
  moveItem(id: string, toIndex: number): boolean {
    return this.reorderItem(id, toIndex, 'api');
  }
  #say(
    kind: keyof WarAccordionReorderAnnouncements,
    item: WarAccordionItem,
    position: number,
  ): void {
    const defaults: WarAccordionReorderAnnouncements = {
      grab: '{title}, grabbed, position {position} of {total}',
      move: '{title}, position {position} of {total}',
      drop: '{title} dropped, position {position} of {total}',
      cancel: 'Move cancelled. {title}, position {position} of {total}',
    };
    const items = this.getItems();
    this.stateAnnouncement = accordionTemplate(
      this.reorderAnnouncements[kind] ?? defaults[kind],
      {
        title: item.header,
        position,
        total: items.length,
      },
    );
  }
  #refocus(item: WarAccordionItem): void {
    void this.updateComplete
      .then(() => item.updateComplete)
      .then(() => item.focusHandle());
  }
  #handleKey(event: CustomEvent<{ key: string }>): void {
    const item = event
      .composedPath()
      .find(
        (node): node is WarAccordionItem => node instanceof WarAccordionItem,
      );
    if (!item || !this.keyboardReorder || !this.#canReorder()) return;
    const key = event.detail.key;
    const items = this.getItems();
    const at =
      this.#grab?.value === item.value ? this.#grab.at : items.indexOf(item);
    if (!this.#grab) {
      if (key !== ' ' && key !== 'Enter') return;
      const section = this.#sectionOf.get(item.value);
      this.#grab = {
        value: item.value,
        from: at,
        at,
        section,
        sectionIndex: this.#siblings(section).indexOf(item.value),
      };
      item.grabbed = true;
      this.#say('grab', item, at + 1);
      return;
    }
    if (this.#grab.value !== item.value) return;
    const finish = (commit: boolean) => {
      const grab = this.#grab!;
      this.#grab = undefined;
      item.grabbed = false;
      if (commit) {
        const index = grab.at;
        if (index !== grab.from && !grab.crossed)
          this.emit('item-reorder', {
            itemId: item.value,
            fromIndex: grab.from,
            toIndex: index,
            order: this.order,
            source: 'keyboard',
          });
        this.#say('drop', item, index + 1);
      } else {
        if (grab.crossed && grab.section !== undefined)
          this.moveToSection(item.value, grab.section, grab.sectionIndex);
        else this.move(item.value, grab.from);
        grab.at = grab.from;
        this.#say('cancel', item, grab.from + 1);
        this.#refocus(item);
      }
    };
    if (key === ' ' || key === 'Enter') return finish(true);
    if (key === 'Escape') return finish(false);
    if (
      this.crossSectionReorder &&
      this.#grouped() &&
      (key === 'ArrowUp' || key === 'ArrowDown')
    ) {
      const current = this.#sectionOf.get(item.value)!;
      const siblings = this.#siblings(current);
      const edge = key === 'ArrowDown' ? siblings.length - 1 : 0;
      if (siblings.indexOf(item.value) === edge) {
        const next =
          this.#sectionIds[
            this.#sectionIds.indexOf(current) + (key === 'ArrowDown' ? 1 : -1)
          ];
        if (next !== undefined) {
          const index = key === 'ArrowDown' ? 0 : this.#siblings(next).length;
          if (this.moveToSection(item.value, next, index)) {
            this.#grab.crossed = true;
            this.#grab.at = at;
            this.#say('move', item, index + 1);
            this.stateAnnouncement = `${this.stateAnnouncement} (${next})`;
            this.#refocus(item);
          }
          return;
        }
      }
    }
    const target =
      key === 'ArrowUp'
        ? at - 1
        : key === 'ArrowDown'
          ? at + 1
          : key === 'Home'
            ? 0
            : items.length - 1;
    if (target < 0 || target >= items.length || target === at) return;
    this.move(item.value, target);
    this.#grab.at = target;
    this.#say('move', item, target + 1);
    this.#refocus(item);
  }
  #pointerDown(event: PointerEvent): void {
    if (!this.#canReorder() || event.button > 0) return;
    const path = event.composedPath();
    const item = path.find(
      (node): node is WarAccordionItem => node instanceof WarAccordionItem,
    );
    if (!item || item.disabled || !this.getItems().includes(item)) return;
    const handle = path.some(
      (node) =>
        node instanceof Element && node.classList.contains('drag-handle'),
    );
    const heading = path.some(
      (node) => node instanceof Element && node.classList.contains('heading'),
    );
    if (this.dragHandle === 'handle' ? !handle : !heading) return;
    const doc = this.ownerDocument;
    const state: DragState = {
      item,
      startX: event.clientX,
      startY: event.clientY,
      started: false,
      touchReady: event.pointerType !== 'touch',
    };
    this.#drag = state;
    if (!state.touchReady)
      state.timer = setTimeout(() => (state.touchReady = true), 300);
    const move = (e: PointerEvent) => {
      if (!state.started) {
        const distance = Math.hypot(
          e.clientX - state.startX,
          e.clientY - state.startY,
        );
        if (!state.touchReady) {
          if (distance > 8) end(false);
          return;
        }
        if (distance < 4) return;
        state.started = true;
        item.setAttribute('data-dragging', '');
      }
      const drop = this.#dropAt(e.clientY, item);
      this.#markDrop(
        drop,
        this.#crossAllowed(item, drop) ? undefined : 'invalid',
      );
      this.#hoverHeading(e.clientY);
    };
    const end = (commit: boolean, e?: PointerEvent) => {
      clearTimeout(state.timer);
      doc.removeEventListener('pointermove', move);
      doc.removeEventListener('pointerup', up);
      doc.removeEventListener('pointercancel', cancel);
      item.removeAttribute('data-dragging');
      const drop =
        state.started && e ? this.#dropAt(e.clientY, item) : undefined;
      this.#markDrop(undefined);
      clearTimeout(this.#hoverTimer);
      this.#drag = undefined;
      if (state.started) {
        const swallow = (c: Event) => c.stopPropagation();
        this.addEventListener('click', swallow, { capture: true });
        setTimeout(() => this.removeEventListener('click', swallow, true), 0);
      }
      if (commit && drop) {
        const target = this.#sectionOf.get(drop.over.value);
        if (this.#crossing(item, drop)) {
          if (this.#crossAllowed(item, drop))
            this.moveToSection(item.value, target!, this.#indexIn(drop));
        } else this.reorderItem(item.value, drop.index, 'pointer');
      }
    };
    const up = (e: PointerEvent) => end(true, e);
    const cancel = () => end(false);
    doc.addEventListener('pointermove', move);
    doc.addEventListener('pointerup', up);
    doc.addEventListener('pointercancel', cancel);
  }
  /** Target index and edge for a pointer position. */
  #dropAt(
    y: number,
    dragged: WarAccordionItem,
  ):
    | { index: number; over: WarAccordionItem; edge: 'before' | 'after' }
    | undefined {
    const items = this.getItems().filter((item) => !item.hidden);
    const from = items.indexOf(dragged);
    for (const [index, item] of items.entries()) {
      const rect = item.getBoundingClientRect();
      if (y < rect.top + rect.height / 2)
        return {
          index: index > from ? index - 1 : index,
          over: item,
          edge: 'before',
        };
    }
    const last = items[items.length - 1];
    return last
      ? { index: items.length - 1, over: last, edge: 'after' }
      : undefined;
  }
  #markDrop(
    drop: { over: WarAccordionItem; edge: 'before' | 'after' } | undefined,
    state?: 'invalid',
  ): void {
    for (const item of this.getItems()) item.removeAttribute('data-drop');
    drop?.over.setAttribute('data-drop', state ?? drop.edge);
  }
  #crossing(
    item: WarAccordionItem,
    drop: { over: WarAccordionItem; edge: 'before' | 'after' },
  ): boolean {
    return (
      this.crossSectionReorder &&
      this.#grouped() &&
      this.#sectionOf.get(drop.over.value) !== this.#sectionOf.get(item.value)
    );
  }
  #indexIn(drop: { over: WarAccordionItem; edge: 'before' | 'after' }): number {
    const section = this.#sectionOf.get(drop.over.value);
    const ids = this.getItems()
      .filter((candidate) => this.#sectionOf.get(candidate.value) === section)
      .map((candidate) => candidate.value);
    return ids.indexOf(drop.over.value) + (drop.edge === 'after' ? 1 : 0);
  }
  #entry(id: string): WarAccordionData | undefined {
    return (
      (this.items ?? []).find(
        (entry, index) =>
          entry && (text(entry.value) || `item-${index}`) === id,
      ) ?? undefined
    );
  }
  #crossAllowed(
    item: WarAccordionItem,
    drop: { over: WarAccordionItem; edge: 'before' | 'after' } | undefined,
  ): boolean {
    if (!drop || !this.#crossing(item, drop)) return true;
    const entry = this.#entry(item.value);
    if (!entry) return false;
    return this.#mayMove(
      entry,
      item.value,
      this.#sectionOf.get(drop.over.value)!,
      this.#indexIn(drop),
    );
  }
  #mayMove(
    entry: WarAccordionData,
    id: string,
    section: string,
    index: number,
  ): boolean {
    if (this.lockedItems.includes(id)) return false;
    return this.canDrop ? this.canDrop(entry, section, index) : true;
  }
  #hoverHeading(y: number): void {
    if (!this.crossSectionReorder || !this.expandOnDragHover) return;
    const heading = [
      ...(this.renderRoot?.querySelectorAll<HTMLElement>(
        '.section[data-section]',
      ) ?? []),
    ].find((node) => {
      const rect = node.getBoundingClientRect();
      return y >= rect.top && y <= rect.top + rect.height;
    });
    const id = heading?.dataset.section;
    if (this.#hoverTarget === id) return;
    this.#hoverTarget = id;
    clearTimeout(this.#hoverTimer);
    if (id && this.collapsedSections.includes(id))
      this.#hoverTimer = setTimeout(() => this.toggleSection(id, false), 600);
  }
  #hoverTarget?: string;
  #siblings(section: string | undefined): string[] {
    return this.getItems()
      .filter((candidate) => this.#sectionOf.get(candidate.value) === section)
      .map((candidate) => candidate.value);
  }
  /** Moves an entry to another section by rewriting its group field. */
  moveToSection(id: string, section: string, index?: number): boolean {
    if (!this.items || this.groupBy) {
      devWarn(
        'war-accordion-list',
        'moveToSection needs data items grouped through groupField.',
      );
      return false;
    }
    const list = [...this.items];
    const at = list.findIndex(
      (entry, i) => entry && (text(entry.value) || `item-${i}`) === id,
    );
    const entry = list[at];
    const fromSection = this.#sectionOf.get(id);
    if (!entry || fromSection === undefined || fromSection === section)
      return false;
    const siblings = (target: string) =>
      list.flatMap((candidate, i) =>
        candidate &&
        this.#sectionOf.get(text(candidate.value) || `item-${i}`) === target
          ? [text(candidate.value) || `item-${i}`]
          : [],
      );
    const toIndex = Math.max(
      0,
      Math.min(index ?? Infinity, siblings(section).length),
    );
    if (!this.#mayMove(entry, id, section, toIndex)) return false;
    const fromIndex = siblings(fromSection).indexOf(id);
    const anchors = siblings(section);
    const moved = {
      ...entry,
      [this.groupField]: section === OTHER_SECTION ? undefined : section,
    };
    list.splice(at, 1);
    const before = anchors[toIndex];
    const position = before
      ? list.findIndex(
          (candidate, i) =>
            candidate && (text(candidate.value) || `item-${i}`) === before,
        )
      : anchors.length > 0
        ? list.findIndex(
            (candidate, i) =>
              candidate &&
              (text(candidate.value) || `item-${i}`) ===
                anchors[anchors.length - 1],
          ) + 1
        : list.length;
    list.splice(position < 0 ? list.length : position, 0, moved);
    this.items = list;
    this.emit('item-move', {
      itemId: id,
      fromSection,
      toSection: section,
      fromIndex,
      toIndex,
    });
    return true;
  }
  #unitKey(unit: UnitOf): string {
    return unit.kind === 'section'
      ? `section:${unit.section.id}`
      : this.#key(unit.entry, unit.index);
  }
  #blocks(units: UnitOf[], all: ReadonlyArray<WarAccordionData | null>) {
    const blocks: Array<{
      section: WarAccordionSection;
      collapsed: boolean;
      items: UnitOf[];
    }> = [];
    for (const unit of units) {
      if (unit.kind === 'section')
        blocks.push({
          section: unit.section,
          collapsed: unit.collapsed,
          items: [],
        });
      else blocks[blocks.length - 1]?.items.push(unit);
    }
    return repeat(
      blocks,
      (block) => `section:${block.section.id}`,
      (block) =>
        html`<div
          class="section-block"
          part="section-block"
          data-section-block=${block.section.id}
        >
          ${this.#sectionHeading(block.section, block.collapsed)}
          ${repeat(
            block.items,
            (unit) => this.#unitKey(unit),
            (unit) => this.#renderUnit(unit, all),
          )}
        </div>`,
    );
  }
  #renderUnit(unit: UnitOf, all: ReadonlyArray<WarAccordionData | null>) {
    if (unit.kind === 'section')
      return this.#sectionHeading(unit.section, unit.collapsed);
    const { entry, index } = unit;
    return html`<war-accordion-item
      ?data-section-collapsed=${unit.collapsed}
      data-index=${index}
      lang=${text(entry.lang) || this.locale || 'en'}
      dir=${ifDefined(this.itemContentDirMode === 'whole-item' ? text(entry.dir) || undefined : undefined)}
      .contentDir=${text(entry.dir)}
      .headerTextOverflow=${this.headerTextOverflow}
      .headerMaxLines=${this.headerMaxLines}
      .countText=${this.showItemCount ? this.formatCount(typeof entry.count === 'number' ? entry.count : Array.isArray(entry[this.childrenField]) ? (entry[this.childrenField] as unknown[]).length : 0) : ''}
      data-orientation=${this.orientation}
      ?data-writing-mode-aware=${this.writingModeAware}
      .idPrefix=${`${this.idPrefix}-${encodeURIComponent(this.#key(entry, index))}`}
      .position=${index + 1}
      .setSize=${all.length}
      .disabled=${entry.disabled === true || this.disabledItems.includes(this.#key(entry, index))}
      .expanded=${(this.expandedIds ?? this.expanded ?? this.defaultExpanded).includes(this.#key(entry, index)) || this.#virtualOpen.has(this.#key(entry, index))}
      .mount=${this.ssrMountStrategy === 'eager-all' ? 'eager' : this.ssrMountStrategy === 'expanded-only' ? 'lazy' : (this.mountStrategy ?? 'eager')}
      value=${this.#key(entry, this.items?.indexOf(entry) ?? index)}
      .header=${text(entry[this.headerField])}
      .subtitle=${text(entry[this.subtitleField])}
      .content=${text(entry[this.contentField])}
      .footer=${text(entry[this.footerField])}
      .defaultOpen=${entry[this.expandedField] === true}
    >
      ${this.#metadata(entry, index)}
      ${
        Array.isArray(entry[this.childrenField])
          ? html`<war-accordion-list
              slot="panel"
              header-field=${this.headerField}
              content-field=${this.contentField}
              children-field=${this.childrenField}
              .items=${entry[this.childrenField]}
            ></war-accordion-list>`
          : nothing
      }
    </war-accordion-item>`;
  }
  #metadata(entry: WarAccordionData, index: number) {
    const meta = this.headerMeta[this.#key(entry, index)];
    if (!meta) return nothing;
    const date =
      meta.date === undefined
        ? undefined
        : accordionDate(
            this.locale || 'en',
            meta.date,
            this.metaFormat,
            this.numberingSystem,
            this.calendar,
          );
    return html`<span slot="metadata" lang=${this.locale || 'en'}
      >${meta.count === undefined ? nothing : accordionNumber(this.locale || 'en', meta.count, this.numberingSystem, this.metaFormat.number)}
      ${date ? html`<time datetime=${ifDefined(date.datetime)}>${date.text || this.resolveMessage('invalidDate').text}</time>` : nothing}</span
    >`;
  }
  declare virtualize: boolean;
  declare itemHeight: number;
  declare estimatedItemHeight: number;
  declare overscan: number;
  declare viewportHeight: number;
  declare focusedIndex: number;
  declare focusOnRemove: WarAccordionFocusOnRemove;
  declare orientation: WarAccordionOrientation;
  declare keyboardNavigation: boolean;
  declare headingLevel: number | 'auto';
  declare headerWrap: WarAccordionHeaderWrap;
  declare messages: Partial<WarAccordionMessages>;
  declare ariaMessages: WarAccordionAriaMessages;
  declare regionLabelTemplate?: string;
  declare toggleLabelTemplate?: string;
  declare toolbar: boolean;
  declare idPrefix: string;
  declare ssrMountStrategy: WarAccordionSSRMountStrategy;
  declare mountStrategy?: WarAccordionMountStrategy;
  declare expandedIds?: string[];
  declare regionRole: boolean;
  readonly measuredHeights = new Map<string, number>();
  static registerLocale = registerLocale;
  #unsubscribeLocale?: () => void;
  #virtualTop = 0;
  #virtualFrame = 0;
  #virtualObserver?: ResizeObserver;
  #virtualOpen = new Set<string>();
  #restoreFocus?: string;
  #focusOwner?: WarAccordionItem;
  #hydrated = false;
  get localizedMessages(): WarAccordionMessages {
    return accordionMessages(
      this.locale || 'en',
      this.fallbackLocales,
      this.messages,
      this.#reportMissing,
    );
  }
  #key(entry: WarAccordionData, index: number): string {
    return (
      text(entry.value) ||
      text(entry.id) ||
      `item-${this.items?.indexOf(entry) ?? index}`
    );
  }
  #offset(index: number): number {
    const base = Math.max(1, this.estimatedItemHeight || this.itemHeight);
    let offset = index * base;
    for (const [key, height] of this.measuredHeights) {
      const position = this.#indices.get(key);
      if (position !== undefined && position < index) offset += height - base;
    }
    return offset;
  }
  #indices = new Map<string, number>();
  #indexAt(offset: number): number {
    let low = 0,
      high = this.items?.length ?? 0;
    while (low < high) {
      const mid = Math.ceil((low + high) / 2);
      if (this.#offset(mid) <= offset) low = mid;
      else high = mid - 1;
    }
    return low;
  }
  /** Align a logical item, with two measurement correction frames. */
  scrollToItem(
    target: number | string,
    align: WarAccordionAlignment = 'start',
  ): void {
    if (typeof target === 'string') {
      const item = this.getItems().find(
        (candidate) => candidate.value === target,
      );
      if (item) void this.#scrollOpened(item, true);
      return;
    }
    const index = target;
    if (!this.items?.[index]) return;
    const place = () => {
      const viewport =
        this.renderRoot.querySelector<HTMLElement>('.virtual-viewport');
      const height = this.#offset(index + 1) - this.#offset(index);
      const shift =
        align === 'center'
          ? (this.viewportHeight - height) / 2
          : align === 'end'
            ? this.viewportHeight - height
            : 0;
      this.#virtualTop = Math.max(0, this.#offset(index) - shift);
      if (viewport) viewport.scrollTop = this.#virtualTop;
      this.requestUpdate();
    };
    place();
    requestAnimationFrame(() => {
      place();
      requestAnimationFrame(place);
    });
  }
  #virtualScroll = (event: Event): void => {
    this.#virtualTop = (event.currentTarget as HTMLElement).scrollTop;
    if (this.#virtualFrame) return;
    this.#virtualFrame = requestAnimationFrame(() => {
      this.#virtualFrame = 0;
      this.requestUpdate();
      this.emit('range-change', this.#range());
    });
  };
  #range(): { start: number; end: number } {
    const count = this.items?.length ?? 0;
    return {
      start: Math.max(0, this.#indexAt(this.#virtualTop) - this.overscan),
      end: Math.min(
        count,
        this.#indexAt(this.#virtualTop + this.viewportHeight) +
          this.overscan +
          1,
      ),
    };
  }
  #measureVirtual(): void {
    this.#virtualObserver?.disconnect();
    if (
      !this.virtualize ||
      !this.estimatedItemHeight ||
      typeof ResizeObserver === 'undefined'
    )
      return;
    this.#virtualObserver = new ResizeObserver((entries) => {
      const anchor = this.#indexAt(this.#virtualTop);
      const before = this.#offset(anchor);
      let changed = false;
      for (const entry of entries) {
        const item = entry.target as WarAccordionItem;
        const height =
          entry.borderBoxSize?.[0]?.blockSize ?? entry.contentRect.height;
        if (height > 0 && this.measuredHeights.get(item.value) !== height) {
          this.measuredHeights.set(item.value, height);
          changed = true;
        }
      }
      if (!changed) return;
      if (this.scrollAnchoring) {
        this.#virtualTop += this.#offset(anchor) - before;
        const viewport =
          this.renderRoot.querySelector<HTMLElement>('.virtual-viewport');
        if (viewport) viewport.scrollTop = this.#virtualTop;
      }
      this.requestUpdate();
    });
    this.getItems().forEach((item) => this.#virtualObserver!.observe(item));
  }

  static override styles = [WarElement.styles, accordionStyles];

  declare focusMode: 'all' | 'roving';
  declare activeItemId: string;
  declare arrowNavigation: boolean;
  declare announce: 'off' | 'programmatic' | 'all';
  declare announceMessages: {
    expanded?: string;
    collapsed?: string;
    expandedMany?: string;
    collapsedMany?: string;
  };
  declare announceDebounce: number;
  declare showBulkControls: boolean;
  declare bulkLabels: { expand?: string; collapse?: string };
  declare hiddenUntilFound: boolean;
  declare groups: readonly WarAccordionGroupConfig[];
  declare groupBy?: WarAccordionGroupBy;
  declare groupField: string;
  declare groupOrder: WarAccordionGroupOrder;
  declare sectionCollapsible: boolean;
  declare collapsedSections: string[];
  declare sectionHeadingLevel: number;
  declare otherSectionLabel: string;
  declare showSectionCounts: boolean;
  declare hideEmptySections: boolean;
  declare autoExpandSections: boolean;
  declare sectionMatchCount: boolean;
  declare restoreSectionsOnClear: boolean;
  declare protected sectionCounts?: Record<string, number>;
  #sectionOf = new Map<string, string>();
  readonly instanceId = `war-accordion-instance-${++instanceCounter}`;
  declare collapseDescendants: boolean;
  /** Nearest ancestor accordion, across shadow boundaries. */
  get parentInstance(): WarAccordion | undefined {
    let node: Node | null = this.parentNode;
    while (node) {
      if (node instanceof ShadowRoot) node = node.host;
      else if (node instanceof WarAccordion) return node;
      else node = node.parentNode;
    }
    return undefined;
  }
  get depth(): number {
    let depth = 0;
    for (let up = this.parentInstance; up; up = up.parentInstance) depth++;
    return depth;
  }
  protected override emit<T>(
    name: string,
    detail: T,
    options: { cancelable?: boolean } = {},
  ): boolean {
    const own =
      typeof detail === 'object' && detail !== null && !Array.isArray(detail)
        ? { ...detail, instanceId: this.instanceId, depth: this.depth }
        : detail;
    return super.emit(name, own, options);
  }
  #busy = 0;
  #flushing = false;
  readonly #queued: Array<() => void> = [];
  declare reentrancyLimit: number;
  declare stickyHeaders: boolean;
  declare scrollIntoViewOnOpen: 'never' | 'ifNeeded' | 'always';
  declare scrollBehavior: 'auto' | 'smooth';
  declare scrollBlock: 'start' | 'nearest' | 'panel';
  declare scrollOffset: number;
  declare stickySections: boolean;
  declare stickyStacking: 'stack' | 'replace';
  #sectionObserver?: ResizeObserver;
  declare stickyOffset: number;
  declare stickyContainer: string;
  #stickyTarget?: EventTarget;
  #stickyFrame = 0;
  readonly #stuck = new Set<string>();
  declare selectionMode: 'none' | 'single' | 'multiple';
  declare selectedIds: string[];
  declare printMode: 'expandAll' | 'asIs' | 'none';
  declare printScope: 'all' | 'selected' | 'matches' | 'expanded';
  declare printPageBreak: 'none' | 'item' | 'section';
  declare printToc: boolean;
  declare printNested: boolean;
  declare protected printTocEntries: Array<{ section?: string; title: string }>;
  declare printIncludeFiltered: boolean;
  #printOverride?: Partial<WarAccordionPrintOptions>;
  #sectionLabels = new Map<string, string>();
  #printState?: {
    expanded: string[];
    hidden: string[];
    scroll: [number, number];
    restore?: Partial<WarAccordionPrintOptions>;
    nested: Array<[WarAccordion, WarAccordion['printMode']]>;
  };
  declare selectAllScope: 'visible' | 'all';
  declare keepHiddenSelection: boolean;
  declare bulkActions: ReadonlyArray<{ id: string; label: string }>;
  declare bulkSummary?: string;
  declare sectionSelection: boolean;
  declare selectionPosition: 'start' | 'end';
  declare revealInvalid: 'off' | 'first' | 'all';
  declare focusFirstInvalid: boolean;
  #invalidQueue = new Set<WarAccordionItem>();
  declare historyMode: 'auto' | 'push' | 'replace';
  declare hashFormat: 'list' | 'first';
  declare scrollOnHashOpen: boolean;
  declare scrollMarginTop: number;
  declare renderMode: 'enhanced' | 'progressive';
  #upgraded = false;
  declare disableInitialAnimation: boolean;
  declare testIds: WarAccordionTestIds;
  declare testIdPrefix: string;
  declare testIdsEnvironment?: WarAccordionEnvironment;
  declare idSeed: string;
  /** Collapses every transition to 0ms; end events still fire. */
  declare testMode: boolean;
  /** Arrow keys wrap from the last trigger to the first; `false` stops at the ends. */
  declare loopFocus: boolean;
  declare reorderable: boolean;
  declare crossSectionReorder: boolean;
  declare canDrop?: (
    entry: WarAccordionData,
    targetSection: string,
    index: number,
  ) => boolean;
  declare lockedItems: string[];
  declare expandOnDragHover: boolean;
  #hoverTimer?: ReturnType<typeof setTimeout>;
  declare dragHandle: WarAccordionDragHandle;
  declare reorderDisabledWhileFiltering: boolean;
  declare keyboardReorder: boolean;
  declare reorderAnnouncements: Partial<WarAccordionReorderAnnouncements>;
  #drag?: DragState;
  #grab?: {
    value: string;
    from: number;
    at: number;
    section?: string;
    sectionIndex: number;
    crossed?: boolean;
  };
  #sectionIds: string[] = [];
  declare keepMounted: boolean;
  declare protected stateAnnouncement: string;
  #announceTimer?: ReturnType<typeof setTimeout>;
  #announcedChanges = new Map<string, { open: boolean; label: string }>();

  #tabStops(): void {
    const enabled = this.getItems().filter(
      (item) => !item.disabled && !item.hidden,
    );
    if (!enabled.some((item) => item.value === this.activeItemId))
      this.activeItemId = enabled[0]?.value ?? '';
    for (const item of this.getItems())
      item.headerTabIndex =
        this.focusMode === 'all' || item.value === this.activeItemId ? 0 : -1;
  }

  #announceChange(
    item: WarAccordionItem,
    open: boolean,
    source: WarAccordionSource,
  ): void {
    if (
      this.announce === 'off' ||
      (source === 'user' && this.announce !== 'all')
    )
      return;
    this.#announcedChanges.set(item.value, { open, label: item.header });
    clearTimeout(this.#announceTimer);
    this.#announceTimer = setTimeout(
      () => {
        const changes = [...this.#announcedChanges.values()];
        this.#announcedChanges.clear();
        this.stateAnnouncement = [true, false]
          .map((expanded) => {
            const group = changes.filter((change) => change.open === expanded);
            if (!group.length) return '';
            const key =
              group.length === 1
                ? expanded
                  ? 'expanded'
                  : 'collapsed'
                : expanded
                  ? 'expandedMany'
                  : 'collapsedMany';
            return this.formatCount(
              group.length,
              this.announceMessages[key] ?? this.localizedMessages[key],
            ).replaceAll('{label}', group[0]!.label);
          })
          .filter(Boolean)
          .join(' ');
      },
      Math.max(0, this.announceDebounce),
    );
  }

  #bulkControls() {
    if (!this.showBulkControls && !this.toolbar) return nothing;
    const enabled = this.getItems().filter((item) => !item.disabled);
    const label =
      this.getAttribute('aria-label') ?? this.localizedMessages.sections;
    return html`<div part="bulk-controls">
      ${
        this.expandMode === 'multiple'
          ? html`<button
              type="button"
              lang=${this.resolveMessage('expand').locale}
              aria-label=${`${this.bulkLabels.expand ?? this.localizedMessages.expand}: ${label}`}
              aria-disabled=${String(enabled.every((item) => item.expanded))}
              @click=${() => this.expandAll()}
            >
              ${this.bulkLabels.expand ?? this.localizedMessages.expand}
            </button>`
          : nothing
      }
      <button
        type="button"
        lang=${this.resolveMessage('collapse').locale}
        aria-label=${`${this.bulkLabels.collapse ?? this.localizedMessages.collapse}: ${label}`}
        aria-disabled=${String(enabled.every((item) => !item.expanded))}
        @click=${() => this.collapseAll()}
      >
        ${this.bulkLabels.collapse ?? this.localizedMessages.collapse}
      </button>
    </div>`;
  }

  /** `single` closes the open item when another one opens. */
  declare expandMode: WarAccordionExpandMode;
  /** `collapsible="false"` keeps at least one item open. */
  declare collapsible: boolean;
  /** Controlled state: when set, only this array changes what is open. */
  declare expanded?: string[];
  /** Open values; a string in single mode, an array in multiple mode. Setting it makes the accordion controlled. */
  declare value?: string | string[] | null;
  declare defaultValue?: string | string[];
  /** Values of items that cannot be toggled; mirrors a v-model:disabledItems style named model. */
  declare disabledItems: string[];
  declare renderHeader?: WarAccordionSlotRenderer;
  declare renderIndicator?: WarAccordionSlotRenderer;
  /** Values opened on first render. */
  declare defaultExpanded: string[];
  /** Maximum open items in multiple mode; 0 means no limit. */
  declare maxExpanded: number;
  declare overflowPolicy: WarAccordionOverflowPolicy;
  declare modeChangeStrategy: WarAccordionModeChangeStrategy;
  /** Data-driven items, rendered after the markup items. */
  declare items?: ReadonlyArray<WarAccordionData | null>;
  declare headerField: string;
  declare subtitleField: string;
  declare contentField: string;
  declare footerField: string;
  declare expandedField: string;
  /** Message shown while there are no items. */
  declare emptyText: string;
  /** `bordered`, `separated`, `flush` or `ghost`; unset keeps the default rules. */
  declare variant: string;
  declare density: 'compact' | 'comfortable' | 'spacious' | '';
  /** Shadow level `1` to `3`. */
  declare elevation: string;
  /** Removes borders and padding so you can style the parts yourself. */
  declare unstyled: boolean;
  /** Open transition in ms; 0 turns animation off. */
  declare duration: number;
  /** Close transition in ms when it differs from `duration`. */
  declare collapseDuration?: number;
  declare easing: string;
  /** Fades the panel in and out while it changes height. */
  declare fade: boolean;
  /** Data field holding nested items. */
  declare childrenField: string;
  declare contentRendering?: 'eager' | 'lazy' | 'lazy-unmount';
  declare keepAlive: boolean;
  declare keepAliveInclude: string[];
  declare keepAliveExclude: string[];
  declare deferMount: 'none' | 'idle' | 'visible' | 'delay';
  declare deferMountTimeout: number;
  declare prefetchOn: ('hover' | 'focus' | 'touchstart')[];
  declare prefetchDelay: number;
  #evicted = new Set<string>();
  #intentTimers = new Map<WarAccordionItem, ReturnType<typeof setTimeout>>();
  #deferCancel?: () => void;
  #intersection?: IntersectionObserver;

  getCachedIds(): string[] {
    return this.getItems()
      .filter(
        (item) =>
          item.isMounted &&
          !this.#evicted.has(item.value) &&
          this.#cacheable(item),
      )
      .map((item) => item.value);
  }
  #cacheable(item: WarAccordionItem): boolean {
    return (
      this.keepAlive &&
      !this.keepAliveExclude.includes(item.value) &&
      (!this.keepAliveInclude.length ||
        this.keepAliveInclude.includes(item.value))
    );
  }
  evict(value: string): void {
    const item = this.#find(value);
    if (!item) return;
    this.#evicted.add(value);
    if (!item.expanded) {
      item.mount = 'lazy';
      item.purge();
    }
    this.emit('cache-change', { reason: 'manual', ids: this.getCachedIds() });
  }
  clearCache(): void {
    for (const item of this.getItems()) {
      this.#evicted.add(item.value);
      if (!item.expanded) {
        item.mount = 'lazy';
        item.purge();
      }
    }
    this.emit('cache-change', { reason: 'manual', ids: [] });
  }
  prefetch(value: string): Promise<void> {
    return this.#find(value)?.prefetch() ?? Promise.resolve();
  }
  #intent = (event: Event): void => {
    const path = event.composedPath();
    const item = this.getItems().find((entry) => path.includes(entry));
    if (
      !item ||
      !path.some(
        (node) =>
          node instanceof Element &&
          (node.getAttribute('part') === 'trigger' ||
            node.getAttribute('slot') === 'header'),
      )
    )
      return;
    if (event instanceof FocusEvent || event instanceof MouseEvent) {
      if (
        event.relatedTarget instanceof Node &&
        (item.contains(event.relatedTarget) ||
          item.shadowRoot?.contains(event.relatedTarget))
      )
        return;
    }
    clearTimeout(this.#intentTimers.get(item));
    this.#intentTimers.delete(item);
    if (event.type === 'pointerout' || event.type === 'focusout') return;
    const kind =
      event.type === 'pointerover'
        ? 'hover'
        : event.type === 'focusin'
          ? 'focus'
          : 'touchstart';
    if (!this.prefetchOn.includes(kind)) return;
    this.#intentTimers.set(
      item,
      setTimeout(
        () => {
          this.#intentTimers.delete(item);
          void item.prefetch();
        },
        Math.max(0, this.prefetchDelay),
      ),
    );
  };
  #scheduleMounts(): void {
    this.#deferCancel?.();
    this.#intersection?.disconnect();
    if (this.deferMount === 'none') return;
    const queue = this.getItems().filter((item) => !item.isMounted);
    const step = (): void => {
      if (!this.isConnected || !queue.length) return;
      const mount = (): void => {
        const item = queue.shift();
        if (item?.isConnected) void item.prefetch();
        step();
      };
      if (typeof window.requestIdleCallback === 'function') {
        const id = window.requestIdleCallback(mount, {
          timeout: this.deferMountTimeout,
        });
        this.#deferCancel = () => window.cancelIdleCallback(id);
      } else {
        const id = setTimeout(mount, this.deferMountTimeout);
        this.#deferCancel = () => clearTimeout(id);
      }
    };
    if (
      this.deferMount === 'visible' &&
      typeof IntersectionObserver !== 'undefined'
    ) {
      this.#intersection = new IntersectionObserver((entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          this.#intersection?.disconnect();
          step();
        }
      });
      this.#intersection.observe(this);
    } else if (this.deferMount === 'delay') {
      const id = setTimeout(step, this.deferMountTimeout);
      this.#deferCancel = () => clearTimeout(id);
    } else step();
  }
  /** Keeps the open values in `location.hash` and follows hash changes. */
  declare hashSync: boolean;
  declare animationStrategy: 'height' | 'compositor';
  declare scrollAnchoring: boolean;
  declare scrollIntoViewOnExpand: boolean;
  declare measureStrategy: 'resize-observer' | 'once';
  declare heightTransition: 'auto-animate' | 'instant';
  #resizeObserver?: ResizeObserver;
  #observed = new Map<Element, WarAccordionItem>();
  #heights = new Map<WarAccordionItem, number | undefined>();
  #measureFrame = 0;

  /** Queue fresh measurements, at most one read and write per frame. */
  remeasure(value?: string): void {
    for (const item of this.getItems())
      if (item.expanded && (!value || item.value === value))
        this.#heights.set(item, undefined);
    this.#flushMeasurements();
  }
  #flushMeasurements(): void {
    if (this.#measureFrame || !this.#heights.size) return;
    this.#measureFrame = requestAnimationFrame(() => {
      this.#measureFrame = 0;
      const entry = this.#heights.entries().next().value;
      if (!entry) return;
      const [item, measured] = entry;
      this.#heights.delete(item);
      if (item.expanded && item.isConnected) {
        const body = item.shadowRoot?.querySelector('.panel-content');
        const height = measured ?? body?.getBoundingClientRect().height;
        if (height !== undefined) {
          item.style.setProperty(
            '--war-accordion-content-height',
            `${height}px`,
          );
          this.emit('content-resize', { value: item.value, height });
        }
      }
      this.#flushMeasurements();
    });
  }
  #observePanels(): void {
    if (!this.#resizeObserver && typeof ResizeObserver !== 'undefined')
      this.#resizeObserver = new ResizeObserver((entries) => {
        for (const entry of entries) {
          const item = this.#observed.get(entry.target);
          if (item?.expanded)
            this.#heights.set(
              item,
              entry.borderBoxSize?.[0]?.blockSize ?? entry.contentRect.height,
            );
        }
        this.#flushMeasurements();
      });
    for (const [target, item] of this.#observed) {
      if (
        !item.expanded ||
        !item.isConnected ||
        this.measureStrategy !== 'resize-observer'
      ) {
        this.#resizeObserver?.unobserve(target);
        this.#observed.delete(target);
      }
    }
    if (this.measureStrategy !== 'resize-observer') return;
    for (const item of this.getItems()) {
      const body = item.shadowRoot?.querySelector('.panel-content');
      if (item.expanded && body && !this.#observed.has(body)) {
        this.#observed.set(body, item);
        this.#resizeObserver?.observe(body);
      }
    }
  }
  declare hashLinking: boolean;
  declare closeChildrenOnCollapse: boolean;
  declare staggerDelay: number;
  declare maxStaggerTotal: number;
  #bulkGeneration = 0;
  #cancelStagger?: () => void;
  #pendingGuards = new Map<WarAccordionItem, Promise<void>>();
  #guardVersions = new Map<WarAccordionItem, number>();
  #path(): string[] {
    const parent =
      this.parentElement?.closest<WarAccordionItem>('war-accordion-item');
    const owner =
      parent?.parentElement?.closest<WarAccordion>('war-accordion-list');
    return parent
      ? [...((owner ? owner.#path() : []) ?? []), parent.value]
      : [];
  }
  #storageKey(): string {
    const path = this.#path();
    return path.length
      ? `${this.persistKey}/${path.map(encodeURIComponent).join('/')}`
      : this.persistKey;
  }
  /** Storage key; open values are saved there and restored on load. */
  declare persistKey: string;
  declare persistStorage: 'local' | 'session';
  /** Replaces web storage with your own store. */
  persistence?: WarAccordionPersistence;
  /** Decides each user or API toggle; may answer later. */
  guard?: WarAccordionGuard;
  /** Shows placeholder rows while data is on its way. */
  declare loading: boolean;
  declare skeletonCount: number;
  declare protected count: number;
  /** Shows a search field above the items. */
  declare searchable: boolean;
  declare searchQuery: string;
  declare searchPlaceholder: string;
  declare searchScope: WarAccordionSearchScope;
  /** Limits the content search to descendants matching this selector. */
  declare searchContentSelector: string;
  /** Returns the text searched for an item and a scope, instead of the DOM text. */
  declare searchTextExtractor?: (
    item: WarAccordionItem,
    scope: 'header' | 'content',
  ) => string;
  declare highlightMatches: boolean;
  declare highlightClass: string;
  declare highlightTag: string;
  declare activeHighlightClass: string;
  declare autoExpandMatches: WarAccordionAutoExpand;
  declare restoreExpandedOnClear: boolean;
  /** Maximum number of items opened by a search; 0 means no limit. */
  declare maxAutoExpanded: number;
  declare caseSensitive: boolean;
  declare ignoreDiacritics: boolean;
  declare wholeWord: boolean;
  declare matchMode: WarAccordionMatchMode;
  /** Milliseconds between the last keystroke and the filter pass. */
  declare searchDebounce: number;
  declare minSearchLength: number;
  declare locale: string;
  declare announceResults: boolean;
  declare noResultsText: string;
  /** Builds the result summary from the counts. */
  declare resultSummaryTemplate?: (counts: {
    visible: number;
    total: number;
    matches: number;
  }) => string;
  declare matchNavigation: boolean;
  /** Wraps next and previous around the ends of the match list. */
  declare wrapMatches: boolean;
  declare activeMatchIndex: number;
  declare filterPredicate?: WarAccordionFilterPredicate;
  declare filterCombine: WarAccordionFilterCombine;
  /** Highlighted occurrences, read only. */
  declare matchCount: number;
  /** Items shown after filtering, read only. */
  declare visibleCount: number;
  declare protected announcement: string;

  /** Opened values, oldest first. */
  #order: string[] = [];
  readonly #seen = new WeakSet<WarAccordionItem>();

  constructor() {
    super();
    this.virtualize = false;
    this.groups = [];
    this.reorderable = false;
    this.testMode = false;
    this.loopFocus = true;
    this.testIds = 'auto';
    this.testIdPrefix = 'war-accordion';
    this.idSeed = '';
    this.disableInitialAnimation = true;
    this.disabledItems = [];
    this.renderMode = 'enhanced';
    this.historyMode = 'auto';
    this.hashFormat = 'list';
    this.scrollOnHashOpen = true;
    this.scrollMarginTop = 0;
    this.revealInvalid = 'first';
    this.focusFirstInvalid = true;
    this.addEventListener('invalid', (event) => this.#onInvalid(event), true);
    const recount = (event: Event) => {
      const item = (event.target as Element | null)?.closest?.(
        'war-accordion-item',
      ) as WarAccordionItem | null;
      if (item && item.errorCount > 0 && this.getItems().includes(item))
        item.errorCount = this.#invalidFields(item).length;
    };
    this.addEventListener('input', recount);
    this.addEventListener('change', recount);
    this.reentrancyLimit = 100;
    this.selectionMode = 'none';
    this.selectedIds = [];
    this.printMode = 'expandAll';
    this.printScope = 'all';
    this.printPageBreak = 'none';
    this.printToc = false;
    this.printNested = true;
    this.printTocEntries = [];
    this.printIncludeFiltered = false;
    this.selectAllScope = 'visible';
    this.keepHiddenSelection = true;
    this.bulkActions = [];
    this.sectionSelection = false;
    this.selectionPosition = 'start';
    this.addEventListener('war-accordion-select', (event) => {
      const item = event.composedPath()[0] as WarAccordionItem;
      if (!this.getItems().includes(item)) return;
      event.stopPropagation();
      const selected = (event as CustomEvent<{ selected: boolean }>).detail
        .selected;
      if (selected) this.selectItem(item.value);
      else this.deselectItem(item.value);
      item.selected = this.selectedIds.includes(item.value);
    });
    this.stickyHeaders = false;
    this.scrollIntoViewOnOpen = 'never';
    this.scrollBehavior = 'smooth';
    this.scrollBlock = 'nearest';
    this.scrollOffset = 0;
    this.stickySections = false;
    this.stickyStacking = 'stack';
    this.stickyOffset = 0;
    this.stickyContainer = 'window';
    this.crossSectionReorder = false;
    this.lockedItems = [];
    this.expandOnDragHover = true;
    this.dragHandle = 'header';
    this.reorderDisabledWhileFiltering = true;
    this.keyboardReorder = false;
    this.reorderAnnouncements = {};
    this.addEventListener('pointerdown', (event) => this.#pointerDown(event));
    this.addEventListener('war-accordion-handle-key', (event) =>
      this.#handleKey(event as CustomEvent<{ key: string }>),
    );
    this.groupField = 'group';
    this.groupOrder = 'config';
    this.sectionCollapsible = false;
    this.collapsedSections = [];
    this.sectionHeadingLevel = 3;
    this.otherSectionLabel = 'Other';
    this.showSectionCounts = false;
    this.hideEmptySections = true;
    this.autoExpandSections = true;
    this.sectionMatchCount = false;
    this.restoreSectionsOnClear = true;
    this.itemHeight = 40;
    this.estimatedItemHeight = 0;
    this.overscan = 5;
    this.viewportHeight = 500;
    this.focusedIndex = -1;
    this.focusOnRemove = 'next';
    this.showItemCount = false;
    this.sortBy = '';
    this.sortDirection = 'none';
    this.sortLocale = '';
    this.sortCollatorOptions = {};
    this.itemContentDirMode = 'content-only';
    this.headerMeta = {};
    this.metaFormat = {};
    this.numberingSystem = '';
    this.calendar = '';
    this.writingModeAware = false;
    this.fallbackLocales = [];
    this.headerTextOverflow = 'wrap';
    this.headerMaxLines = 2;
    this.theme = '';
    this.resolvedTheme = '';
    this.contrastMapping = true;
    this.orientation = 'vertical';
    this.keyboardNavigation = true;
    this.headingLevel = 'auto';
    this.headerWrap = 'wrap';
    this.messages = {};
    this.ariaMessages = {};
    this.toolbar = false;
    this.idPrefix = 'war-accordion';
    this.ssrMountStrategy = 'same';
    this.regionRole = true;
    this.expandMode = 'single';
    this.collapsible = true;
    this.defaultExpanded = [];
    this.maxExpanded = 0;
    this.overflowPolicy = 'close-oldest';
    this.modeChangeStrategy = 'keep-first';
    this.headerField = 'header';
    this.subtitleField = 'subtitle';
    this.contentField = 'content';
    this.footerField = 'footer';
    this.expandedField = 'expanded';
    this.focusMode = 'all';
    this.activeItemId = '';
    this.arrowNavigation = true;
    this.announce = 'off';
    this.announceMessages = {};
    this.announceDebounce = 100;
    this.showBulkControls = false;
    this.bulkLabels = {};
    this.hiddenUntilFound = false;
    this.keepMounted = true;
    this.stateAnnouncement = '';
    this.addEventListener('war-accordion-item-find', (event) => {
      const item = event.composedPath()[0] as WarAccordionItem;
      if (!this.getItems().includes(item)) return;
      event.stopPropagation();
      if (!item.disabled) this.#request(item, true, 'find');
    });
    this.emptyText = 'No items';
    this.variant = '';
    this.density = '';
    this.elevation = '';
    this.unstyled = false;
    this.duration = 200;
    this.easing = 'ease';
    this.fade = false;
    this.childrenField = 'children';
    this.contentRendering = undefined;
    this.keepAlive = false;
    this.keepAliveInclude = [];
    this.keepAliveExclude = [];
    this.deferMount = 'none';
    this.deferMountTimeout = 100;
    this.prefetchOn = [];
    this.prefetchDelay = 100;
    for (const name of [
      'pointerover',
      'pointerout',
      'focusin',
      'focusout',
      'touchstart',
    ])
      this.addEventListener(name, this.#intent);
    this.addEventListener('war-collapse-end', (event) => {
      const item = event.composedPath()[0];
      if (
        !(item instanceof WarAccordionItem) ||
        !this.getItems().includes(item)
      )
        return;
      if (
        this.#evicted.has(item.value) ||
        (this.keepAlive && !this.#cacheable(item))
      ) {
        item.purge();
        this.#evicted.delete(item.value);
      }
    });
    this.animationStrategy = 'height';
    this.scrollAnchoring = true;
    this.scrollIntoViewOnExpand = false;
    this.measureStrategy = 'resize-observer';
    this.heightTransition = 'auto-animate';
    this.addEventListener('war-expand-start', (event) => {
      if (
        !this.getItems().includes(event.composedPath()[0] as WarAccordionItem)
      )
        return;
      this.#observePanels();
      if (
        this.animationStrategy !== 'compositor' &&
        (this.measureStrategy === 'once' ||
          typeof ResizeObserver === 'undefined')
      )
        this.remeasure();
    });
    this.addEventListener('war-collapse-end', () => this.#observePanels());
    this.hashLinking = false;
    this.closeChildrenOnCollapse = false;
    this.collapseDescendants = false;
    this.staggerDelay = 0;
    this.maxStaggerTotal = 1000;
    this.hashSync = false;
    this.persistKey = '';
    this.persistStorage = 'local';
    this.loading = false;
    this.skeletonCount = 3;
    this.count = 0;
    this.searchable = false;
    this.searchQuery = '';
    this.searchPlaceholder = 'Search';
    this.searchScope = 'header';
    this.searchContentSelector = '';
    this.highlightMatches = false;
    this.highlightClass = 'war-accordion-match';
    this.highlightTag = 'mark';
    this.activeHighlightClass = 'war-accordion-match-active';
    this.autoExpandMatches = 'none';
    this.restoreExpandedOnClear = false;
    this.maxAutoExpanded = 0;
    this.caseSensitive = false;
    this.ignoreDiacritics = false;
    this.wholeWord = false;
    this.matchMode = 'contains';
    this.searchDebounce = 0;
    this.minSearchLength = 1;
    this.locale = '';
    this.announceResults = false;
    this.noResultsText = 'No results';
    this.matchNavigation = false;
    this.wrapMatches = true;
    this.activeMatchIndex = 0;
    this.filterCombine = 'and';
    this.matchCount = 0;
    this.visibleCount = 0;
    this.announcement = '';
    this.addEventListener('keydown', this.#navigate);
    this.addEventListener('focusin', (event) => {
      this.#focusOwner = this.getItems().find((item) =>
        event.composedPath().includes(item),
      );
      const from = event.composedPath()[0];
      if (!(from instanceof HTMLButtonElement)) return;
      const item = this.getItems().find((entry) =>
        event.composedPath().includes(entry),
      );
      if (item) {
        if (
          event.composedPath().find((node) => node instanceof WarAccordion) !==
          this
        )
          return;
        this.activeItemId = item.value;
        this.focusedIndex =
          this.#indices.get(item.value) ?? this.getItems().indexOf(item);
        this.emit('focusheader', {
          index: this.focusedIndex,
          value: item.value,
        });
        this.#tabStops();
        this.emit('focus-change', {
          value: item.value,
          index: this.getItems().indexOf(item),
        });
        this.emit('item-focus', {
          value: item.value,
          index: this.getItems().indexOf(item),
        });
      }
    });
    this.addEventListener('war-accordion-item-toggle', (event) => {
      const item = event.composedPath()[0] as WarAccordionItem;
      if (!this.getItems().includes(item)) return;
      event.preventDefault();
      event.stopPropagation();
      const wasStuck = this.#stuck.has(item.value) && item.expanded;
      this.#request(item, !item.expanded, 'user');
      if (wasStuck)
        void item.updateComplete.then(() =>
          item.scrollIntoView?.({ block: 'start' }),
        );
    });
    Object.assign(this, accordionDefaults);
  }

  /** Arrow keys, Home and End move between the headers of this accordion. */
  #navigate = (event: KeyboardEvent): void => {
    if (event.isComposing || !this.arrowNavigation || !this.keyboardNavigation)
      return;
    const path = event.composedPath();
    const from = path[0];
    if (!(from instanceof HTMLElement)) return;
    if (
      from.getAttribute('part') !== 'trigger' &&
      !from.matches(
        '[warAccordionTrigger], [war-accordion-trigger], [data-war-accordion-trigger]',
      )
    )
      return;
    if (path.find((node) => node instanceof WarAccordion) !== this) return;
    const owner = path.find((node) => node instanceof WarAccordionItem);
    const values =
      this.virtualize && this.items
        ? this.items.flatMap((entry, index) =>
            entry && !entry.disabled ? [this.#key(entry, index)] : [],
          )
        : this.getItems()
            .filter((item) => !item.disabled && !item.hidden)
            .map((item) => item.value);
    const index = values.indexOf(owner?.value ?? '');
    if (index < 0 || event.defaultPrevented) return;
    const rtl =
      getComputedStyle(this).direction === 'rtl' || this.dir === 'rtl';
    const forward =
      this.orientation === 'horizontal'
        ? rtl
          ? 'ArrowLeft'
          : 'ArrowRight'
        : this.writingModeAware && this.getWritingMode() !== 'horizontal-tb'
          ? this.getWritingMode() === 'vertical-rl'
            ? 'ArrowLeft'
            : 'ArrowRight'
          : 'ArrowDown';
    const backward =
      this.orientation === 'horizontal'
        ? rtl
          ? 'ArrowRight'
          : 'ArrowLeft'
        : this.writingModeAware && this.getWritingMode() !== 'horizontal-tb'
          ? this.getWritingMode() === 'vertical-rl'
            ? 'ArrowRight'
            : 'ArrowLeft'
          : 'ArrowUp';
    const next =
      event.key === forward
        ? this.loopFocus
          ? (index + 1) % values.length
          : Math.min(index + 1, values.length - 1)
        : event.key === backward
          ? this.loopFocus
            ? (index - 1 + values.length) % values.length
            : Math.max(index - 1, 0)
          : event.key === 'Home'
            ? 0
            : event.key === 'End'
              ? values.length - 1
              : undefined;
    if (next === undefined) return;
    event.preventDefault();
    event.stopPropagation();
    this.focusItem(values[next]!);
  };

  /** Items of this accordion, markup items first. */
  getItems(): WarAccordionItem[] {
    return [
      ...[
        ...this.querySelectorAll<WarAccordionItem>('war-accordion-item'),
      ].filter(
        (item) => item.parentElement?.closest('war-accordion-list') === this,
      ),
      ...(this.renderRoot?.querySelectorAll<WarAccordionItem>(
        'war-accordion-item',
      ) ?? []),
    ];
  }

  isEmpty(): boolean {
    return this.getItems().length === 0;
  }

  isExpanded(value: string): boolean {
    return this.#find(value)?.expanded ?? false;
  }

  /** Expanded values in document order. */
  getExpanded(): string[] {
    return this.getItems()
      .filter((item) => item.expanded)
      .map((item) => item.value);
  }

  open(
    value: string,
    options: WarAccordionMethodOptions = {},
  ): WarAccordionResult {
    return this.#method(value, true, options);
  }

  close(
    value: string,
    options: WarAccordionMethodOptions = {},
  ): WarAccordionResult {
    return this.#method(value, false, options);
  }

  /** Opens an item by value. */
  expand(
    value: string,
    options: WarAccordionMethodOptions = {},
  ): WarAccordionResult {
    return this.open(value, options);
  }

  /** Closes an item by value. */
  collapse(
    value: string,
    options: WarAccordionMethodOptions = {},
  ): WarAccordionResult {
    return this.close(value, options);
  }

  toggle(
    value: string,
    options: WarAccordionMethodOptions = {},
  ): WarAccordionResult {
    return this.#method(value, !this.isExpanded(value), options);
  }

  /** Opens enabled items; single mode is a no-op. Await for transitions/guards. */
  expandAll(
    options: { includeDisabled?: boolean; deep?: boolean } = {},
  ): WarAccordionBulkResult & PromiseLike<WarAccordionBulkResult> {
    return this.#bulk(true, options);
  }
  /** Closes enabled items. Deep operations visit each nested owner separately. */
  collapseAll(
    options: {
      includeDisabled?: boolean;
      deep?: boolean;
      source?: WarAccordionSource;
    } = {},
  ): WarAccordionBulkResult & PromiseLike<WarAccordionBulkResult> {
    return this.#bulk(false, options);
  }
  #bulk(
    open: boolean,
    options: {
      includeDisabled?: boolean;
      deep?: boolean;
      source?: WarAccordionSource;
    },
  ): WarAccordionBulkResult & PromiseLike<WarAccordionBulkResult> {
    const result: WarAccordionBulkResult = { changed: [], blocked: [] };
    const generation = ++this.#bulkGeneration;
    this.#cancelStagger?.();
    for (const item of this.getItems()) {
      this.#guardVersions.set(item, (this.#guardVersions.get(item) ?? 0) + 1);
      item.pending = false;
    }
    const items =
      open && this.expandMode !== 'multiple'
        ? []
        : this.getItems().filter(
            (item) =>
              (!item.disabled || options.includeDisabled) &&
              item.expanded !== open,
          );
    const reduced = window.matchMedia?.(
      '(prefers-reduced-motion: reduce)',
    ).matches;
    const delay = reduced
      ? 0
      : Math.max(
          0,
          Math.min(
            this.staggerDelay,
            this.maxStaggerTotal / Math.max(1, items.length - 1),
          ),
        );
    const transitions: Promise<void>[] = [];
    const run = async (): Promise<WarAccordionBulkResult> => {
      for (const [index, item] of items.entries()) {
        if (index && delay)
          await new Promise<void>((resolve) => {
            const timer = setTimeout(resolve, delay);
            this.#cancelStagger = () => {
              clearTimeout(timer);
              resolve();
            };
          });
        if (generation !== this.#bulkGeneration || !this.isConnected) break;
        const response = this.#request(item, open, options.source ?? 'api');
        if (response.status === 'pending')
          await new Promise<void>((resolve) => {
            this.#cancelStagger = resolve;
            void this.#pendingGuards.get(item)?.then(resolve);
          });
        if (generation !== this.#bulkGeneration) break;
        if (item.expanded === open) result.changed.push(item.value);
        else result.blocked.push(item.value);
        transitions.push(item.updateComplete.then(() => item.transitionEnd()));
      }
      if (options.deep && generation === this.#bulkGeneration) {
        for (const item of this.getItems()) {
          const nested = [
            ...item.querySelectorAll<WarAccordion>('war-accordion-list'),
          ].filter(
            (list) =>
              list.parentElement?.closest('war-accordion-item') === item,
          );
          await Promise.all(
            nested.map((list) =>
              open ? list.expandAll(options) : list.collapseAll(options),
            ),
          );
        }
      }
      await Promise.all(transitions);
      return { changed: result.changed, blocked: result.blocked };
    };
    const completion = run();
    return Object.defineProperty(result, 'then', {
      value: completion.then.bind(completion),
    }) as WarAccordionBulkResult & PromiseLike<WarAccordionBulkResult>;
  }

  /** Snapshot of the open values and the item values. */
  getState(): { expanded: string[]; items: string[] } {
    return {
      expanded: this.getExpanded(),
      items: this.getItems().map((item) => item.value),
    };
  }

  /**
   * Sets the open values at once. `silent` skips the events. In `diff` mode
   * only the changed items report; otherwise every item does.
   */
  setState(
    values: readonly string[],
    options: { silent?: boolean } = {},
  ): void {
    const known = this.getItems().map((item) => item.value);
    const next = values.filter((value) => known.includes(value));
    const kept = this.expandMode === 'multiple' ? next : next.slice(0, 1);
    if (options.silent) {
      for (const item of this.getItems())
        item.expanded = kept.includes(item.value);
      this.#remember();
      this.#lock();
      return;
    }
    this.#apply(kept, 'api');
    this.emit('expanded-change', {
      value: '',
      index: -1,
      expanded: kept.length > 0,
      source: 'api',
      values: this.getExpanded(),
    });
  }

  /** Reads the DOM again after content changed outside Lit. */
  refresh(): void {
    this.#sync();
    this.emit('refresh', { items: this.getItems().length });
  }

  /** Subscribes to a `war-` event by its short name; returns the unsubscribe. */
  on<K extends WarAccordionEventName>(
    name: K,
    handler: (event: WarAccordionEvent<WarAccordionEventDetail<K>>) => void,
    options: { once?: boolean } = {},
  ): () => void {
    const listener = ((event: CustomEvent<{ instanceId?: string }>) => {
      if (
        event.detail?.instanceId !== undefined &&
        event.detail.instanceId !== this.instanceId
      )
        return;
      (handler as (event: CustomEvent) => void)(event);
    }) as EventListener;
    this.#listeners.set(handler, listener);
    this.addEventListener(`war-${name}`, listener, options);
    return () => this.removeEventListener(`war-${name}`, listener);
  }
  readonly #listeners = new WeakMap<object, EventListener>();

  off<K extends WarAccordionEventName>(
    name: K,
    handler: (event: WarAccordionEvent<WarAccordionEventDetail<K>>) => void,
  ): void {
    this.removeEventListener(
      `war-${name}`,
      this.#listeners.get(handler) ?? (handler as EventListener),
    );
  }

  once<K extends WarAccordionEventName>(
    name: K,
    handler: (event: WarAccordionEvent<WarAccordionEventDetail<K>>) => void,
  ): () => void {
    return this.on(name, handler, { once: true });
  }

  /** Moves focus to the header of an item. */
  focusItem(value: string | number): WarAccordionResult {
    if (typeof value === 'number') {
      const entry = this.items?.[value];
      if (!entry) return this.#missing(String(value));
      value = this.#key(entry, value);
    }
    const index = this.#indices.get(value);
    if (this.virtualize && index !== undefined) {
      if (this.items?.[index]?.disabled) return { status: 'blocked' };
      this.focusedIndex = index;
      this.activeItemId = value;
      this.scrollToItem(index);
      const key = value;
      void this.updateComplete.then(async () => {
        const target = this.#find(key);
        await target?.updateComplete;
        target?.focus();
      });
      return { status: 'unchanged' };
    }
    const item = this.#find(value);
    if (!item) return this.#missing(value);
    if (item.disabled) return { status: 'blocked' };
    this.activeItemId = item.value;
    this.#tabStops();
    item.focus();
    return { status: 'unchanged' };
  }

  /**
   * Moves an item within its group (markup items or data items) to a new index.
   * The cancelable `war-reorder` event runs first.
   */
  move(value: string, to: number): WarAccordionResult {
    const item = this.#find(value);
    if (!item) return this.#missing(value);
    const markup = this.getItems().filter((entry) => entry.parentNode === this);
    const isMarkup = markup.includes(item);
    const group = isMarkup
      ? markup
      : this.getItems().filter((entry) => !markup.includes(entry));
    const from = group.indexOf(item);
    const target = Math.max(0, Math.min(group.length - 1, to));
    if (from === target) return { status: 'unchanged' };
    if (
      !this.emit('reorder', { value, from, to: target }, { cancelable: true })
    )
      return { status: 'blocked' };
    if (isMarkup) {
      const rest = group.filter((entry) => entry !== item);
      this.insertBefore(
        item,
        rest[target] ?? rest[rest.length - 1]!.nextSibling,
      );
      this.#sync();
    } else if (this.items) {
      const list = [...this.items];
      const at = list.findIndex(
        (entry, index) =>
          entry && (text(entry.value) || `item-${index}`) === value,
      );
      const [moved] = list.splice(at, 1);
      const before = group.filter((entry) => entry !== item)[target];
      const position = before
        ? list.findIndex(
            (entry, index) =>
              entry && (text(entry.value) || `item-${index}`) === before.value,
          )
        : list.length;
      list.splice(position, 0, moved!);
      this.items = list;
    }
    return { status: 'unchanged' };
  }

  #missing(value: string): WarAccordionResult {
    this.emit('error', {
      code: 'item-not-found' satisfies WarAccordionErrorCode,
      value,
      message: `No item has the value "${value}".`,
    });
    return { status: 'not-found', code: 'item-not-found' };
  }

  /** Plain description of the accordion, safe to serialize. */
  toJSON(): {
    expandMode: WarAccordionExpandMode;
    expanded: string[];
    items: {
      value: string;
      header: string;
      expanded: boolean;
      disabled: boolean;
    }[];
  } {
    return {
      expandMode: this.expandMode,
      expanded: this.getExpanded(),
      items: this.getItems().map((item) => ({
        value: item.value,
        header: item.header,
        expanded: item.expanded,
        disabled: item.disabled,
      })),
    };
  }

  #find(value: string): WarAccordionItem | undefined {
    return this.getItems().find((item) => item.value === value);
  }

  #method(
    value: string,
    open: boolean,
    options: WarAccordionMethodOptions,
  ): WarAccordionResult {
    const item = this.#find(value);
    if (!item) return this.#missing(value);
    const result = this.#request(item, open, 'api', options.silent);
    void item.updateComplete.then(() => {
      if (options.scrollIntoView) item.scrollIntoView({ block: 'nearest' });
      if (options.focus) item.focus();
    });
    return result;
  }

  /** Runs a task now, or queues it while an event lifecycle is dispatching. */
  #lifecycle<T>(run: () => T): T {
    this.#busy++;
    try {
      return run();
    } finally {
      this.#busy--;
      if (this.#busy === 0) this.flush();
    }
  }
  /** Runs `task` after the current lifecycle completes, in FIFO order. */
  queue<T>(task: () => T): Promise<T> {
    return new Promise<T>((resolve, reject) => {
      this.#queued.push(() => {
        try {
          resolve(task());
        } catch (error) {
          reject(error instanceof Error ? error : new Error(String(error)));
        }
      });
      if (this.#busy === 0) this.flush();
    });
  }
  /** Drains the queue; reports REENTRANCY_LIMIT when chains do not settle. */
  flush(): void {
    if (this.#flushing) return;
    this.#flushing = true;
    let ran = 0;
    try {
      while (this.#queued.length > 0) {
        if (++ran > this.reentrancyLimit) {
          this.#queued.length = 0;
          this.emit('error', {
            code: 'REENTRANCY_LIMIT' satisfies WarAccordionErrorCode,
            message: `More than ${this.reentrancyLimit} chained calls.`,
          });
          break;
        }
        this.#queued.shift()!();
      }
    } finally {
      this.#flushing = false;
    }
  }
  #request(
    item: WarAccordionItem,
    open: boolean,
    source: WarAccordionSource,
    silent = false,
  ): WarAccordionResult {
    if (this.#busy > 0 && source !== 'search') {
      const done = this.queue(() => this.#request(item, open, source, silent));
      return { status: 'queued', done };
    }
    return this.#lifecycle(() => this.#requestNow(item, open, source, silent));
  }
  #requestNow(
    item: WarAccordionItem,
    open: boolean,
    source: WarAccordionSource,
    silent = false,
  ): WarAccordionResult {
    if (item.expanded === open) return { status: 'unchanged' };
    if (source === 'user' && this.#snapshot) this.#touched.add(item.value);
    const current = this.getExpanded();
    const refuse = (code: WarAccordionErrorCode): WarAccordionResult => {
      this.emit('error', { code, value: item.value, message: code });
      return { status: 'blocked', code };
    };
    let next: string[];
    if (open) {
      next =
        this.expandMode === 'multiple'
          ? [...current, item.value]
          : [item.value];
      const max = this.maxExpanded;
      if (this.expandMode === 'multiple' && max > 0 && current.length >= max) {
        if (this.overflowPolicy === 'block') return refuse('blocked-by-limit');
        const oldest = this.#order.filter((value) => current.includes(value));
        const kept =
          this.overflowPolicy === 'close-newest'
            ? oldest.slice(0, max - 1)
            : oldest.slice(oldest.length - max + 1);
        next = [...kept, item.value];
      }
    } else {
      next = current.filter((value) => value !== item.value);
      if (!this.collapsible && next.length === 0)
        return refuse('not-collapsible');
    }
    const detail: WarAccordionChangeDetail = {
      value: item.value,
      index: this.getItems().indexOf(item),
      expanded: open,
      source,
    };
    const waits: Array<Promise<unknown>> = [];
    if (
      !silent &&
      !this.emit(
        open ? 'before-expand' : 'before-collapse',
        {
          ...detail,
          waitUntil: (task: Promise<unknown>) => {
            waits.push(Promise.resolve(task));
          },
        },
        { cancelable: true },
      )
    )
      return { status: 'blocked' };
    const commit = (): void => {
      const values = this.getItems()
        .filter((other) => next.includes(other.value))
        .map((other) => other.value);
      this.#lifecycle(() => {
        if (!this.expanded) this.#apply(next, source);
        this.emit<WarAccordionExpandedDetail>('expanded-change', {
          ...detail,
          reason: source,
          values,
        });
        this.emit('value-change', {
          value: this.expandMode === 'multiple' ? values : (values[0] ?? null),
          previousValue:
            this.expandMode === 'multiple' ? current : (current[0] ?? null),
          source: source === 'user' ? 'user' : 'api',
        });
        this.emit('item-toggle', { itemId: item.value, expanded: open });
      });
    };
    const guarded = silent ? undefined : this.guard?.(detail);
    const verdict =
      waits.length > 0
        ? Promise.all(waits).then(
            () => guarded ?? true,
            () => false,
          )
        : guarded;
    if (verdict instanceof Promise) {
      item.pending = true;
      const version = (this.#guardVersions.get(item) ?? 0) + 1;
      this.#guardVersions.set(item, version);
      const task = verdict.then(
        (allowed) => {
          if (this.#guardVersions.get(item) !== version) return;
          item.pending = false;
          if (allowed) commit();
        },
        () => {
          item.pending = false;
          this.emit('error', {
            code: 'guard-failed' satisfies WarAccordionErrorCode,
            value: item.value,
            message: 'The guard rejected.',
          });
        },
      );
      this.#pendingGuards.set(item, task);
      return { status: 'pending' };
    }
    if (verdict === false) return { status: 'blocked' };
    commit();
    return { status: open ? 'opened' : 'closed' };
  }

  #apply(values: readonly string[], source: WarAccordionSource): void {
    const items = this.getItems();
    if (this.virtualize) {
      for (const item of items) {
        if (values.includes(item.value)) this.#virtualOpen.add(item.value);
        else this.#virtualOpen.delete(item.value);
      }
    }
    const closing = items.some(
      (other) => other.expanded && !values.includes(other.value),
    );
    items.forEach((item, index) => {
      const open = values.includes(item.value);
      if (item.expanded === open) return;
      item.animationStrategy = this.animationStrategy;
      item.scrollIntoViewOnExpand = this.scrollIntoViewOnExpand;
      item.expanded = open;
      if (
        open &&
        source !== 'search' &&
        this.scrollIntoViewOnOpen !== 'never'
      ) {
        const previous = closing && this.expandMode === 'single';
        const wait = previous ? (this.collapseDuration ?? this.duration) : 0;
        setTimeout(() => void this.#scrollOpened(item), wait);
      }
      this.#announceChange(item, open, source);
      this.requestUpdate();
      if (!open && (this.closeChildrenOnCollapse || this.collapseDescendants)) {
        if (item.contains(this.ownerDocument.activeElement)) item.focus();
        for (const nested of item.querySelectorAll<WarAccordion>(
          'war-accordion-list',
        ))
          void nested.collapseAll({ deep: true, source: 'parentCollapse' });
      }

      this.emit<WarAccordionChangeDetail>(
        open ? 'item-expand' : 'item-collapse',
        { value: item.value, index, expanded: open, source },
      );
    });
    this.#remember();
    this.#lock();
    if (source === 'user' || source === 'api') this.#publish(values, source);
  }

  /** Writes the open values to the hash and to storage. */
  #publish(values: readonly string[], source: WarAccordionSource): void {
    const open = [...values];
    if (
      (this.hashSync || this.hashLinking) &&
      typeof location !== 'undefined'
    ) {
      const hash = (this.hashFormat === 'first' ? open.slice(0, 1) : open)
        .map((value) =>
          [...this.#path(), value].map(encodeURIComponent).join('/'),
        )
        .join(',');
      try {
        const url = hash ? `#${hash}` : location.pathname + location.search;
        const push =
          this.historyMode === 'auto'
            ? source === 'user'
            : this.historyMode === 'push' && source === 'user';
        if (push) history.pushState(null, '', url);
        else history.replaceState(null, '', url);
      } catch {
        // Sandboxed frames may forbid history changes.
      }
    }
    if (this.persistence) void this.persistence.save(open);
    else if (this.persistKey)
      this.feature<Persist>('persist')?.save(
        this.persistStorage,
        this.#storageKey(),
        open,
      );
  }

  #fromHash = (): void => {
    if (!this.hashSync && !this.hashLinking) return;
    let paths: string[][];
    try {
      paths = location.hash
        .slice(1)
        .split(',')
        .filter(Boolean)
        .map((value) => value.split('/').map(decodeURIComponent));
    } catch {
      return;
    }
    const reveal = async (
      list: WarAccordion,
      path: string[],
    ): Promise<void> => {
      const item = list.#find(path[0] ?? '');
      if (!item) return;
      const result = list.#request(item, true, 'hash');
      if (result.status === 'pending') await list.#pendingGuards.get(item);
      if (!item.expanded) return;
      await item.updateComplete;
      if (path.length === 1 && list.scrollOnHashOpen) {
        item.style.scrollMarginTop = `${list.scrollMarginTop}px`;
        const reduced = window.matchMedia?.(
          '(prefers-reduced-motion: reduce)',
        ).matches;
        item.scrollIntoView?.({
          block: 'nearest',
          behavior: reduced ? 'auto' : 'smooth',
        });
      } else if (path.length > 1)
        for (const nested of item.querySelectorAll<WarAccordion>(
          'war-accordion-list',
        )) {
          if (nested.parentElement?.closest('war-accordion-item') === item) {
            await nested.updateComplete;
            await reveal(nested, path.slice(1));
          }
        }
    };
    if (!this.#path().length) for (const path of paths) void reveal(this, path);
  };

  async #restore(): Promise<void> {
    if ((this.hashSync || this.hashLinking) && location.hash.length > 1)
      return this.#fromHash();
    let saved: string[] | null = null;
    try {
      if (this.persistence) saved = await this.persistence.load();
      else if (this.persistKey) {
        // The persist feature loads with `persistKey`; wait for it.
        if (!this.feature('persist')) await this.updateComplete;
        saved =
          this.feature<Persist>('persist')?.load(
            this.persistStorage,
            this.#storageKey(),
          ) ?? null;
      }
    } catch {
      saved = null;
    }
    if (!Array.isArray(saved)) return;
    const known = this.getItems().map((item) => item.value);
    const next = saved.filter((value) => known.includes(value));
    this.#apply(
      this.expandMode === 'multiple' ? next : next.slice(0, 1),
      'storage',
    );
  }

  /** Applies the print layout; resolves when lazy panels are rendered. */
  async #beforePrint(): Promise<void> {
    if (this.#printState || this.printMode === 'none') return;
    const items = this.getItems();
    const view = this.ownerDocument.defaultView;
    this.#printState = {
      expanded: items.filter((item) => item.expanded).map((item) => item.value),
      hidden: items.filter((item) => item.hidden).map((item) => item.value),
      scroll: [view?.scrollX ?? 0, view?.scrollY ?? 0],
      nested: [],
      restore: this.#printOverride,
    };
    this.#printOverride = undefined;
    this.emit('before-print', { mode: this.printMode });
    const state = this.#printState;
    const inScope = (item: WarAccordionItem): boolean =>
      this.printScope === 'selected'
        ? this.selectedIds.includes(item.value)
        : this.printScope === 'matches'
          ? !state.hidden.includes(item.value)
          : this.printScope === 'expanded'
            ? state.expanded.includes(item.value)
            : this.printIncludeFiltered || !state.hidden.includes(item.value);
    const revealed = items.some(
      (item) => state.hidden.includes(item.value) && inScope(item),
    );
    if (revealed) {
      unwrap(this.#marks);
      this.#marks = [];
    }
    for (const item of items) item.hidden = !inScope(item);
    if (this.printMode === 'expandAll')
      for (const item of items) if (!item.hidden) item.expanded = true;
    if (!this.printNested)
      for (const item of items)
        for (const nested of item.querySelectorAll<WarAccordion>(
          'war-accordion-list',
        )) {
          state.nested.push([nested, nested.printMode]);
          nested.printMode = 'none';
        }
    const printed = items.filter((item) => !item.hidden);
    if (this.#grouped()) {
      const counts: Record<string, number> = {};
      for (const id of new Set(this.#sectionOf.values())) counts[id] = 0;
      for (const item of printed) {
        const id = this.#sectionOf.get(item.value);
        if (id !== undefined) counts[id] = (counts[id] ?? 0) + 1;
      }
      this.sectionCounts = counts;
    }
    this.printTocEntries = this.printToc
      ? printed.map((item) => ({
          section: this.#sectionLabels.get(
            this.#sectionOf.get(item.value) ?? '',
          ),
          title: item.header,
        }))
      : [];
    for (const item of items)
      item.toggleAttribute(
        'data-print-break',
        this.printPageBreak === 'item' && printed.indexOf(item) > 0,
      );
    this.renderRoot
      ?.querySelectorAll('.section-block')
      .forEach((block, index) =>
        block.toggleAttribute(
          'data-print-break',
          this.printPageBreak === 'section' && index > 0,
        ),
      );
    this.setAttribute('data-printing', '');
    await Promise.all(items.map((item) => item.updateComplete));
  }
  #afterPrint(): void {
    const state = this.#printState;
    if (!state) return;
    this.#printState = undefined;
    this.removeAttribute('data-printing');
    for (const item of this.getItems())
      item.expanded = state.expanded.includes(item.value);
    for (const [nested, mode] of state.nested) nested.printMode = mode;
    for (const item of this.getItems()) {
      item.hidden = state.hidden.includes(item.value);
      item.removeAttribute('data-print-break');
    }
    this.renderRoot
      ?.querySelectorAll('.section-block')
      .forEach((block) => block.removeAttribute('data-print-break'));
    this.printTocEntries = [];
    if (state.restore) Object.assign(this, state.restore);
    if (state.hidden.length > 0 || this.#grouped()) {
      this.#signature = '';
      this.#runFilter();
      for (const item of this.getItems())
        if (state.hidden.includes(item.value)) item.hidden = true;
    }
    this.ownerDocument.defaultView?.scrollTo?.(...state.scroll);
    this.emit('after-print', { mode: this.printMode });
  }
  /** Prepares the print layout, then opens the print dialog. */
  async print(options: Partial<WarAccordionPrintOptions> = {}): Promise<void> {
    if (!this.#printState) {
      const previous: Partial<WarAccordionPrintOptions> = {};
      for (const key of Object.keys(options) as Array<
        keyof WarAccordionPrintOptions
      >)
        (previous as Record<string, unknown>)[key] = this[key];
      Object.assign(this, options);
      this.#printOverride = previous;
    }
    await this.#beforePrint();
    const view = this.ownerDocument.defaultView;
    view?.addEventListener('afterprint', () => this.#afterPrint(), {
      once: true,
    });
    view?.print?.();
  }
  #onBeforePrint = (): void => void this.#beforePrint();
  #onAfterPrint = (): void => this.#afterPrint();
  override connectedCallback(): void {
    super.connectedCallback();
    const printView = this.ownerDocument.defaultView;
    printView?.addEventListener('beforeprint', this.#onBeforePrint);
    printView?.addEventListener('afterprint', this.#onAfterPrint);
    this.#themeCleanup = subscribeAccordionTheme((removed, base) => {
      if (removed === this.theme) {
        devWarn(
          'war-accordion-list',
          `Theme ${removed} was removed; using ${base}.`,
        );
        this.theme = base ?? 'light';
      }
      this.#themeSource = 'registry';
      this.requestUpdate();
    });
    const queries = [
      '(prefers-color-scheme: dark)',
      '(prefers-contrast: more)',
    ].map((query) => globalThis.matchMedia?.(query));
    const change = () => {
      if (this.theme === 'auto') {
        this.#themeSource = 'system';
        this.requestUpdate();
      }
    };
    queries.forEach((query) => query?.addEventListener?.('change', change));
    this.#mediaCleanup = () =>
      queries.forEach((query) =>
        query?.removeEventListener?.('change', change),
      );
    this.#dateTimer = setInterval(() => {
      if (this.metaFormat.dateStyle === 'relative') this.requestUpdate();
    }, 60_000);

    this.#unsubscribeLocale = subscribeAccordionLocale(() =>
      this.requestUpdate(),
    );
    window.addEventListener('hashchange', this.#fromHash);
    window.addEventListener('popstate', this.#fromHash);
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.#themeCleanup?.();
    this.#mediaCleanup?.();
    this.ownerDocument.defaultView?.removeEventListener(
      'beforeprint',
      this.#onBeforePrint,
    );
    this.ownerDocument.defaultView?.removeEventListener(
      'afterprint',
      this.#onAfterPrint,
    );
    this.#stickyTarget?.removeEventListener('scroll', this.#onStickyScroll);
    cancelAnimationFrame(this.#stickyFrame);
    this.#sectionObserver?.disconnect();
    if (this.#registeredPrefix !== undefined)
      testIdRegistry.get(this.#registeredPrefix)?.delete(this);
    this.#registeredPrefix = undefined;
    clearInterval(this.#dateTimer);
    this.#unsubscribeLocale?.();
    this.#virtualObserver?.disconnect();
    cancelAnimationFrame(this.#virtualFrame);
    clearTimeout(this.#announceTimer);
    this.#announcedChanges.clear();
    this.#resizeObserver?.disconnect();
    this.#observed.clear();
    cancelAnimationFrame(this.#measureFrame);
    this.#measureFrame = 0;
    this.#heights.clear();
    ++this.#bulkGeneration;
    this.#cancelStagger?.();
    this.#deferCancel?.();
    this.#intersection?.disconnect();
    for (const timer of this.#intentTimers.values()) clearTimeout(timer);
    this.#intentTimers.clear();
    window.removeEventListener('hashchange', this.#fromHash);
    window.removeEventListener('popstate', this.#fromHash);
  }

  #remember(): void {
    const open = this.getExpanded();
    this.#order = [
      ...this.#order.filter((value) => open.includes(value)),
      ...open.filter((value) => !this.#order.includes(value)),
    ];
  }

  #lock(): void {
    const open = this.getExpanded();
    for (const item of this.getItems())
      item.locked = !this.collapsible && item.expanded && open.length === 1;
  }

  /** Gives new items a value and their initial state, then enforces the mode. */
  #messageKey = '';
  #sharedMessages?: {
    messages: WarAccordionMessages;
    locales: Record<string, string>;
  };
  #sync = (): void => {
    const items = this.getItems();
    const count = this.virtualize ? (this.items?.length ?? 0) : items.length;
    // Deferred: setting reactive state inside updated() makes Lit warn about a change after the update.
    if (count !== this.count) queueMicrotask(() => (this.count = count));
    const messages = this.localizedMessages;
    const locales = Object.fromEntries(
      ['loading', 'error', 'retry', 'itemCount'].map((key) => [
        key,
        this.resolveMessage(key).locale,
      ]),
    );
    const messageKey = JSON.stringify([messages, locales]);
    if (messageKey !== this.#messageKey) {
      this.#messageKey = messageKey;
      this.#sharedMessages = { messages, locales };
    }
    for (const item of items) {
      // Shared references keep untouched items from re-rendering on every toggle.
      item.messages = this.#sharedMessages!.messages;
      item.messageLocales = this.#sharedMessages!.locales;
      item.headerWrap = this.headerWrap;
      item.headerTextOverflow = this.headerTextOverflow;
      item.headerMaxLines = this.headerMaxLines;
      item.setAttribute('data-orientation', this.orientation);
      item.toggleAttribute('data-writing-mode-aware', this.writingModeAware);

      item.regionRole = this.regionRole && count <= 6;
      item.regionLabel =
        this.regionLabelTemplate || this.ariaMessages.region
          ? accordionTemplate(
              this.regionLabelTemplate ?? this.ariaMessages.region!,
              {
                title: item.header,
                index: this.#indices.get(item.value) ?? items.indexOf(item),
                count: this.count,
              },
            )
          : '';
      item.toggleLabel =
        this.toggleLabelTemplate || this.ariaMessages.toggle
          ? accordionTemplate(
              this.toggleLabelTemplate ?? this.ariaMessages.toggle!,
              {
                title: item.header,
                index: this.#indices.get(item.value) ?? items.indexOf(item),
                count: this.count,
              },
            )
          : '';
      if (!item.hasAttribute('heading-level'))
        item.headingLevel = this.#heading();
      if (this.mountStrategy) item.mount = this.mountStrategy;
      item.hiddenUntilFound = this.hiddenUntilFound;
      if (item.parentNode === this)
        item.disabled =
          item.hasAttribute('disabled') ||
          this.disabledItems.includes(item.value);
      if (this.renderHeader) item.renderHeader = this.renderHeader;
      if (this.renderIndicator) item.renderIndicator = this.renderIndicator;
      item.instant = this.testMode;
      item.testIdsEnabled = this.#testIdsOn();
      item.testIdPrefix = this.testIdPrefix;
      if (!item.hasAttribute('data-orientation'))
        item.setAttribute('data-orientation', this.orientation);
      item.sticky = this.stickyHeaders;
      item.selectionMode = this.selectionMode;
      item.selectionPosition = this.selectionPosition;
      item.selected = this.selectedIds.includes(item.value);
      if (!item.hasAttribute('selectable'))
        item.selectable = this.#entry(item.value)?.selectable !== false;
      item.style.setProperty(
        '--war-accordion-sticky-offset',
        this.#itemOffset(),
      );
      item.dragHandle =
        this.reorderable &&
        (this.dragHandle === 'handle' || this.keyboardReorder);
      item.keepMounted = this.keepMounted;
      item.animationStrategy = this.animationStrategy;
      item.scrollIntoViewOnExpand = this.scrollIntoViewOnExpand;
      item.toggleAttribute('data-scroll-anchoring', this.scrollAnchoring);
      item.toggleAttribute(
        'data-instant-height',
        this.heightTransition === 'instant',
      );
      if (this.contentRendering) item.contentRendering = this.contentRendering;
      if (this.keepAlive)
        item.mount = this.#cacheable(item) ? 'lazy' : 'unmount';
      item.value ||= `war-accordion-${++generated}`;
      if (this.virtualize && this.#virtualOpen.has(item.value))
        item.expanded = true;
      if (this.#seen.has(item)) continue;
      this.#seen.add(item);
      if (this.disableInitialAnimation) {
        item.setAttribute('data-no-animation', '');
        requestAnimationFrame(() =>
          requestAnimationFrame(() =>
            item.removeAttribute('data-no-animation'),
          ),
        );
      }
      if (item.defaultOpen || (this.defaultExpanded ?? []).includes(item.value))
        item.expanded = true;
    }
    if (this.#printState) {
      // The print layout keeps every panel open until afterprint.
    } else if (this.expanded) {
      for (const item of items)
        item.expanded = this.expanded.includes(item.value);
    } else if (this.expandMode !== 'multiple') {
      const open = items.filter((item) => item.expanded);
      for (const item of open.slice(1)) item.expanded = false;
    }
    if (!this.collapsible && !items.some((item) => item.expanded)) {
      const first = items.find((item) => !item.disabled);
      if (first && !this.expanded) first.expanded = true;
    }
    this.#tabStops();
    this.#remember();
    this.#lock();
    if (!this.#restored && items.length > 0) {
      this.#restored = true;
      void this.#restore();
    }
  };

  #slotChange = (): void => {
    this.#sync();
    this.#runFilter();
  };
  #restored = false;

  #reconcileMode(): void {
    const open = this.getExpanded();
    if (open.length < 2) return;
    const focused = this.getItems().find((item) =>
      item.matches(':focus-within'),
    )?.value;
    const keep = {
      'keep-first': open[0],
      'keep-last-opened': this.#order.at(-1),
      'keep-focused': focused ?? open[0],
      'collapse-all': this.collapsible ? undefined : open[0],
    }[this.modeChangeStrategy];
    this.#apply(keep ? [keep] : [], 'mode-change');
  }

  #motion(): void {
    const set = (name: string, value: string | undefined): void => {
      if (value === undefined) this.style.removeProperty(name);
      else this.style.setProperty(name, value);
    };
    set(
      '--war-accordion-duration',
      `${this.collapseDuration ?? this.duration}ms`,
    );
    set('--war-accordion-expand-duration', `${this.duration}ms`);
    set('--war-accordion-easing', this.easing);
    set('--war-accordion-closed-opacity', this.fade ? '0' : undefined);
  }

  // ---- search, filter and highlight ----

  #marks: HTMLElement[] = [];
  #signature = '';
  #snapshot?: string[];
  #touched = new Set<string>();
  #timer?: ReturnType<typeof setTimeout>;
  #wasActive = false;
  #lastIds = '';
  #force: 'query' | 'predicate' | undefined;

  get #matchOptions(): WarAccordionMatchOptions {
    return {
      caseSensitive: this.caseSensitive,
      ignoreDiacritics: this.ignoreDiacritics,
      wholeWord: this.wholeWord,
      matchMode: this.matchMode,
      locale: this.locale || undefined,
    };
  }

  #searching(): boolean {
    const query = this.searchQuery.trim();
    return query.length > 0 && query.length >= this.minSearchLength;
  }

  /** Sets the query at once, without the typing debounce. */
  setSearchQuery(query: string): void {
    clearTimeout(this.#timer);
    this.searchQuery = query;
  }

  /** Empties the query, shows every item again and focuses the field. */
  clearSearch(): void {
    this.setSearchQuery('');
    const input = this.renderRoot?.querySelector('input');
    if (input) {
      input.value = '';
      input.focus();
    }
  }

  /** Runs the filter again, for example after the data behind a predicate changed. */
  refreshFilter(): void {
    this.#force = 'predicate';
    this.#signature = '';
    this.#runFilter();
  }

  #roots(item: WarAccordionItem, scope: 'header' | 'content'): Element[] {
    const slots =
      scope === 'header' ? ['header', 'title', 'subtitle'] : ['panel'];
    const roots = [...item.children].filter((child) =>
      slots.includes(child.slot),
    );
    if (scope === 'content' && this.searchContentSelector)
      return roots.flatMap((root) => [
        ...(root.matches(this.searchContentSelector) ? [root] : []),
        ...root.querySelectorAll(this.searchContentSelector),
      ]);
    return roots;
  }

  #text(item: WarAccordionItem, scope: 'header' | 'content'): string {
    if (this.searchTextExtractor) return this.searchTextExtractor(item, scope);
    const own = scope === 'header' ? item.header : item.content;
    return [own, ...this.#roots(item, scope).map((root) => root.textContent)]
      .filter(Boolean)
      .join(' ');
  }

  #scopes(): Array<'header' | 'content'> {
    return this.searchScope === 'both'
      ? ['header', 'content']
      : [this.searchScope === 'content' ? 'content' : 'header'];
  }

  #itemMatches(item: WarAccordionItem, scopes = this.#scopes()): boolean {
    const text = scopes.map((scope) => this.#text(item, scope)).join(' ');
    return textMatches(text, this.searchQuery, this.#matchOptions);
  }

  #data(item: WarAccordionItem): WarAccordionData {
    const entry = (this.items ?? []).find(
      (candidate) => text(candidate?.value) === item.value,
    );
    return entry ?? { ...item.dataset };
  }

  #visible(item: WarAccordionItem): boolean {
    const byText = this.#searching();
    const byPredicate = !!this.filterPredicate;
    let textOk = true;
    let predicateOk = true;
    if (byText) textOk = this.#itemMatches(item);
    if (byPredicate) {
      try {
        predicateOk = this.filterPredicate!(
          item,
          this.#data(item),
          this.searchQuery,
        );
      } catch (error) {
        console.error('war-accordion-list: filterPredicate threw', error);
        predicateOk = true;
      }
    }
    if (byText && byPredicate)
      return this.filterCombine === 'or'
        ? textOk || predicateOk
        : textOk && predicateOk;
    return byText ? textOk : byPredicate ? predicateOk : true;
  }

  #highlight(item: WarAccordionItem, terms: string[]): number {
    const options = this.#matchOptions;
    let count = 0;
    for (const scope of this.#scopes()) {
      const own = scope === 'header' ? item.header : item.content;
      if (own) count += findRanges(own, terms, options).length;
      for (const root of this.#roots(item, scope))
        for (const node of textNodes(root)) {
          const ranges = findRanges(node.data, terms, options);
          if (ranges.length === 0) continue;
          count += ranges.length;
          if (!this.highlightMatches) continue;
          const doc = this.ownerDocument;
          this.#marks.push(
            ...wrapRanges(node, ranges, () => {
              const mark = doc.createElement(this.highlightTag || 'mark');
              if (this.highlightClass) mark.className = this.highlightClass;
              return mark;
            }),
          );
        }
    }
    return count;
  }

  #runFilter(): void {
    const items = this.getItems();
    const active = this.#searching();
    const signature = JSON.stringify([
      this.searchQuery,
      this.searchScope,
      this.searchContentSelector,
      this.highlightMatches,
      this.highlightClass,
      this.highlightTag,
      this.caseSensitive,
      this.ignoreDiacritics,
      this.wholeWord,
      this.matchMode,
      this.minSearchLength,
      this.locale,
      this.autoExpandMatches,
      this.maxAutoExpanded,
      this.filterCombine,
      !!this.filterPredicate,
      !!this.searchTextExtractor,
      this.announceResults,
      items.map((item) => item.value),
    ]);
    if (signature === this.#signature && !this.#force) return;
    this.#signature = signature;
    const source = this.#force ?? 'query';
    this.#force = undefined;

    unwrap(this.#marks);
    this.#marks = [];
    if (active && !this.#wasActive) {
      this.#snapshot = this.getExpanded();
      this.#touched.clear();
    }
    let matches = 0;
    const visible: WarAccordionItem[] = [];
    const terms = active
      ? queryTerms(this.searchQuery, this.#matchOptions)
      : [];
    for (const item of items) {
      const show = this.#visible(item);
      item.hidden = !show;
      if (!show) continue;
      visible.push(item);
      if (active) matches += this.#highlight(item, terms);
    }
    this.visibleCount = visible.length;
    this.matchCount = matches;
    if (
      active &&
      !this.keepHiddenSelection &&
      this.selectedIds.some((id) => !visible.some((item) => item.value === id))
    )
      this.#setSelection(
        this.selectedIds.filter((id) =>
          visible.some((item) => item.value === id),
        ),
      );
    if (this.#grouped()) {
      const counts: Record<string, number> = {};
      for (const id of new Set(this.#sectionOf.values())) counts[id] = 0;
      for (const item of visible) {
        const id = this.#sectionOf.get(item.value);
        if (id !== undefined) counts[id] = (counts[id] ?? 0) + 1;
      }
      this.sectionCounts = counts;
      if (
        active &&
        this.autoExpandSections &&
        !this.restoreSectionsOnClear &&
        this.sectionCollapsible
      )
        this.collapsedSections = this.collapsedSections.filter(
          (id) => !(counts[id]! > 0),
        );
    }

    if (active && this.autoExpandMatches !== 'none') {
      const limit = this.maxAutoExpanded > 0 ? this.maxAutoExpanded : Infinity;
      const wanted = visible.filter(
        (item) =>
          this.autoExpandMatches === 'all' ||
          this.#itemMatches(item, ['content']),
      );
      for (const item of wanted.slice(0, limit))
        this.#request(item, true, 'search');
    }
    if (!active && this.#wasActive) {
      if (this.restoreExpandedOnClear && this.#snapshot && !this.expanded) {
        const before = this.#snapshot;
        this.#apply(
          items
            .filter((item) =>
              this.#touched.has(item.value)
                ? item.expanded
                : before.includes(item.value),
            )
            .map((item) => item.value),
          'search',
        );
      }
      this.#snapshot = undefined;
      this.#touched.clear();
    }
    this.#wasActive = active;

    const total = items.length;
    this.announcement = this.announceResults && active ? this.#summary() : '';
    this.#markActive(false);
    const ids = visible.map((item) => item.value);
    const key = ids.join('\u0000');
    if (key !== this.#lastIds || source === 'predicate') {
      this.#lastIds = key;
      this.emit('filter-change', { ids, total, source });
    }
  }

  #summary(): string {
    const counts = {
      visible: this.visibleCount,
      total: this.count,
      matches: this.matchCount,
    };
    if (this.resultSummaryTemplate) return this.resultSummaryTemplate(counts);
    return accordionTemplate(this.localizedMessages.summary, counts);
  }

  /** Highlights live in the light DOM, so their styles join the root node. */
  #styleHighlights(): void {
    const root = this.getRootNode();
    if (!(root instanceof Document || root instanceof ShadowRoot)) return;
    if (
      typeof CSSStyleSheet === 'undefined' ||
      !('replaceSync' in CSSStyleSheet.prototype)
    )
      return;
    const sheet = new CSSStyleSheet();
    const active = `.${CSS.escape(this.activeHighlightClass)}`;
    sheet.replaceSync(
      `${active}{outline:2px solid var(--war-color-focus-ring);outline-offset:1px}`,
    );
    if (
      !root.adoptedStyleSheets.some(
        (existing) =>
          existing.cssRules[0]?.cssText === sheet.cssRules[0]?.cssText,
      )
    )
      root.adoptedStyleSheets = [...root.adoptedStyleSheets, sheet];
  }

  #markActive(scroll: boolean): void {
    if (this.matchNavigation) this.#styleHighlights();
    const marks = this.#marks;
    for (const mark of marks) mark.classList.remove(this.activeHighlightClass);
    const mark = this.matchNavigation
      ? marks[this.activeMatchIndex]
      : undefined;
    if (!mark) return;
    mark.classList.add(this.activeHighlightClass);
    if (!scroll) return;
    const item = mark.closest<WarAccordionItem>('war-accordion-item');
    if (item) {
      this.#request(item, true, 'search');
      void item.updateComplete.then(() =>
        mark.scrollIntoView({ block: 'center' }),
      );
    }
    this.emit('active-match-change', {
      index: this.activeMatchIndex,
      total: marks.length,
      value: item?.value ?? '',
    });
  }

  /** Moves to the next highlighted occurrence; opens its item and scrolls to it. */
  nextMatch(): void {
    this.#step(1);
  }

  prevMatch(): void {
    this.#step(-1);
  }

  #step(direction: 1 | -1): void {
    const total = this.#marks.length;
    if (total === 0) return;
    let index = this.activeMatchIndex + direction;
    if (index < 0 || index >= total) {
      if (!this.wrapMatches) return;
      index = (index + total) % total;
    }
    this.activeMatchIndex = index;
    this.#markActive(true);
  }

  #onSearchInput = (event: Event): void => {
    const value = (event.target as HTMLInputElement).value;
    clearTimeout(this.#timer);
    if (this.searchDebounce > 0)
      this.#timer = setTimeout(() => {
        this.searchQuery = value;
      }, this.searchDebounce);
    else this.searchQuery = value;
  };

  #onSearchKey = (event: KeyboardEvent): void => {
    if (event.key !== 'Enter' || !this.matchNavigation) return;
    event.preventDefault();
    this.#step(event.shiftKey ? -1 : 1);
  };

  #renderSearch() {
    return html`${
      this.searchable
        ? html`<div class="search" part="search">
            <input
              type="search"
              part="search-input"
              .value=${this.searchQuery}
              lang=${this.resolveMessage('search').locale}
              placeholder=${this.searchPlaceholder === 'Search' ? this.localizedMessages.search : this.searchPlaceholder}
              aria-label=${this.searchPlaceholder === 'Search' ? this.localizedMessages.search : this.searchPlaceholder}
              @input=${this.#onSearchInput}
              @keydown=${this.#onSearchKey}
            />
            ${
              this.matchNavigation
                ? html`<button
                      type="button"
                      part="previous-match"
                      lang=${this.resolveMessage('previous').locale}
                      aria-label=${this.localizedMessages.previous}
                      ?disabled=${
                        !this.#marks.length ||
                        (!this.wrapMatches && this.activeMatchIndex === 0)
                      }
                      @click=${() => this.prevMatch()}
                    >
                      ↑</button
                    ><button
                      type="button"
                      part="next-match"
                      lang=${this.resolveMessage('next').locale}
                      aria-label=${this.localizedMessages.next}
                      ?disabled=${
                        !this.#marks.length ||
                        (!this.wrapMatches &&
                          this.activeMatchIndex >= this.#marks.length - 1)
                      }
                      @click=${() => this.nextMatch()}
                    >
                      ↓
                    </button>`
                : nothing
            }
          </div>`
        : nothing
    }
    ${
      this.searchable || this.#searching()
        ? html`<div
            lang=${this.resolveMessage('summary').locale}
            class="summary"
            part="summary"
            role="status"
            aria-live=${this.announceResults ? 'polite' : 'off'}
          >
            ${this.#searching() ? this.#summary() : ''}
          </div>`
        : nothing
    }
    ${
      this.#searching() && this.count > 0 && this.visibleCount === 0
        ? html`<div class="no-results" part="no-results">
            <slot
              name="no-results"
              lang=${this.resolveMessage('noResults').locale}
              >${this.noResultsText === 'No results' ? this.localizedMessages.noResults : this.noResultsText}</slot
            >
            <button
              lang=${this.resolveMessage('clear').locale}
              type="button"
              @click=${() => this.clearSearch()}
            >
              ${this.localizedMessages.clear}
            </button>
          </div>`
        : nothing
    }`;
  }

  #heading(): number {
    if (this.headingLevel !== 'auto')
      return Math.min(6, Math.max(1, Number(this.headingLevel)));
    let node: Node | null = this.parentNode;
    while (node) {
      if (node instanceof WarAccordion) return Math.min(6, node.#heading() + 1);
      node = node.parentNode ?? (node instanceof ShadowRoot ? node.host : null);
    }
    return 3;
  }
  protected override willUpdate(changed: PropertyValues): void {
    if (changed.has('defaultValue') && this.defaultValue !== undefined)
      this.defaultExpanded = Array.isArray(this.defaultValue)
        ? this.defaultValue
        : [this.defaultValue];
    if (changed.has('value')) {
      const before = changed.get('value') as unknown;
      if (
        this.hasUpdated &&
        (before === undefined || before === null) !==
          (this.value === undefined || this.value === null)
      )
        devWarn(
          'war-accordion-list',
          'value switched between controlled and uncontrolled.',
        );
      this.expanded =
        this.value === undefined || this.value === null
          ? undefined
          : Array.isArray(this.value)
            ? this.value
            : [this.value];
    }
    const sortChanged = [
      'items',
      'sortBy',
      'sortDirection',
      'sortLocale',
      'locale',
      'sortCollatorOptions',
      'sortCompare',
    ].some((key) => changed.has(key));
    if (sortChanged) {
      this.#sortCache = accordionSort(
        (this.items ?? []).filter(
          (entry): entry is WarAccordionData => entry !== null,
        ),
        this.sortBy,
        this.sortDirection,
        accordionCollator(
          this.sortLocale || this.locale || 'en',
          this.sortCollatorOptions,
        ),
        this.sortCompare,
      );
      this.#sorted = true;
    }
    if (!this.#hydrated && !this.ssrDirHint && this.dir === 'rtl')
      devWarn(
        'war-accordion-list',
        'For RTL hydration provide ssrDirHint on server and client.',
      );
    if (this.ssrDirHint && this.dir && this.dir !== this.ssrDirHint)
      devWarn(
        'war-accordion-list',
        'Server/client direction mismatch; align dir and ssrDirHint.',
      );
    if (this.ssrDirHint && !this.dir) this.dir = this.ssrDirHint;
    this.#resolveTheme();
    if (sortChanged) {
      const focused =
        this.#focusOwner &&
        (this.ownerDocument.activeElement === this ||
          this.contains(this.ownerDocument.activeElement))
          ? this.#focusOwner
          : undefined;
      if (focused) this.#restoreFocus = focused.value;
      this.#indices.clear();
      this.#sortCache.forEach((entry, index) => {
        if (entry) this.#indices.set(this.#key(entry, index), index);
      });
    }
    if (changed.has('expandedIds')) this.expanded = this.expandedIds;
    if (changed.has('searchQuery') && changed.get('searchQuery') !== undefined)
      this.activeMatchIndex = 0;
  }

  #stickyScroller(): { target: EventTarget; top: number } {
    const custom =
      this.stickyContainer !== 'window'
        ? (this.ownerDocument.querySelector(this.stickyContainer) ??
          this.closest(this.stickyContainer))
        : null;
    return custom
      ? { target: custom, top: custom.getBoundingClientRect().top }
      : { target: this.ownerDocument.defaultView ?? this, top: 0 };
  }
  #itemOffset(): string {
    return this.stickySections && this.stickyStacking === 'stack'
      ? `calc(${this.stickyOffset}px + var(--war-accordion-section-height, 0px))`
      : `${this.stickyOffset}px`;
  }
  /** Measures pinned section headings so item headers stack beneath them. */
  #measureSections = (): void => {
    const headings = [
      ...(this.renderRoot?.querySelectorAll<HTMLElement>('.section') ?? []),
    ];
    const height = this.stickySections
      ? Math.max(
          0,
          ...headings.map((node) => node.getBoundingClientRect().height),
        )
      : 0;
    this.style.setProperty('--war-accordion-section-height', `${height}px`);
    this.style.setProperty('--war-accordion-top', `${this.stickyOffset}px`);
    const header = Math.max(
      0,
      ...this.getItems().map(
        (item) =>
          item.shadowRoot?.querySelector('.heading')?.getBoundingClientRect()
            .height ?? 0,
      ),
    );
    const stacked =
      this.stickySections || this.stickyHeaders
        ? `calc(${this.stickyOffset}px + ${this.stickyStacking === 'stack' ? height : Math.max(height, 0)}px + ${header}px)`
        : '';
    this.style.scrollPaddingTop = stacked;
    for (const item of this.getItems())
      item.style.setProperty(
        '--war-accordion-sticky-offset',
        this.#itemOffset(),
      );
  };
  #testIdsOn(): boolean {
    return resolveTestIds(this.testIds, this.testIdsEnvironment);
  }
  #syncTestIds(): void {
    const on = this.#testIdsOn();
    if (on) this.setAttribute('data-testid', this.testIdPrefix);
    else this.removeAttribute('data-testid');
    const previous = this.#registeredPrefix;
    const next = on ? this.testIdPrefix : undefined;
    if (previous === next) return;
    if (previous !== undefined) testIdRegistry.get(previous)?.delete(this);
    this.#registeredPrefix = next;
    if (next === undefined) return;
    const peers = testIdRegistry.get(next) ?? new Set<WarAccordion>();
    testIdRegistry.set(next, peers);
    if (peers.size > 0)
      devWarn(
        'war-accordion-list',
        `Test ID collision: another accordion already uses the prefix "${next}". Set testIdPrefix to keep IDs unique.`,
      );
    peers.add(this);
  }
  #registeredPrefix?: string;
  #syncSections(changed: PropertyValues): void {
    if (
      ![
        'stickySections',
        'stickyStacking',
        'stickyOffset',
        'stickyHeaders',
        'items',
        'groups',
      ].some((key) => changed.has(key))
    )
      return;
    this.#sectionObserver?.disconnect();
    this.#measureSections();
    if (!this.stickySections || typeof ResizeObserver === 'undefined') return;
    this.#sectionObserver ??= new ResizeObserver(this.#measureSections);
    for (const node of this.renderRoot?.querySelectorAll('.section') ?? [])
      this.#sectionObserver.observe(node);
  }
  #updateStuck = (): void => {
    const { top } = this.#stickyScroller();
    const line = top + this.stickyOffset;
    for (const item of this.getItems()) {
      const rect = item.getBoundingClientRect();
      const stuck =
        this.stickyHeaders &&
        item.expanded &&
        rect.top < line - 0.5 &&
        rect.bottom > line;
      if (stuck === this.#stuck.has(item.value)) continue;
      if (stuck) {
        this.#stuck.add(item.value);
        item.setAttribute('data-stuck', '');
      } else {
        this.#stuck.delete(item.value);
        item.removeAttribute('data-stuck');
      }
      item.closest('.section-block')?.toggleAttribute(
        'data-item-stuck',
        this.getItems().some(
          (other) =>
            other.hasAttribute('data-stuck') &&
            other.closest('.section-block') === item.closest('.section-block'),
        ),
      );
      this.emit('sticky-change', { itemId: item.value, stuck });
    }
  };
  /** Scrolls an opened item into view; returns the applied delta in px. */
  async #scrollOpened(item: WarAccordionItem, force = false): Promise<number> {
    await item.updateComplete;
    const view = this.ownerDocument.defaultView;
    if (!view) return 0;
    const top =
      this.scrollOffset +
      (this.stickySections
        ? parseFloat(
            this.style.getPropertyValue('--war-accordion-section-height'),
          ) || 0
        : 0);
    const rect = item.getBoundingClientRect();
    const heading =
      item.shadowRoot?.querySelector('.heading')?.getBoundingClientRect() ??
      rect;
    const height = view.innerHeight;
    const always = force || this.scrollIntoViewOnOpen === 'always';
    const panelFits =
      this.scrollBlock === 'panel' && rect.height <= height - top;
    const start = rect.top - top;
    const bottom = (panelFits ? rect.bottom : heading.bottom) - height;
    const needed = start < 0 || bottom > 0;
    if (!always && !needed) return 0;
    let delta = start;
    if (this.scrollBlock === 'nearest' || panelFits)
      delta =
        start < 0
          ? start
          : bottom > 0
            ? Math.min(bottom, start)
            : always
              ? 0
              : 0;
    if (delta === 0) return 0;
    const reduced = view.matchMedia?.(
      '(prefers-reduced-motion: reduce)',
    ).matches;
    view.scrollBy({
      top: delta,
      behavior: reduced ? 'auto' : this.scrollBehavior,
    });
    return delta;
  }
  #syncSticky(changed: PropertyValues): void {
    if (
      !changed.has('stickyHeaders') &&
      !changed.has('stickyContainer') &&
      !changed.has('stickyOffset')
    )
      return;
    this.#stickyTarget?.removeEventListener('scroll', this.#onStickyScroll);
    this.#stickyTarget = undefined;
    for (const item of this.getItems()) {
      item.sticky = this.stickyHeaders;
      item.style.setProperty(
        '--war-accordion-sticky-offset',
        this.#itemOffset(),
      );
    }
    if (!this.stickyHeaders) {
      this.#updateStuck();
      return;
    }
    this.#stickyTarget = this.#stickyScroller().target;
    this.#stickyTarget.addEventListener('scroll', this.#onStickyScroll, {
      passive: true,
    });
    this.#updateStuck();
  }
  #onStickyScroll = (): void => {
    cancelAnimationFrame(this.#stickyFrame);
    this.#stickyFrame = requestAnimationFrame(this.#updateStuck);
  };
  protected override updated(changed: PropertyValues): void {
    this.#upgradeDetails();
    this.#syncSticky(changed);
    this.#syncTestIds();
    if (changed.has('idSeed') && this.idSeed)
      this.idPrefix = `war-accordion-${this.idSeed}`;
    this.#syncSections(changed);
    if (this.focusMode === 'roving' && !this.arrowNavigation) {
      devWarn(
        'war-accordion-list',
        'Roving focus requires arrowNavigation; enabling it.',
      );
      this.arrowNavigation = true;
    }
    if (
      [
        'items',
        'sortBy',
        'sortDirection',
        'sortLocale',
        'locale',
        'sortCollatorOptions',
        'sortCompare',
      ].some((key) => changed.has(key)) &&
      (this.sortBy || this.sortCompare)
    ) {
      const detail = {
        field: this.sortBy,
        direction: this.sortDirection,
        locale: accordionCollator(
          this.sortLocale || this.locale || 'en',
          this.sortCollatorOptions,
        ).resolvedOptions().locale,
      };
      this.emit('sort', detail);
      this.dispatchEvent(
        new CustomEvent('sort', { detail, bubbles: true, composed: true }),
      );
    }
    this.#motion();
    if (
      changed.get('expandMode') === 'multiple' &&
      this.expandMode === 'single' &&
      !this.expanded
    )
      this.#reconcileMode();
    if (changed.has('items') && this.items)
      this.emit('items-change', { items: this.items });
    if (changed.has('searchQuery') && changed.get('searchQuery') !== undefined)
      this.emit('search-change', { query: this.searchQuery });
    if (changed.has('filterPredicate')) this.#force = 'predicate';
    this.#sync();
    this.#runFilter();
    this.#observePanels();
    this.#measureVirtual();
    if (!this.#hydrated) {
      this.#hydrated = true;
      this.emit('hydrated', {});
    }
    if (this.#restoreFocus) {
      const key = this.#restoreFocus;
      this.#restoreFocus = undefined;
      const items = this.getItems();
      const target =
        items.find((item) => item.value === key) ??
        (this.focusOnRemove === 'container'
          ? undefined
          : items[
              Math.min(
                items.length - 1,
                Math.max(
                  0,
                  this.focusedIndex -
                    (this.focusOnRemove === 'previous' ? 1 : 0),
                ),
              )
            ]);
      if (target) void target.updateComplete.then(() => target.focus());
      else {
        this.tabIndex = -1;
        this.focus();
      }
    }
    if (changed.has('deferMount') || changed.has('deferMountTimeout'))
      void this.updateComplete.then(() => this.#scheduleMounts());
  }

  override render() {
    const all = this.#sorted ? this.#sortCache : (this.items ?? []);
    if (this.virtualize)
      for (const item of this.getItems()) {
        if (item.expanded) this.#virtualOpen.add(item.value);
        else this.#virtualOpen.delete(item.value);
      }
    const range = this.#range();
    const indices = this.virtualize
      ? Array.from(
          { length: range.end - range.start },
          (_, i) => i + range.start,
        )
      : Array.from({ length: all.length }, (_, i) => i);
    if (
      this.virtualize &&
      this.focusedIndex >= 0 &&
      this.focusedIndex < all.length &&
      !indices.includes(this.focusedIndex)
    )
      indices.push(this.focusedIndex);
    const data = indices.flatMap((index) =>
      all[index] ? [{ entry: all[index], index }] : [],
    );
    const units = this.#units(data);
    const rules = this.virtualize
      ? `.virtual-viewport{height:${Math.max(1, this.viewportHeight)}px;overflow:auto;position:relative}.virtual-space{height:${this.#offset(all.length)}px;position:relative}.virtual-space>war-accordion-item{position:absolute;inset-inline:0}` +
        data
          .map(
            ({ index }) =>
              `.virtual-space>[data-index="${index}"]{top:${this.#offset(index)}px;min-height:${Math.max(1, this.estimatedItemHeight || this.itemHeight)}px}`,
          )
          .join('')
      : '';
    const messages = this.localizedMessages;
    return html`${this.theme ? unsafeHTML(`<style>${this.#themeCSS()}</style>`) : nothing}${this.#bulkControls()}
      <div
        class="sr-only"
        lang=${this.locale || 'en'}
        aria-live="polite"
        aria-atomic="true"
      >
        ${this.stateAnnouncement}
      </div>
      ${this.#renderSearch()}${this.#bulkBar()}${this.#toc()}<slot
        @slotchange=${this.#slotChange}
      ></slot>
      ${unsafeHTML(`<style>${rules}</style>`)}
      <div
        class=${this.virtualize ? 'virtual-viewport' : 'items'}
        dir=${ifDefined(this.dir || this.ssrDirHint)}
        role="group"
        aria-orientation=${this.orientation}
        lang=${this.locale || 'en'}
        @scroll=${this.#virtualScroll}
      >
        <div class=${this.virtualize ? 'virtual-space' : 'item-list'}>
          ${
            this.#grouped()
              ? this.#blocks(units, all)
              : repeat(
                  units,
                  (unit) => this.#unitKey(unit),
                  (unit) => this.#renderUnit(unit, all),
                )
          }
        </div>
      </div>
      ${
        this.loading
          ? html`<div class="skeletons" role="status" aria-busy="true">
              <span
                class="sr-only"
                lang=${this.resolveMessage('loading').locale}
                >${messages.loading}</span
              >
              ${Array.from(
                { length: this.skeletonCount },
                () => html`<div class="skeleton" aria-hidden="true"></div>`,
              )}
            </div>`
          : nothing
      }
      ${
        this.count === 0
          ? html`<div class="empty" lang=${this.resolveMessage('empty').locale}>
              <slot name="empty"
                >${this.emptyText === 'No items' ? messages.empty : this.emptyText}</slot
              >
            </div>`
          : nothing
      }`;
  }
}

void WarAccordionItem;
defineWarElement('accordion-list', WarAccordion);
