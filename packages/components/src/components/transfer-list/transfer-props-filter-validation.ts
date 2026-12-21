import { type PropertyDeclarations } from 'lit';

import { type TransferEntry, type TransferKey } from './transfer-model.js';

import { type TransferRange, type TransferSortKey } from './transfer-search.js';

import {
  type WarTransferListTemplateResult,
  type TransferDirection,
  type TransferCustomButton,
  type TransferValidator,
  type TransferAsyncValidator,
  type TransferFilterState,
} from './transfer-types.js';

import {
  type TransferChip,
  type TransferProvider,
  type TransferFilterContext,
} from './transfer-data-types.js';

import { TransferStateA11yProps } from './transfer-props-state-a11y.js';

/** Sorting, filter, button, limit and validation properties of the transfer list. */
export abstract class TransferFilterValidationProps extends TransferStateA11yProps {
  static override properties: PropertyDeclarations = {
    sortDirection: { attribute: 'sort-direction' },
    sortKeys: { attribute: false },
    sortComparator: { attribute: false },
    nullsPosition: { attribute: 'nulls-position' },
    sortLocale: { attribute: 'sort-locale' },
    sortCollation: { attribute: false },
    keepSourceOrder: { type: Boolean, attribute: 'keep-source-order' },
    orderKey: { attribute: false },
    filterPredicate: { attribute: false },
    filterPredicateMode: { attribute: 'filter-predicate-mode' },
    filterChips: { attribute: false },
    highlightMatches: { type: Boolean, attribute: 'highlight-matches' },
    highlightClass: { attribute: 'highlight-class' },
    renderHighlight: { attribute: false },
    preserveHiddenSelection: {
      type: Boolean,
      attribute: 'preserve-hidden-selection',
    },
    transferScope: { attribute: 'transfer-scope' },
    hiddenSelectionNotice: {
      type: Boolean,
      attribute: 'hidden-selection-notice',
    },
    onTransferIntoFiltered: { attribute: 'on-transfer-into-filtered' },
    pinnedDuration: { type: Number, attribute: 'pinned-duration' },
    filterState: { attribute: false },
    defaultFilterState: { attribute: false },
    filterMode: { attribute: 'filter-mode' },
    dataProvider: { attribute: false },
    noResultsTemplate: { attribute: false },
    emptyTemplate: { attribute: false },
    noResultsActions: { attribute: false },
    onSearchChange: { attribute: false },
    onSearchInput: { attribute: false },
    onSearchClear: { attribute: false },
    onCountChange: { attribute: false },
    onSortChange: { attribute: false },
    onChipFilterChange: { attribute: false },
    onFilterStateChange: { attribute: false },
    onTransferFeedback: { attribute: false },
    transferOnDoubleClick: {
      type: Boolean,
      attribute: 'transfer-on-double-click',
    },
    doubleClickScope: { attribute: 'double-click-scope' },
    keyboardShortcuts: { type: Boolean, attribute: 'keyboard-shortcuts' },
    transferOnEnter: { type: Boolean, attribute: 'transfer-on-enter' },
    transferDirection: { attribute: 'transfer-direction' },
    showItemRemove: { type: Boolean, attribute: 'show-item-remove' },
    buttons: { attribute: false },
    buttonLabels: { attribute: false },
    showButtonTooltips: { type: Boolean, attribute: 'show-button-tooltips' },
    buttonPosition: { attribute: 'button-position', reflect: true },
    orientation: { reflect: true },
    disabledReasonField: { attribute: 'disabled-reason-field' },
    disabledField: { attribute: 'disabled-field' },
    lockedField: { attribute: 'locked-field' },
    lockedReasonField: { attribute: 'locked-reason-field' },
    isItemDisabled: { attribute: false },
    isItemLocked: { attribute: false },
    lockedSelectable: { type: Boolean, attribute: 'locked-selectable' },
    maxTargetItems: { type: Number, attribute: 'max-target-items' },
    minTargetItems: { type: Number, attribute: 'min-target-items' },
    serializeMode: { attribute: 'serialize-mode' },
    delimiter: {},
    valueKey: { attribute: 'value-key' },
    serializer: { attribute: false },
    minItems: { type: Number, attribute: 'min-items' },
    maxItems: { type: Number, attribute: 'max-items' },
    maxBehavior: { attribute: 'max-behavior' },
    showErrors: { type: Boolean, attribute: 'show-errors' },
    errorPlacement: { attribute: 'error-placement' },
    errorTemplate: { attribute: false },
    validators: { attribute: false },
    asyncValidators: { attribute: false },
    asyncDebounce: { type: Number, attribute: 'async-debounce' },
  };

