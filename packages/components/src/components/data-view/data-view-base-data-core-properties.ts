import type { PropertyDeclarations } from 'lit';
import { getDataViewHost } from './data-view-host.js';
import type { WarDataViewKeyFn, WarDataViewColumn, WarDataViewItemTemplate, WarDataViewKey, WarDataViewFilter, WarDataViewCompare, WarDataViewEmptyContext, WarDataViewTemplateResult, WarDataViewTemplate, WarDataViewErrorTemplate, WarDataViewSeparatorTemplate, WarDataViewGroupBy, WarDataViewGroupHeaderTemplate, WarDataViewFormatting } from './types.js';
import type { WarDataViewGroupInfo, WarDataViewGroupOptions } from './grouping.js';
import type { WarDataViewVirtualization } from './virtualengine.js';
import type { WarDataViewKeyboardNavigation } from './virtualkeys.js';
import type { WarDataViewScrollRestoration } from './scrollrestore.js';
import type { WarDataViewSelectionOptions } from './selection.js';
import type { WarDataViewEditing } from './edit.js';
import type { WarDataViewA11y } from './a11ynames.js';
import type { WarDataViewTheme } from './themetokens.js';
import type { WarDataViewStateOptions } from './state.js';

import { html } from 'lit';
import { WarElement } from '../../base/war-element.js';
import { getDefaultItem } from './data-view-flip-media-hooks.js';

/** Declares the first group of properties of the data component: DataViewDataCorePropertiesBase. */
export class DataViewDataCorePropertiesBase extends WarElement {
  static override properties: PropertyDeclarations = {
    keyField: { type: String },
    keyFn: { attribute: false },
    columns: { attribute: false },
    itemTemplate: { attribute: false },
    selectedKeys: { attribute: false },
    filter: { attribute: false },
    compare: { attribute: false },
    autoLoad: { type: Boolean, attribute: 'auto-load' },
    emptyTemplate: { attribute: false },
    noResultsTemplate: { attribute: false },
    loadingTemplate: { attribute: false },
    skeletonTemplate: { attribute: false },
    layoutSkeletonTemplates: { attribute: false },
    skeletonCount: { attribute: 'skeleton-count' },
    skeletonAnimation: { attribute: 'skeleton-animation', reflect: true },
    loadingDelay: { type: Number, attribute: 'loading-delay' },
    errorTemplate: { attribute: false },
    refreshIndicator: { attribute: false },
    keepDataOnError: { type: Boolean },
    separatorTemplate: { attribute: false },
    showSeparators: { type: Boolean, attribute: 'show-separators' },
    groupBy: { attribute: 'group-by' },
    groupHeaderTemplate: { attribute: false },
    groupHeaderLabel: { attribute: false },
    groupKeyEquals: { attribute: false },
    maxGroupDepth: { type: Number, attribute: 'max-group-depth' },
    groupIndent: { type: Number, attribute: 'group-indent' },
    groupOptions: { attribute: false },
    virtualization: { attribute: false },
    keyboardNavigation: { attribute: false },
    scrollRestoration: { attribute: false },
    selectionOptions: { attribute: false },
    editing: { attribute: false },
    reorderable: { type: Boolean },
    a11y: { attribute: false },
    a11yRole: { attribute: 'a11y-role' },
    messages: { attribute: false },
    formatting: { attribute: false },
    theme: { attribute: false },
    stateOptions: { attribute: false },
  };
  declare keyField: string;

  declare keyFn?: WarDataViewKeyFn;

  declare columns: WarDataViewColumn[];

  declare itemTemplate: WarDataViewItemTemplate;

  declare selectedKeys: WarDataViewKey[];

  declare filter?: WarDataViewFilter;

  declare compare?: WarDataViewCompare;

  declare autoLoad: boolean;

  declare emptyTemplate: (
    context: WarDataViewEmptyContext,
  ) => WarDataViewTemplateResult;

  declare noResultsTemplate?: (
    context: WarDataViewEmptyContext,
  ) => WarDataViewTemplateResult;

  declare loadingTemplate: WarDataViewTemplate;

  declare skeletonTemplate?: (index: number) => WarDataViewTemplateResult;

  declare layoutSkeletonTemplates?: Record<
    string,
    (index: number) => WarDataViewTemplateResult
  >;

  declare skeletonCount: 'auto' | number;

  declare skeletonAnimation: 'pulse' | 'wave' | 'none';

  declare loadingDelay: number;

  declare errorTemplate?: WarDataViewErrorTemplate;

  declare refreshIndicator: WarDataViewTemplate;

  declare keepDataOnError: boolean;

  declare separatorTemplate?: WarDataViewSeparatorTemplate;

  declare showSeparators: boolean;

  declare groupBy?: WarDataViewGroupBy;

  declare groupHeaderTemplate?: WarDataViewGroupHeaderTemplate;

  declare groupHeaderLabel?: (
    key: string,
    group: WarDataViewGroupInfo,
  ) => string;

  declare groupKeyEquals?: (a: unknown, b: unknown) => boolean;

  declare maxGroupDepth?: number;

  declare groupIndent: number;

  declare groupOptions?: WarDataViewGroupOptions;

  declare virtualization?: WarDataViewVirtualization;

  declare keyboardNavigation?: WarDataViewKeyboardNavigation;

  declare scrollRestoration?: WarDataViewScrollRestoration;

  declare selectionOptions?: WarDataViewSelectionOptions;

  declare editing?: WarDataViewEditing;

  declare reorderable?: boolean;

  declare a11y?: WarDataViewA11y;

  declare a11yRole?: 'auto' | 'list' | 'listbox' | 'grid';

  declare messages?: Record<string, string>;

  declare formatting?: WarDataViewFormatting;

  declare theme?: WarDataViewTheme;

  declare stateOptions?: WarDataViewStateOptions;
  constructor() {
    super();
    this.keyField = '';
    this.columns = [];
    this.itemTemplate = (item) => getDefaultItem(getDataViewHost(this), item);
    this.selectedKeys = [];
    this.autoLoad = true;
    this.loadingTemplate = () => html`Loading`;
    this.refreshIndicator = () => html`Refreshing`;
    this.keepDataOnError = false;
    this.showSeparators = true;
    this.groupIndent = 16;
    this.skeletonCount = 'auto';
    this.skeletonAnimation = 'pulse';
    this.loadingDelay = 0;
  }
}
