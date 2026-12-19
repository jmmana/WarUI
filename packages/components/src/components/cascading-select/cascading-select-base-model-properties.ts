import { type CascadingFieldNames, type CascadingAccessor, type CascadingValueMode, type CascadingCheckStrategy } from './cascading-model.js';
import { type CascadingDisplay } from './cascading-select-types.js';
import { type PropertyDeclarations } from 'lit';
import { CascadingSelectThemeBase } from './cascading-select-base-theme.js';

/** Declares the data model, display and popup properties of the cascading select. */
export class CascadingSelectModelPropertiesBase extends CascadingSelectThemeBase {
  static override properties: PropertyDeclarations = {
    options: { attribute: false },
    fieldNames: { attribute: false },
    labelField: { attribute: 'label-field' },
    valueField: { attribute: 'value-field' },
    childrenField: { attribute: 'children-field' },
    idField: { attribute: 'id-field' },
    parentField: { attribute: 'parent-field' },
    rootValue: { attribute: 'root-value' },
    groupBy: { attribute: 'group-by' },
    selectableLevels: { attribute: false },
    leafOnly: { type: Boolean, attribute: 'leaf-only' },
    isLeaf: { attribute: false },
    visibleWhen: { attribute: false },
    context: { attribute: false },
    sort: { type: Boolean },
    metricsMarks: { type: Boolean, attribute: 'metrics-marks' },
    labelDir: { attribute: 'label-dir' },
    autoDetectDir: { type: Boolean, attribute: 'auto-detect-dir' },
    fallbackLocales: { attribute: false },
    numberingSystem: { attribute: 'numbering-system' },
    labelWrap: { type: Boolean, attribute: 'label-wrap', reflect: true },
    localeSeparators: { attribute: false },
    searchLocale: { attribute: 'search-locale' },
    searchNormalize: { attribute: false },
    columnStyle: { attribute: false },
    stateStyles: { attribute: false },
    themeTransition: {
      type: Boolean,
      attribute: 'theme-transition',
      reflect: true,
    },
    spokenSeparator: { attribute: 'spoken-separator' },
    noResultsText: { attribute: 'no-results-text' },
    contrastMode: { attribute: 'contrast-mode', reflect: true },
    prefetch: { type: Boolean },
    prefetchDelay: { type: Number, attribute: 'prefetch-delay' },
    prefetchLimit: { type: Number, attribute: 'prefetch-limit' },
    expandIcon: { attribute: 'expand-icon' },
    loadingIcon: { attribute: 'loading-icon' },
    scrollToActive: {
      attribute: 'scroll-into-view',
      converter: (v: string | null) => v !== 'false',
    },
    scrollBehavior: { attribute: 'scroll-behavior' },
    controlled: { type: Boolean },
    numericSort: { type: Boolean, attribute: 'numeric-sort' },
    display: { reflect: true },
    columnWidth: { attribute: 'column-width' },
    maxHeight: { attribute: 'max-height' },
    expandTrigger: { attribute: 'expand-trigger' },
    hoverDelay: { type: Number, attribute: 'hover-delay' },
    placement: {},
    flip: { type: Boolean },
    offset: { type: Number },
    compactMode: { attribute: 'compact-mode' },
    breakpoint: { type: Number },
    open: { type: Boolean, reflect: true },
    closeOnSelect: {
      attribute: 'close-on-select',
      converter: (v: string | null) => v !== 'false',
    },
    inline: { type: Boolean, reflect: true },
    height: {},
    pathHeader: { type: Boolean, attribute: 'path-header' },
    expandDisabled: { type: Boolean, attribute: 'expand-disabled' },
    value: { attribute: false },
    defaultValue: { attribute: false },
    valueMode: { attribute: 'value-mode' },
    changeOnSelect: { type: Boolean, attribute: 'change-on-select' },
    multiple: { type: Boolean, reflect: true },
    checkStrictly: { type: Boolean, attribute: 'check-strictly' },
    checkStrategy: { attribute: 'check-strategy' },
    maxSelected: { type: Number, attribute: 'max-selected' },
    showSelectAll: { type: Boolean, attribute: 'show-select-all' },
    resolveValue: { attribute: false },
  };

  declare options: readonly unknown[];

  declare fieldNames: CascadingFieldNames | undefined;

  declare labelField: CascadingAccessor | undefined;

  declare valueField: CascadingAccessor | undefined;

  declare childrenField: CascadingAccessor | undefined;

  declare idField: string | undefined;

  declare parentField: string | undefined;

  declare rootValue: unknown;

  declare groupBy: string | undefined;

  declare selectableLevels: readonly number[] | undefined;

  declare leafOnly: boolean;

  declare isLeaf: ((raw: Record<string, unknown>) => boolean) | undefined;

  declare visibleWhen:
    ((raw: Record<string, unknown>, context: unknown) => boolean) | undefined;

  declare context: unknown;

  declare sort: boolean;

  declare metricsMarks: boolean;

  declare labelDir: string | undefined;

  declare autoDetectDir: boolean;

  declare fallbackLocales: readonly string[];

  declare numberingSystem: string | undefined;

  declare labelWrap: boolean;

  declare localeSeparators: Record<string, string> | undefined;

  declare searchLocale: string | undefined;

  declare searchNormalize: ((text: string) => string) | undefined;

  declare columnStyle: Record<string, string> | undefined;

  declare stateStyles: Record<string, string> | undefined;

  declare themeTransition: boolean;

  declare spokenSeparator: string;

  declare noResultsText: string | undefined;

  declare contrastMode: string;

  declare prefetch: boolean;

  declare prefetchDelay: number;

  declare prefetchLimit: number;

  declare expandIcon: string;

  declare loadingIcon: string;

  declare scrollToActive: boolean;

  declare scrollBehavior: 'auto' | 'smooth';

  declare controlled: boolean;

  declare numericSort: boolean;

  declare display: CascadingDisplay;

  declare columnWidth: string | undefined;

  declare maxHeight: string | undefined;

  declare expandTrigger: 'click' | 'hover';

  declare hoverDelay: number;

  declare placement: string;

  declare flip: boolean;

  declare offset: number;

  declare compactMode: 'auto' | 'always' | 'never';

  declare breakpoint: number;

  declare open: boolean;

  declare closeOnSelect: boolean;

  declare inline: boolean;

  declare height: string | undefined;

  declare pathHeader: boolean;

  declare expandDisabled: boolean;

  declare value: unknown;

  declare defaultValue: unknown;

  declare valueMode: CascadingValueMode;

  declare changeOnSelect: boolean;

  declare multiple: boolean;

  declare checkStrictly: boolean;

  declare checkStrategy: CascadingCheckStrategy;

  declare maxSelected: number | undefined;

  declare showSelectAll: boolean;

  declare resolveValue:
    | ((value: unknown) => Promise<readonly unknown[]> | readonly unknown[])
    | undefined;

  constructor() {
    super();
    this.options = [];
    this.display = 'columns';
    this.fallbackLocales = ['en'];
    this.spokenSeparator = ', ';
    this.contrastMode = 'auto';
    this.prefetchDelay = 150;
    this.prefetchLimit = 3;
    this.expandIcon = '›';
    this.loadingIcon = '…';
    this.scrollToActive = true;
    this.scrollBehavior = 'smooth';
    this.expandTrigger = 'click';
    this.hoverDelay = 120;
    this.placement = 'bottom-start';
    this.flip = true;
    this.offset = 4;
    this.compactMode = 'auto';
    this.breakpoint = 480;
    this.open = false;
    this.closeOnSelect = true;
    this.valueMode = 'path';
    this.checkStrategy = 'child';
  }
}