  declare sortDirection: 'asc' | 'desc';
  declare sortKeys: readonly TransferSortKey[] | undefined;
  declare sortComparator:
    ((a: TransferEntry, b: TransferEntry) => number) | undefined;
  declare nullsPosition: 'first' | 'last';
  declare sortLocale: string | undefined;
  declare sortCollation: Intl.CollatorOptions | undefined;
  declare keepSourceOrder: boolean;
  declare orderKey: string | ((item: unknown) => unknown) | undefined;
  declare filterPredicate:
    | ((item: unknown, query: string, ctx: TransferFilterContext) => boolean)
    | undefined;
  declare filterPredicateMode: 'replace' | 'and' | 'or';
  declare filterChips: readonly TransferChip[] | undefined;
  declare highlightMatches: boolean;
  declare highlightClass: string;
  declare renderHighlight:
    | ((
        text: string,
        ranges: TransferRange[],
      ) => WarTransferListTemplateResult | string)
    | undefined;
  declare preserveHiddenSelection: boolean | undefined;
  declare transferScope: 'visibleSelected' | 'allSelected' | undefined;
  declare hiddenSelectionNotice: boolean | undefined;
  declare onTransferIntoFiltered: 'hide' | 'pinVisible' | 'clearFilter';
  declare pinnedDuration: number;
  declare filterState: TransferFilterState | undefined;
  declare defaultFilterState: TransferFilterState | undefined;
  declare filterMode: 'client' | 'server';
  declare dataProvider: TransferProvider | undefined;
  declare noResultsTemplate:
    | ((ctx: Record<string, unknown>) => WarTransferListTemplateResult | string)
    | undefined;
  declare emptyTemplate:
    | ((ctx: Record<string, unknown>) => WarTransferListTemplateResult | string)
    | undefined;
  declare noResultsActions: readonly string[] | undefined;
  declare onSearchChange:
    ((detail: Record<string, unknown>) => void) | undefined;
  declare onSearchInput:
    ((detail: Record<string, unknown>) => void) | undefined;
  declare onSearchClear:
    ((detail: Record<string, unknown>) => void) | undefined;
  declare onCountChange:
    ((detail: Record<string, unknown>) => void) | undefined;
  declare onSortChange: ((detail: Record<string, unknown>) => void) | undefined;
  declare onChipFilterChange:
    ((detail: Record<string, unknown>) => void) | undefined;
  declare onFilterStateChange:
    ((state: TransferFilterState) => void) | undefined;
  declare onTransferFeedback:
    ((detail: Record<string, unknown>) => void) | undefined;
  declare transferOnDoubleClick: boolean;
  declare doubleClickScope: 'item' | 'selection';
  declare keyboardShortcuts: boolean;
  declare transferOnEnter: boolean;
  declare transferDirection: 'both' | TransferDirection;
  declare showItemRemove: boolean;
  declare buttons: ReadonlyArray<string | TransferCustomButton> | undefined;
  declare buttonLabels: Record<string, string> | undefined;
  declare showButtonTooltips: boolean;
  declare buttonPosition: 'center' | 'top' | 'bottom';
  declare orientation: 'horizontal' | 'vertical';
  declare disabledField: string;
  declare disabledReasonField: string;
  declare lockedField: string;
  declare lockedReasonField: string;
  declare isItemDisabled: ((item: unknown) => boolean) | undefined;
  declare isItemLocked: ((item: unknown) => boolean) | undefined;
  declare lockedSelectable: boolean;
  declare maxTargetItems: number | undefined;
  declare minTargetItems: number | undefined;
  declare serializeMode: 'repeat' | 'delimited' | 'json';
  declare delimiter: string;
  declare valueKey: string | undefined;
  declare serializer:
    | ((
        keys: TransferKey[],
        ctx: { name: string; list: string },
      ) => Array<[string, string]>)
    | undefined;
  declare minItems: number | undefined;
  declare maxItems: number | undefined;
  declare maxBehavior: 'block' | 'allow';
  declare showErrors: boolean;
  declare errorPlacement: 'top' | 'bottom';
  declare errorTemplate:
    | ((e: {
        type: string;
        message: string;
      }) => WarTransferListTemplateResult | string)
    | undefined;
  declare validators: readonly TransferValidator[] | undefined;
  declare asyncValidators: readonly TransferAsyncValidator[] | undefined;
  declare asyncDebounce: number;

  constructor() {
    super();
    this.transferOnDoubleClick = true;
    this.doubleClickScope = 'item';
    this.keyboardShortcuts = true;
    this.transferDirection = 'both';
    this.showButtonTooltips = true;
    this.buttonPosition = 'center';
    this.orientation = 'horizontal';
    this.disabledField = 'disabled';
    this.disabledReasonField = 'disabledReason';
    this.lockedField = 'locked';
    this.lockedReasonField = 'lockedReason';
    this.serializeMode = 'repeat';
    this.delimiter = ',';
    this.maxBehavior = 'block';
    this.showErrors = true;
    this.errorPlacement = 'bottom';
    this.asyncDebounce = 0;
    this.sortDirection = 'asc';
    this.nullsPosition = 'last';
    this.filterPredicateMode = 'replace';
    this.highlightClass = 'highlight';
    this.onTransferIntoFiltered = 'hide';
    this.pinnedDuration = 0;
    this.filterMode = 'client';
  }
}
