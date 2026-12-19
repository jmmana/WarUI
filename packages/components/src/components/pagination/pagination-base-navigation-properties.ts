import { onByDefault } from './pagination-constants.js';
import { type WarPaginationClampPolicy, type WarPaginationDisabledStrategy, type WarPaginationRangeInfo } from './pagination-types.js';
import { type PropertyDeclarations } from 'lit';
import { PaginationRenderBase } from './pagination-base-render.js';

/** Declares the page, total, accessibility and announcement properties of the pagination. */
export class PaginationNavigationPropertiesBase extends PaginationRenderBase {
  static override properties: PropertyDeclarations = {
    page: { type: Number, reflect: true },
    pageSize: { type: Number, attribute: 'page-size' },
    totalItems: { type: Number, attribute: 'total-items' },
    totalPages: { type: Number, attribute: 'total-pages' },
    siblingCount: { type: Number, attribute: 'sibling-count' },
    boundaryCount: { type: Number, attribute: 'boundary-count' },
    ellipsisMinGap: { type: Number, attribute: 'ellipsis-min-gap' },
    showPrevButton: { attribute: 'show-prev-button', converter: onByDefault },
    showNextButton: { attribute: 'show-next-button', converter: onByDefault },
    showFirstButton: { type: Boolean, attribute: 'show-first-button' },
    showLastButton: { type: Boolean, attribute: 'show-last-button' },
    clampPolicy: { attribute: 'clamp-policy' },
    emptyPageCount: { type: Number, attribute: 'empty-page-count' },
    hideWhenEmpty: { type: Boolean, attribute: 'hide-when-empty' },
    label: {},
    labelledby: {},
    landmark: { converter: onByDefault },
    currentValue: { attribute: 'current-value' },
    disabled: { type: Boolean, reflect: true },
    disabledStrategy: { attribute: 'disabled-strategy' },
    showInfo: { type: Boolean, attribute: 'show-info' },
    infoPreset: { attribute: 'info-preset' },
    infoTemplate: { attribute: 'info-template' },
    infoPlacement: { attribute: 'info-placement' },
    infoFormatter: { attribute: false },
    itemLabel: { attribute: 'item-label' },
    itemLabelPlural: { attribute: 'item-label-plural' },
    numberFormatOptions: { attribute: false },
    rangeSeparator: { attribute: 'range-separator' },
    numberNotation: { attribute: 'number-notation' },
    compactThreshold: { type: Number, attribute: 'compact-threshold' },
    totalMode: { attribute: 'total-mode' },
    hasMore: { type: Boolean, attribute: 'has-more' },
    unfilteredTotalItems: { type: Number, attribute: 'unfiltered-total-items' },
    selectedCount: { type: Number, attribute: 'selected-count' },
    condenseBelow: { type: Number, attribute: 'condense-below' },
    announceRangeChanges: {
      attribute: 'announce-range-changes',
      converter: onByDefault,
    },
    announcePoliteness: { attribute: 'announce-politeness' },
    announceDebounce: { type: Number, attribute: 'announce-debounce' },
    announceFormatter: { attribute: false },
  };

  /** Current page, starting at 1. */
  declare page: number;

  declare pageSize: number;

  /** Takes precedence over `totalPages`. */
  declare totalItems: number | undefined;

  declare totalPages: number | undefined;

  declare siblingCount: number;

  declare boundaryCount: number;

  declare ellipsisMinGap: number;

  declare showPrevButton: boolean;

  declare showNextButton: boolean;

  declare showFirstButton: boolean;

  declare showLastButton: boolean;

  declare clampPolicy: WarPaginationClampPolicy;

  /** Page count reported for an empty dataset: 0 or 1. */
  declare emptyPageCount: number;

  declare hideWhenEmpty: boolean;

  /** Accessible name of the landmark; localized "Pagination" by default. */
  declare label: string | undefined;

  /** Id of an element, in the same tree, whose text names the landmark. */
  declare labelledby: string | undefined;

  declare landmark: boolean;

  /** Value of `aria-current` on the current page. */
  declare currentValue: string;

  declare disabled: boolean;

  declare disabledStrategy: WarPaginationDisabledStrategy;

  /** Shows the range summary, such as "21–30 of 95". */
  declare showInfo: boolean;

  declare infoPreset: 'range' | 'page' | 'total';

  /** Tokens: {start} {end} {total} {page} {pageCount} {noun}. */
  declare infoTemplate: string | undefined;

  declare infoPlacement: 'start' | 'end' | 'above' | 'below';

  declare infoFormatter: ((info: WarPaginationRangeInfo) => string) | undefined;

  declare itemLabel: string | undefined;

  declare itemLabelPlural: string | undefined;

  declare numberFormatOptions: Intl.NumberFormatOptions | undefined;

  declare rangeSeparator: string;

  declare numberNotation: 'standard' | 'compact';

  declare compactThreshold: number;

  declare totalMode: 'exact' | 'approximate' | 'lower-bound';

  /** With no total, whether another page exists. */
  declare hasMore: boolean | undefined;

  declare unfilteredTotalItems: number | undefined;

  declare selectedCount: number;

  /** Host width in pixels under which the summary is shortened. */
  declare condenseBelow: number;

  declare announceRangeChanges: boolean;

  declare announcePoliteness: 'polite' | 'assertive';

  declare announceDebounce: number;

  declare announceFormatter:
    ((info: WarPaginationRangeInfo) => string) | undefined;

  constructor() {
    super();
    this.page = 1;
    this.pageSize = 10;
    this.siblingCount = 1;
    this.boundaryCount = 1;
    this.ellipsisMinGap = 2;
    this.showPrevButton = true;
    this.showNextButton = true;
    this.showFirstButton = false;
    this.showLastButton = false;
    this.clampPolicy = 'clamp';
    this.emptyPageCount = 0;
    this.hideWhenEmpty = false;
    this.landmark = true;
    this.currentValue = 'page';
    this.disabled = false;
    this.disabledStrategy = 'native';
    this.showInfo = false;
    this.infoPreset = 'range';
    this.infoPlacement = 'start';
    this.rangeSeparator = '–';
    this.numberNotation = 'standard';
    this.compactThreshold = 10000;
    this.totalMode = 'exact';
    this.selectedCount = 0;
    this.condenseBelow = 0;
    this.announceRangeChanges = true;
    this.announcePoliteness = 'polite';
    this.announceDebounce = 0;
  }
}
