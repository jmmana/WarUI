import type { PropertyDeclarations } from 'lit';
import type {
  WarDataViewKey,
  WarDataViewItem,
  WarDataViewLayout,
  WarDataViewItemTemplate,
  WarDataViewFieldMap,
  WarDataViewItemClassFn,
  WarDataViewItemStyleFn,
  WarDataViewItemHook,
  WarDataViewHookContext,
  WarDataViewHighlight,
  WarDataViewSelectionMode,
  WarDataViewTemplateSelector,
  WarDataViewStorageAdapter,
} from './types.js';

import type { WarDataViewFacetValue } from './facets.js';

import type { WarDataViewPreset } from './presets.js';

import type { WarDataViewOperator } from './expression.js';
import { html } from 'lit';
import { key } from './data-view-masonry-strip-index.js';

import { DataViewQueryCorePropertiesBase } from './data-view-base-query-core-properties.js';

/** Declares the search field, facet, preset, chip, template, virtualization and persistence properties of the data view. */
export class DataViewQueryPropertiesBase extends DataViewQueryCorePropertiesBase {
  static override properties: PropertyDeclarations = {
    showClearAll: { type: Boolean, attribute: 'show-clear-all' },
    clearAllScope: { attribute: false },
    confirmClearAll: { type: Boolean, attribute: 'confirm-clear-all' },
    defaultFilters: { attribute: false },
    onClearAll: { attribute: false },
    expressionCombineMode: { attribute: 'expression-combine-mode' },
    operators: { attribute: false },
    searchDraft: { state: true },
    toolbarPosition: { attribute: 'toolbar-position', reflect: true },
    layoutTemplates: { attribute: false },
    fieldMap: { attribute: false },
    templates: { attribute: false },
    itemClass: { attribute: false },
    itemStyle: { attribute: false },
    itemRendered: { attribute: false },
    itemUpdated: { attribute: false },
    itemRemoved: { attribute: false },
    viewRendered: { attribute: false },
    highlight: { attribute: false },
    selectionMode: { type: String, attribute: 'selection-mode' },
    sanitizer: { attribute: false },
    allowUnsafeHtml: { type: Boolean, attribute: 'allow-unsafe-html' },
    locale: { type: String },
    responsiveTemplates: { attribute: false },
    virtual: { type: Boolean },
    estimatedItemSize: { type: Number, attribute: 'estimated-item-size' },
    itemSizeChange: { attribute: false },
    templateSelector: { attribute: false },
    fallbackTemplateKey: { attribute: 'fallback-template-key' },
    persistLayout: { type: Boolean, attribute: 'persist-layout' },
    persistKey: { type: String, attribute: 'persist-key' },
    persistFields: { attribute: false },
    storageAdapter: { attribute: false },
    deviceProfiles: { type: String, attribute: 'device-profiles' },
  };

  protected storedPresets: WarDataViewPreset[] = [];

  protected restoringState = false;

  declare showClearAll: boolean;

  declare clearAllScope: ('search' | 'facets' | 'expression' | 'sort')[];

  declare confirmClearAll: boolean;

  /** Facet selections restored by clearAll instead of empty. */
  declare defaultFilters: Record<string, WarDataViewFacetValue>;

  declare onClearAll?: (detail: { scope: string[] }) => void;

  /** and: facets narrow the expression result; replace: the expression ignores facets. */
  declare expressionCombineMode: 'and' | 'replace';

  declare operators: Record<string, WarDataViewOperator>;

  /** @internal */ facetUi = {
    expanded: new Set<string>(),
    collapsed: new Set<string>(),
    search: {} as Record<string, string>,
  };

  /** @internal */ preFacet: [WarDataViewKey, WarDataViewItem][] = [];

  /** @internal */ declare searchDraft: string;

  protected scores = new Map<WarDataViewKey, number>();

  protected defaultEmpty = () => html`No data`;

  /** @internal */ searchTimer: ReturnType<typeof setTimeout> | undefined;

  declare toolbarPosition: 'top' | 'bottom';

  declare layoutTemplates: Partial<
    Record<WarDataViewLayout, WarDataViewItemTemplate>
  >;

  declare fieldMap?: WarDataViewFieldMap;

  declare templates: Record<string, WarDataViewItemTemplate | undefined>;

  declare itemClass?: WarDataViewItemClassFn;

  declare itemStyle?: WarDataViewItemStyleFn;

  declare itemRendered?: WarDataViewItemHook;

  declare itemUpdated?: WarDataViewItemHook;

  declare itemRemoved?: WarDataViewItemHook;

  declare viewRendered?: (contexts: WarDataViewHookContext[]) => void;

  protected hooked = new Map<string, WarDataViewHookContext>();

  declare highlight?: WarDataViewHighlight | boolean;

  declare selectionMode: WarDataViewSelectionMode;

  declare sanitizer?: (markup: string) => string;

  declare allowUnsafeHtml: boolean;

  declare locale?: string;

  declare responsiveTemplates?: Record<string, WarDataViewItemTemplate>;

  declare virtual: boolean;

  declare estimatedItemSize: number;

  declare itemSizeChange?: (detail: {
    key: WarDataViewKey;
    size: number;
  }) => void;

  protected readonly itemSizes = new Map<WarDataViewKey, number>();

  protected virtualTotal = 0;

  protected virtualKeys: WarDataViewKey[] = [];

  protected virtualWindow: {
    start: number;
    end: number;
    before: number;
    after: number;
    indexAt?: (at: number) => number;
  } = { start: 0, end: 0, before: 0, after: 0 };

  declare templateSelector?: WarDataViewTemplateSelector;

  declare fallbackTemplateKey?: string;

  declare persistLayout: boolean;

  declare persistKey: string;

  declare persistFields: ('layout' | 'density' | 'columns')[];

  declare storageAdapter?: WarDataViewStorageAdapter;

  protected persistRestored = false;

  declare deviceProfiles: 'none' | 'recommended';

  constructor() {
    super();
    this.searchDraft = '';
    this.showClearAll = false;
    this.clearAllScope = ['search', 'facets', 'expression'];
    this.confirmClearAll = false;
    this.defaultFilters = {};
    this.expressionCombineMode = 'and';
    this.operators = {};
    this.toolbarPosition = 'top';
    this.selectionMode = 'multi';
    this.virtual = false;
    this.estimatedItemSize = 48;
    this.allowUnsafeHtml = false;
    this.templates = {};
    this.layoutTemplates = {};
    this.persistLayout = false;
    this.persistKey = 'default';
    this.persistFields = ['layout', 'density', 'columns'];
    this.deviceProfiles = 'none';
  }
}
