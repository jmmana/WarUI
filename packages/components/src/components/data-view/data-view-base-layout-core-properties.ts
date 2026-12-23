import type { PropertyDeclarations } from 'lit';
import type { WarDataViewSortChange, WarDataViewFilterExpression, WarDataViewFilterSerializer, WarDataViewLayout, WarDataViewItemTemplate, WarDataViewRowColumn, WarDataViewItem, WarDataViewTemplateResult } from './types.js';
import { DataViewDataPropertiesBase } from './data-view-base-data-properties.js';

/** Declares the first group of properties of the data component: DataViewLayoutCorePropertiesBase. */
export class DataViewLayoutCorePropertiesBase extends DataViewDataPropertiesBase {
  static override properties: PropertyDeclarations = {
    maxSortLevels: { type: Number, attribute: 'max-sort-levels' },
    showSortDirection: { type: Boolean, attribute: 'show-sort-direction' },
    sortMenuOpen: { state: true },
    onSortChange: { attribute: false },
    filterExpression: { attribute: false },
    serializeFilter: { attribute: false },
    filterDebounce: { type: Number, attribute: 'filter-debounce' },
    optimistic: { type: Boolean },
    layout: { type: String, reflect: true },
    gridColumns: { type: Number, attribute: 'grid-columns' },
    cardTemplate: { attribute: false },
    rowColumns: { attribute: false },
    showRowHeader: { type: Boolean, attribute: 'show-row-header' },
    stripItemWidth: { type: Number, attribute: 'strip-item-width' },
    snap: { type: String, reflect: true },
    showStripControls: { type: Boolean, attribute: 'show-strip-controls' },
    onStripScroll: { attribute: false },
    density: { type: String, reflect: true },
    densityTokens: { attribute: false },
    mediaField: { type: String, attribute: 'media-field' },
    mediaAltField: { type: String, attribute: 'media-alt-field' },
    mediaAspectRatio: { type: String, attribute: 'media-aspect-ratio' },
    mediaFit: { type: String, attribute: 'media-fit' },
    mediaLazy: { type: Boolean, attribute: 'media-lazy' },
    mediaFallbackSrc: { type: String, attribute: 'media-fallback-src' },
    mediaPlaceholderTemplate: { attribute: false },
    mediaFallbackTemplate: { attribute: false },
    imageError: { attribute: false },
    mediaRootMargin: { type: String, attribute: 'media-root-margin' },
    imageLoad: { attribute: false },
    mediaFocalPoint: { attribute: false },
    mediaPlaceholder: { type: String, attribute: 'media-placeholder' },
    forceMediaRatio: { type: Boolean, attribute: 'force-media-ratio' },
    layoutSwitcher: { type: Boolean, attribute: 'layout-switcher' },
    layoutModes: { attribute: false },
  };
  /** Most levels the sort panel accepts when multiSort is on. */
  declare maxSortLevels: number;

  declare showSortDirection: boolean;

  declare sortMenuOpen: boolean;

  declare onSortChange?: (detail: WarDataViewSortChange) => void;

  declare filterExpression?: WarDataViewFilterExpression;

  declare serializeFilter?: WarDataViewFilterSerializer;

  declare filterDebounce: number;

  declare optimistic: boolean;

  declare layout: WarDataViewLayout;

  declare gridColumns: number;

  declare cardTemplate?: WarDataViewItemTemplate;

  declare rowColumns: WarDataViewRowColumn[];

  declare showRowHeader: boolean;

  declare stripItemWidth: number;

  declare snap: 'none' | 'start' | 'center';

  declare showStripControls: boolean;

  declare onStripScroll?: (detail: {
    scrollLeft: number;
    atStart: boolean;
    atEnd: boolean;
  }) => void;

  declare density: 'comfortable' | 'standard' | 'compact';

  declare densityTokens: Record<string, string>;

  declare mediaField?: string;

  declare mediaAltField?: string;

  declare mediaAspectRatio?: string | number;

  declare mediaFit: 'cover' | 'contain';

  declare mediaLazy: boolean;

  declare mediaFallbackSrc?: string;

  declare mediaPlaceholderTemplate?: (
    item: WarDataViewItem,
  ) => WarDataViewTemplateResult;

  declare mediaFallbackTemplate?: (
    item: WarDataViewItem,
  ) => WarDataViewTemplateResult;

  declare imageError?: (detail: {
    item: WarDataViewItem;
    src: string;
    fallback: boolean;
  }) => void;

  declare mediaRootMargin: string;

  declare imageLoad?: (detail: { item: WarDataViewItem; src: string }) => void;

  declare mediaFocalPoint?: { x: number; y: number };

  declare mediaPlaceholder?: string;

  declare forceMediaRatio: boolean;

  declare layoutSwitcher: boolean;

  declare layoutModes: WarDataViewLayout[];
  constructor() {
    super();
    this.maxSortLevels = 3;
    this.showSortDirection = true;
    this.sortMenuOpen = false;
    this.filterDebounce = 0;
    this.optimistic = false;
    this.layout = 'list';
    this.gridColumns = 3;
    this.rowColumns = [];
    this.showRowHeader = true;
    this.stripItemWidth = 180;
    this.snap = 'none';
    this.showStripControls = true;
    this.density = 'standard';
    this.densityTokens = {};
    this.mediaFit = 'cover';
    this.mediaLazy = true;
    this.mediaRootMargin = '200px';
    this.forceMediaRatio = false;
    this.layoutSwitcher = false;
    this.layoutModes = [];
  }
}
