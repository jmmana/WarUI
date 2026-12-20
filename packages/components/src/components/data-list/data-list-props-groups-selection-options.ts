import type { PropertyDeclarations } from 'lit';
import { DataListPropsLocaleValidationDrag } from './data-list-props-locale-validation-drag.js';
import type { WarDataListGroupHeaderContext } from './data-list-types.js';
import type { WarDataListGroup } from './grouping.js';
import type { WarDataListActivationMode,WarDataListBeforeSelectionChange,WarDataListContextMenuSelects,WarDataListItem,WarDataListItemHrefType,WarDataListKey,WarDataListPruneMissing,WarDataListSelectAllScope,WarDataListSelectionBehavior,WarDataListTemplateResult } from './types.js';

export class DataListPropsGroupsSelectionOptions extends DataListPropsLocaleValidationDrag {
  static override properties: PropertyDeclarations = {
    collapsibleGroups: { type: Boolean, attribute: 'collapsible-groups' },
    groupInitialCollapse: { attribute: false },
    showGroupCount: { type: Boolean, attribute: 'show-group-count' },
    groupSummary: { attribute: false },
    indexBar: { type: Boolean, attribute: 'index-bar' },
    indexAlphabet: { attribute: false },
    groupLocale: { attribute: 'group-locale' },
    groupCollation: { attribute: false },
    treeChildren: { attribute: false },
    treeParentField: { attribute: 'tree-parent-field' },
    treeHasChildren: { attribute: false },
    treeLoadChildren: { attribute: false },
    treeMaxDepth: { type: Number, attribute: 'tree-max-depth' },
    defaultExpandLevel: { type: Number, attribute: 'default-expand-level' },
    detailTemplate: { attribute: false },
    groupSelection: { type: Boolean, attribute: 'group-selection' },
    treeFilterKeepDescendants: {
      type: Boolean,
      attribute: 'tree-filter-keep-descendants',
    },
    groupingPersistKey: { attribute: 'grouping-persist-key' },
    defaultSelectedKeys: { attribute: false },
    selectionControlled: { type: Boolean, attribute: 'selection-controlled' },
    allowDeselect: { type: Boolean, attribute: 'allow-deselect' },
    additiveModifier: { attribute: 'additive-modifier' },
    selectionBehavior: { attribute: 'selection-behavior' },
    autoToggleOnTouch: { type: Boolean, attribute: 'auto-toggle-on-touch' },
    rangeSelection: { type: Boolean, attribute: 'range-selection' },
    checkboxSelection: { type: Boolean, attribute: 'checkbox-selection' },
    checkboxPosition: { attribute: 'checkbox-position' },
    checkboxPlaceholder: { type: Boolean, attribute: 'checkbox-placeholder' },
    bodyClickSelects: { type: Boolean, attribute: 'body-click-selects' },
    renderCheckbox: { attribute: false },
    disabledKeys: { attribute: false },
    isItemDisabled: { attribute: false },
    disabledFocusable: { type: Boolean, attribute: 'disabled-focusable' },
    isItemSelectable: { attribute: false },
    preserveSelectionOnDataChange: {
      type: Boolean,
      attribute: 'preserve-selection-on-data-change',
    },
    pruneMissingKeys: { attribute: 'prune-missing-keys' },
    selectAllScope: { attribute: 'select-all-scope' },
    showSelectAllCheckbox: {
      type: Boolean,
      attribute: 'show-select-all-checkbox',
    },
    selectAllLabel: { attribute: 'select-all-label' },
    selectionModel: { attribute: 'selection-model' },
    totalCount: { type: Number, attribute: 'total-count' },
    page: { type: Number },
    maxSelection: { type: Number, attribute: 'max-selection' },
    minSelection: { type: Number, attribute: 'min-selection' },
    beforeSelectionChange: { attribute: false },
    doubleClickSelects: { type: Boolean, attribute: 'double-click-selects' },
    clickTargetFilter: { attribute: false },
    activationMode: { attribute: 'activation-mode' },
    itemHref: { attribute: false },
    activateOnEnter: { type: Boolean, attribute: 'activate-on-enter' },
    longPressDelay: { type: Number, attribute: 'long-press-delay' },
    longPressEntersSelection: {
      type: Boolean,
      attribute: 'long-press-enters-selection',
    },
    contextMenuSelects: { attribute: 'context-menu-selects' },
    renderContextMenu: { attribute: false },
    disableNativeContextMenu: {
      type: Boolean,
      attribute: 'disable-native-context-menu',
    },
    typeahead: { type: Boolean },
    keyboardSelectAll: { type: Boolean, attribute: 'keyboard-select-all' },
    selectionBarPosition: { attribute: 'selection-bar-position' },
  };

  declare collapsibleGroups: boolean;

  declare groupInitialCollapse?:
    'none' | 'all' | 'except-first' | ((group: WarDataListGroup) => boolean);

