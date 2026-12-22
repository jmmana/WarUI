import type { PropertyDeclarations } from 'lit';
import {
  type WarAccordionMissingMessageHandler,
  type WarAccordionFallbackLocales,
  type WarAccordionMessages,
  type WarAccordionAriaMessages,
} from './accordion-messages.js';
import { html } from 'lit';

import { type WarAccordionThemeName } from './accordion-theme.js';
import {
  type WarAccordionSortDirection,
  type WarAccordionCollatorOptions,
  type WarAccordionSortCompare,
  type WarAccordionContentDirMode,
  type WarAccordionHeaderMetadata,
  type WarAccordionMetaFormat,
  type WarAccordionDirection,
  type WarAccordionHeaderTextOverflow,
} from './accordion-intl.js';

import type {
  WarAccordionFocusOnRemove,
  WarAccordionOrientation,
  WarAccordionHeaderWrap,
  WarAccordionSSRMountStrategy,
  WarAccordionMountStrategy,
} from './accordion-list-types.js';
import { WarAccordionSectionProps } from './accordion-list-props-sections.js';

/** Sorting, localization, theme, layout and virtual list properties. */
export abstract class WarAccordionDisplayProps extends WarAccordionSectionProps {
  static override properties: PropertyDeclarations = {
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

  constructor() {
    super();
    this.virtualize = false;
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
  }
}
