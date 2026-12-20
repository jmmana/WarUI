import { type TransferFieldNames, type TransferKey, type TransferKeyEquality } from './transfer-model.js';
import { type TransferSelection } from './transfer-list-data-types.js';
import { type TransferBucket } from './transfer-list-api-types.js';
import { type PropertyDeclarations } from 'lit';
import { TransferListLoadingProperties } from './transfer-list-props-loading.js';

/** Declares the items, value, selection and form-field properties of the transfer list. */
export class TransferListValueProperties extends TransferListLoadingProperties {
  static override properties: PropertyDeclarations = {
    items: { attribute: false },
    fieldNames: { attribute: false },
    getItemKey: { attribute: false },
    getItemLabel: { attribute: false },
    keyEquality: { attribute: 'key-equality' },
    sourceTitle: { attribute: 'source-title' },
    targetTitle: { attribute: 'target-title' },
    value: { attribute: false },
    defaultValue: { attribute: false },
    selectedKeys: { attribute: false },
    defaultSelectedKeys: { attribute: false },
    valueFormat: { attribute: 'value-format' },
    targetOrder: { attribute: 'target-order' },
    insertPosition: { attribute: 'insert-position' },
    missingKeyPolicy: { attribute: 'missing-key-policy' },
    renderMissingItem: { attribute: false },
    loading: { type: Boolean, reflect: true },
    targets: { attribute: false },
    membership: { attribute: false },
    sourceRetainsItems: { type: Boolean, attribute: 'source-retains-items' },
    name: { reflect: true },
    required: { type: Boolean, reflect: true },
    disabled: { type: Boolean, reflect: true },
    selectionMode: { attribute: 'selection-mode' },
    selectOnRowClick: { type: Boolean, attribute: 'select-on-row-click' },
    rowClickBehavior: { attribute: 'row-click-behavior' },
    rangeSelection: { type: Boolean, attribute: 'range-selection' },
    showCheckboxes: { type: Boolean, attribute: 'show-checkboxes' },
    showSelectAll: { type: Boolean, attribute: 'show-select-all' },
    showSelectionCount: { type: Boolean, attribute: 'show-selection-count' },
    selectAllScope: { attribute: 'select-all-scope' },
    clearSelectionAfterMove: {
      type: Boolean,
      attribute: 'clear-selection-after-move',
    },
    showMoveAll: { type: Boolean, attribute: 'show-move-all' },
    showMoveFiltered: { type: Boolean, attribute: 'show-move-filtered' },
    filterText: { attribute: false },
    onFocusChange: { attribute: false },
  };

  declare items: readonly unknown[];

  declare fieldNames: TransferFieldNames | undefined;

  declare getItemKey: ((item: unknown) => TransferKey) | undefined;

  declare getItemLabel: ((item: unknown) => string) | undefined;

  declare keyEquality: TransferKeyEquality;

  declare sourceTitle: string | undefined;

  declare targetTitle: string | undefined;

  declare value: unknown;

  declare defaultValue: unknown;

  declare selectedKeys: TransferSelection | undefined;

  declare defaultSelectedKeys: TransferSelection | undefined;

  declare valueFormat: 'keys' | 'items';

  declare targetOrder: 'append' | 'prepend' | 'source';

  declare insertPosition: 'start' | 'end' | undefined;

  declare missingKeyPolicy: 'retain' | 'prune';

  declare renderMissingItem: ((key: TransferKey) => string) | undefined;

  declare loading: boolean;

  declare targets: readonly TransferBucket[] | undefined;

  declare membership: 'exclusive' | 'shared';

  declare sourceRetainsItems: boolean | undefined;

  declare name: string;

  declare required: boolean;

  declare disabled: boolean;

  declare selectionMode: 'multiple' | 'single';

  declare selectOnRowClick: boolean;

  declare rowClickBehavior: 'toggle' | 'replace';

  declare rangeSelection: boolean;

  declare showCheckboxes: boolean;

  declare showSelectAll: boolean;

  declare showSelectionCount: boolean;

  declare selectAllScope: 'all' | 'filtered';

  declare clearSelectionAfterMove: boolean;

  declare showMoveAll: boolean;

  declare showMoveFiltered: boolean;

  declare filterText: string | Record<string, string> | undefined;

  declare onFocusChange: ((key: TransferKey) => void) | undefined;

  constructor() {
    super();
    this.items = [];
    this.keyEquality = 'strict';
    this.valueFormat = 'keys';
    this.targetOrder = 'append';
    this.missingKeyPolicy = 'retain';
    this.loading = false;
    this.membership = 'exclusive';
    this.name = '';
    this.required = false;
    this.disabled = false;
    this.selectionMode = 'multiple';
    this.selectOnRowClick = true;
    this.rowClickBehavior = 'toggle';
    this.rangeSelection = true;
    this.showCheckboxes = true;
    this.showSelectAll = true;
    this.showSelectionCount = true;
    this.selectAllScope = 'filtered';
    this.clearSelectionAfterMove = true;
  }
}
