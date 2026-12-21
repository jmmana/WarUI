import type { PropertyDeclarations } from 'lit';

import { action } from './combo-box-actions.js';
import type { WarComboBoxColumn, WarComboBoxSourceOptions } from './combo-box-types.js';
import { text } from './combo-box-values.js';
import { ComboBoxMessagesProperties } from './combo-box-base-messages-properties.js';

/** Icon, grouping, loading and layout properties of the combo box. */
export abstract class ComboBoxIconsProperties extends ComboBoxMessagesProperties {
  static override properties: PropertyDeclarations = {
    indentSize: { type: Number, attribute: 'indent-size' },
    cascade: {},
    valueMode: { attribute: 'value-mode' },
    loadChildren: { attribute: false },
    renderCell: { attribute: false },
    pathSeparator: { attribute: 'path-separator' },
    memoizeFilter: { type: Boolean, attribute: 'memoize-filter' },
    filterCacheSize: { type: Number, attribute: 'filter-cache-size' },
    filterDebounceMs: { type: Number, attribute: 'filter-debounce-ms' },
    filterScheduling: { attribute: 'filter-scheduling' },
    renderCounter: { type: Boolean, attribute: 'render-counter' },
    incrementalRendering: { type: Boolean, attribute: 'incremental-rendering' },
    frameBudgetMs: { type: Number, attribute: 'frame-budget-ms' },
    chunkSize: { type: Number, attribute: 'chunk-size' },
    filterWorker: { type: Boolean, attribute: 'filter-worker' },
    workerFactory: { attribute: false },
    autoItemHeight: { type: Boolean, attribute: 'auto-item-height' },
    estimatedItemHeight: { type: Number, attribute: 'estimated-item-height' },
    estimateItemHeight: { attribute: false },
    groupHeaderHeight: { type: Number, attribute: 'group-header-height' },
    sourceOptions: { attribute: false },
    sourceParams: { attribute: false },
    prepareRequest: { attribute: false },
    infiniteScroll: { type: Boolean, attribute: 'infinite-scroll' },
    loadMoreText: { attribute: 'load-more-text' },
    resolveLabels: { attribute: false },
    keyBindings: { attribute: false },
  };

  declare indentSize: number;
  /** In a multiple tree, picking a parent picks its descendants (`down`) and shows mixed parents (`both`). */
    declare cascade: 'none' | 'down' | 'both';
  declare valueMode: 'leaves' | 'parents' | 'all';
  declare loadChildren:
      | ((item: unknown, signal: AbortSignal) => Promise<readonly unknown[]>)
      | undefined;
  declare renderCell:
      ((item: unknown, column: WarComboBoxColumn) => unknown) | undefined;
  declare pathSeparator: string;
  /** Remembers results per query and narrows from the previous one. */
    declare memoizeFilter: boolean;
  declare filterCacheSize: number;
  /** Waits this long after the last keystroke before filtering. */
    declare filterDebounceMs: number;
  /** `sync` filters at once; `transition` and `idle` run after the input has painted. */
    declare filterScheduling: 'sync' | 'transition' | 'idle';
  /** Shows how many times each row was re-rendered. */
    declare renderCounter: boolean;
  /** Builds the search index in slices that fit a frame. */
    declare incrementalRendering: boolean;
  declare frameBudgetMs: number;
  declare chunkSize: number;
  /** Filters in a Web Worker. Needs `workerFactory`. */
    declare filterWorker: boolean;
  declare workerFactory: (() => Worker) | undefined;
  /** Virtual rows take their natural height and are measured after rendering. */
    declare autoItemHeight: boolean;
  /** Height used for rows that are not measured yet. Defaults to `itemHeight`. */
    declare estimatedItemHeight: number;
  /** Predicts the height of a row from its data, before it is measured. */
    declare estimateItemHeight:
      ((item: unknown, index: number) => number) | undefined;
  declare groupHeaderHeight: number;
  declare sourceOptions: WarComboBoxSourceOptions | undefined;
  /** Extra request parameters; changing them fetches again. */
    declare sourceParams: unknown;
  /** Rewrites each request before the data source sees it. */
    declare prepareRequest: ((context: { query: string }) => object) | undefined;
  declare infiniteScroll: boolean;
  declare loadMoreText: string;
  /** Loads the items behind values that are not in `options`. */
    declare resolveLabels:
      ((values: readonly unknown[]) => Promise<readonly unknown[]>) | undefined;
  /** Extra shortcuts, such as `ctrl+k`: an action name or a function. */
    declare keyBindings:
      Record<string, 'open' | 'close' | 'clear' | (() => void)> | undefined;

  constructor() {
    super();
    this.indentSize = 16;
    this.cascade = 'none';
    this.valueMode = 'leaves';
    this.loadChildren = undefined;
    this.renderCell = undefined;
    this.pathSeparator = ' / ';
    this.memoizeFilter = false;
    this.filterCacheSize = 50;
    this.filterDebounceMs = 0;
    this.filterScheduling = 'sync';
    this.renderCounter = false;
    this.incrementalRendering = false;
    this.frameBudgetMs = 8;
    this.chunkSize = 5000;
    this.filterWorker = false;
    this.workerFactory = undefined;
    this.autoItemHeight = false;
    this.estimatedItemHeight = 0;
    this.estimateItemHeight = undefined;
    this.groupHeaderHeight = 28;
    this.sourceOptions = undefined;
    this.sourceParams = undefined;
    this.prepareRequest = undefined;
    this.infiniteScroll = false;
    this.loadMoreText = '';
    this.resolveLabels = undefined;
    this.keyBindings = undefined;
  }
}
