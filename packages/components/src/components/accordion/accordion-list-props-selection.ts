import type { PropertyDeclarations } from 'lit';

import { html } from 'lit';

import type {
  WarAccordionDragHandle,
  WarAccordionReorderAnnouncements,
} from './accordion-reorder.js';

import {
  type WarAccordionEnvironment,
  type WarAccordionTestIds,
} from './accordion-testids.js';

import type { WarAccordionData } from './accordion-list-types.js';
import { WarAccordionContentProps } from './accordion-list-props-content.js';

/** Selection, printing, history, test id and reorder properties. */
export abstract class WarAccordionSelectionProps extends WarAccordionContentProps {
  static override properties: PropertyDeclarations = {
    selectionMode: { type: String, attribute: 'selection-mode' },
    selectedIds: { attribute: false },
    printMode: { type: String, attribute: 'print-mode' },
    printScope: { type: String, attribute: 'print-scope' },
    printPageBreak: { type: String, attribute: 'print-page-break' },
    printToc: { type: Boolean, attribute: 'print-toc' },
    printNested: {
      converter: (v: string | null) => v !== 'false',
      attribute: 'print-nested',
    },
    printTocEntries: { state: true },
    printIncludeFiltered: {
      type: Boolean,
      attribute: 'print-include-filtered',
    },
    selectAllScope: { type: String, attribute: 'select-all-scope' },
    keepHiddenSelection: {
      converter: (v: string | null) => v !== 'false',
      attribute: 'keep-hidden-selection',
    },
    bulkActions: { attribute: false },
    bulkSummary: { attribute: false },
    sectionSelection: { type: Boolean, attribute: 'section-selection' },
    selectionPosition: { type: String, attribute: 'selection-position' },
    reentrancyLimit: { type: Number, attribute: 'reentrancy-limit' },
    revealInvalid: { type: String, attribute: 'reveal-invalid' },
    focusFirstInvalid: {
      converter: (v: string | null) => v !== 'false',
      attribute: 'focus-first-invalid',
    },
    historyMode: { type: String, attribute: 'history-mode' },
    hashFormat: { type: String, attribute: 'hash-format' },
    scrollOnHashOpen: {
      converter: (v: string | null) => v !== 'false',
      attribute: 'scroll-on-hash-open',
    },
    scrollMarginTop: { type: Number, attribute: 'scroll-margin-top' },
    renderMode: { type: String, attribute: 'render-mode' },
    disableInitialAnimation: {
      converter: (v: string | null) => v !== 'false',
      attribute: 'disable-initial-animation',
    },
    testIds: { type: String, attribute: 'test-ids' },
    testIdPrefix: { type: String, attribute: 'test-id-prefix' },
    testIdsEnvironment: { attribute: false },
    idSeed: { type: String, attribute: 'id-seed' },
    testMode: { type: Boolean, attribute: 'test-mode' },
    loopFocus: {
      converter: (v: string | null) => v !== 'false',
      attribute: 'loop-focus',
    },
    reorderable: { type: Boolean },
    crossSectionReorder: { type: Boolean, attribute: 'cross-section-reorder' },
    canDrop: { attribute: false },
    lockedItems: { attribute: false },
    expandOnDragHover: {
      converter: (v: string | null) => v !== 'false',
      attribute: 'expand-on-drag-hover',
    },
    dragHandle: { type: String, attribute: 'drag-handle' },
    reorderDisabledWhileFiltering: {
      converter: (v: string | null) => v !== 'false',
      attribute: 'reorder-disabled-while-filtering',
    },
    keyboardReorder: { type: Boolean, attribute: 'keyboard-reorder' },
    reorderAnnouncements: { attribute: false },
    hiddenUntilFound: { type: Boolean, attribute: 'hidden-until-found' },
    keepMounted: {
      converter: (v: string | null) => v !== 'false',
      attribute: 'keep-mounted',
    },
    stateAnnouncement: { state: true },
  };

  declare hiddenUntilFound: boolean;
  declare reentrancyLimit: number;
  declare selectionMode: 'none' | 'single' | 'multiple';
  declare selectedIds: string[];
  declare printMode: 'expandAll' | 'asIs' | 'none';
  declare printScope: 'all' | 'selected' | 'matches' | 'expanded';
  declare printPageBreak: 'none' | 'item' | 'section';
  declare printToc: boolean;
  declare printNested: boolean;
  declare protected printTocEntries: Array<{ section?: string; title: string }>;
  declare printIncludeFiltered: boolean;
  declare selectAllScope: 'visible' | 'all';
  declare keepHiddenSelection: boolean;
  declare bulkActions: ReadonlyArray<{ id: string; label: string }>;
  declare bulkSummary?: string;
  declare sectionSelection: boolean;
  declare selectionPosition: 'start' | 'end';
  declare revealInvalid: 'off' | 'first' | 'all';
  declare focusFirstInvalid: boolean;
  declare historyMode: 'auto' | 'push' | 'replace';
  declare hashFormat: 'list' | 'first';
  declare scrollOnHashOpen: boolean;
  declare scrollMarginTop: number;
  declare renderMode: 'enhanced' | 'progressive';
  declare disableInitialAnimation: boolean;
  declare testIds: WarAccordionTestIds;
  declare testIdPrefix: string;
  declare testIdsEnvironment?: WarAccordionEnvironment;
  declare idSeed: string;
  /** Collapses every transition to 0ms; end events still fire. */
  declare testMode: boolean;
  /** Arrow keys wrap from the last trigger to the first; `false` stops at the ends. */
  declare loopFocus: boolean;
  declare reorderable: boolean;
  declare crossSectionReorder: boolean;
  declare canDrop?: (
    entry: WarAccordionData,
    targetSection: string,
    index: number,
  ) => boolean;
  declare lockedItems: string[];
  declare expandOnDragHover: boolean;
  declare dragHandle: WarAccordionDragHandle;
  declare reorderDisabledWhileFiltering: boolean;
  declare keyboardReorder: boolean;
  declare reorderAnnouncements: Partial<WarAccordionReorderAnnouncements>;
  declare keepMounted: boolean;
  declare protected stateAnnouncement: string;

  constructor() {
    super();
    this.reorderable = false;
    this.testMode = false;
    this.loopFocus = true;
    this.testIds = 'auto';
    this.testIdPrefix = 'war-accordion';
    this.idSeed = '';
    this.disableInitialAnimation = true;
    this.renderMode = 'enhanced';
    this.historyMode = 'auto';
    this.hashFormat = 'list';
    this.scrollOnHashOpen = true;
    this.scrollMarginTop = 0;
    this.revealInvalid = 'first';
    this.focusFirstInvalid = true;
    this.reentrancyLimit = 100;
    this.selectionMode = 'none';
    this.selectedIds = [];
    this.printMode = 'expandAll';
    this.printScope = 'all';
    this.printPageBreak = 'none';
    this.printToc = false;
    this.printNested = true;
    this.printTocEntries = [];
    this.printIncludeFiltered = false;
    this.selectAllScope = 'visible';
    this.keepHiddenSelection = true;
    this.bulkActions = [];
    this.sectionSelection = false;
    this.selectionPosition = 'start';
    this.crossSectionReorder = false;
    this.lockedItems = [];
    this.expandOnDragHover = true;
    this.dragHandle = 'header';
    this.reorderDisabledWhileFiltering = true;
    this.keyboardReorder = false;
    this.reorderAnnouncements = {};
    this.hiddenUntilFound = false;
    this.keepMounted = true;
    this.stateAnnouncement = '';
  }
}