  declare showGroupCount: boolean;

  declare groupSummary?: (
    context: WarDataListGroupHeaderContext & { items: unknown[] },
  ) => WarDataListTemplateResult | string;

  declare indexBar: boolean;

  declare indexAlphabet?: string[];

  declare groupLocale?: string;

  declare groupCollation?: Intl.CollatorOptions;

  /** Nested-children accessor (field name or function) that turns the list into a tree. */
  declare treeChildren?: string | ((item: unknown) => unknown[] | undefined);

  declare treeParentField?: string;

  declare treeHasChildren?: (item: unknown) => boolean;

  declare treeLoadChildren?: (
    item: unknown,
    context: { page: number; signal: AbortSignal },
  ) => Promise<unknown[] | { items: unknown[]; hasMore?: boolean }>;

  declare treeMaxDepth: number;

  declare defaultExpandLevel: number;

  declare detailTemplate?: (
    item: unknown,
    context: { key: WarDataListKey; index: number },
  ) => WarDataListTemplateResult | string;

  declare groupSelection: boolean;

  declare treeFilterKeepDescendants: boolean;

  declare groupingPersistKey?: string;

  declare defaultSelectedKeys?: WarDataListKey[];

  declare selectionControlled: boolean;

  declare allowDeselect: boolean;

  declare additiveModifier: 'auto' | 'ctrl' | 'meta';

  declare selectionBehavior: WarDataListSelectionBehavior;

  declare autoToggleOnTouch: boolean;

  declare rangeSelection: boolean;

  declare checkboxSelection: boolean;

  declare checkboxPosition: 'start' | 'end';

  declare checkboxPlaceholder: boolean;

  declare bodyClickSelects: boolean;

  declare renderCheckbox?: (
    item: WarDataListItem,
    selected: boolean,
  ) => WarDataListTemplateResult | string;

  declare disabledKeys?: WarDataListKey[];

  declare isItemDisabled?: (item: WarDataListItem) => boolean;

  declare disabledFocusable: boolean;

  declare isItemSelectable?: (item: WarDataListItem) => boolean;

  declare preserveSelectionOnDataChange: boolean;

  declare pruneMissingKeys: WarDataListPruneMissing;

  declare selectAllScope: WarDataListSelectAllScope;

  declare showSelectAllCheckbox: boolean;

  declare selectAllLabel: string;

  declare selectionModel: 'include' | 'exclude';

  declare totalCount?: number;

  declare page?: number;

  declare maxSelection: number;

  declare minSelection: number;

  declare beforeSelectionChange?: WarDataListBeforeSelectionChange;

  declare doubleClickSelects: boolean;

  declare clickTargetFilter?: (target: EventTarget | null) => boolean;

  declare activationMode: WarDataListActivationMode;

  declare itemHref?: WarDataListItemHrefType;

  declare activateOnEnter: boolean;

  declare longPressDelay: number;

  declare longPressEntersSelection: boolean;

  declare contextMenuSelects: WarDataListContextMenuSelects;

  declare renderContextMenu?: (context: {
    item: WarDataListItem;
    key: WarDataListKey;
    targetKeys: WarDataListKey[];
    close: () => void;
  }) => WarDataListTemplateResult | string;

  declare disableNativeContextMenu: boolean;

  declare typeahead: boolean;

  declare keyboardSelectAll: boolean;

  declare selectionBarPosition: 'top' | 'bottom' | 'sticky';

  constructor() {
    super();
    this.collapsibleGroups = false;
    this.showGroupCount = false;
    this.indexBar = false;
    this.treeMaxDepth = 32;
    this.defaultExpandLevel = 0;
    this.groupSelection = false;
    this.treeFilterKeepDescendants = false;
    this.selectionControlled = false;
    this.allowDeselect = false;
    this.additiveModifier = 'auto';
    this.selectionBehavior = 'replace';
    this.autoToggleOnTouch = true;
    this.rangeSelection = true;
    this.checkboxSelection = false;
    this.checkboxPosition = 'start';
    this.checkboxPlaceholder = false;
    this.bodyClickSelects = true;
    this.disabledFocusable = false;
    this.preserveSelectionOnDataChange = true;
    this.pruneMissingKeys = 'never';
    this.selectAllScope = 'page';
    this.showSelectAllCheckbox = false;
    this.selectAllLabel = 'Select all';
    this.selectionModel = 'include';
    this.maxSelection = 0;
    this.minSelection = 0;
    this.doubleClickSelects = false;
    this.activationMode = 'none';
    this.activateOnEnter = true;
    this.longPressDelay = 500;
    this.longPressEntersSelection = true;
    this.contextMenuSelects = 'auto';
    this.disableNativeContextMenu = true;
    this.typeahead = true;
    this.keyboardSelectAll = true;
    this.selectionBarPosition = 'top';
  }
}
