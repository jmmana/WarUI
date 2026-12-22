import type { PropertyDeclarations } from 'lit';

import { html } from 'lit';

import {
  type WarAccordionGroupBy,
  type WarAccordionGroupConfig,
  type WarAccordionGroupOrder,
} from './accordion-sections.js';

import { WarAccordionSelectionProps } from './accordion-list-props-selection.js';

/** Keyboard focus, bulk control, section and sticky header properties. */
export abstract class WarAccordionSectionProps extends WarAccordionSelectionProps {
  static override properties: PropertyDeclarations = {
    focusMode: { attribute: 'focus-mode' },
    activeItemId: { attribute: 'active-item-id' },
    arrowNavigation: {
      converter: (v: string | null) => v !== 'false',
      attribute: 'arrow-navigation',
    },
    announce: { type: String },
    announceMessages: { attribute: false },
    announceDebounce: { type: Number, attribute: 'announce-debounce' },
    showBulkControls: { type: Boolean, attribute: 'show-bulk-controls' },
    bulkLabels: { attribute: false },
    groups: { attribute: false },
    groupBy: { attribute: false },
    groupField: { type: String, attribute: 'group-field' },
    groupOrder: { type: String, attribute: 'group-order' },
    sectionCollapsible: { type: Boolean, attribute: 'section-collapsible' },
    collapsedSections: { attribute: false },
    sectionHeadingLevel: { type: Number, attribute: 'section-heading-level' },
    otherSectionLabel: { type: String, attribute: 'other-section-label' },
    showSectionCounts: { type: Boolean, attribute: 'show-section-counts' },
    hideEmptySections: {
      converter: (v: string | null) => v !== 'false',
      attribute: 'hide-empty-sections',
    },
    autoExpandSections: {
      converter: (v: string | null) => v !== 'false',
      attribute: 'auto-expand-sections',
    },
    sectionMatchCount: { type: Boolean, attribute: 'section-match-count' },
    restoreSectionsOnClear: {
      converter: (v: string | null) => v !== 'false',
      attribute: 'restore-sections-on-clear',
    },
    sectionCounts: { state: true },
    stickyHeaders: { type: Boolean, attribute: 'sticky-headers' },
    scrollIntoViewOnOpen: {
      type: String,
      attribute: 'scroll-into-view-on-open',
    },
    scrollBehavior: { type: String, attribute: 'scroll-behavior' },
    scrollBlock: { type: String, attribute: 'scroll-block' },
    scrollOffset: { type: Number, attribute: 'scroll-offset' },
    stickySections: {
      type: Boolean,
      attribute: 'sticky-sections',
      reflect: true,
    },
    stickyStacking: {
      type: String,
      attribute: 'sticky-stacking',
      reflect: true,
    },
    stickyOffset: { type: Number, attribute: 'sticky-offset' },
    stickyContainer: { type: String, attribute: 'sticky-container' },
  };

  declare focusMode: 'all' | 'roving';
  declare activeItemId: string;
  declare arrowNavigation: boolean;
  declare announce: 'off' | 'programmatic' | 'all';
  declare announceMessages: {
    expanded?: string;
    collapsed?: string;
    expandedMany?: string;
    collapsedMany?: string;
  };
  declare announceDebounce: number;
  declare showBulkControls: boolean;
  declare bulkLabels: { expand?: string; collapse?: string };
  declare groups: readonly WarAccordionGroupConfig[];
  declare groupBy?: WarAccordionGroupBy;
  declare groupField: string;
  declare groupOrder: WarAccordionGroupOrder;
  declare sectionCollapsible: boolean;
  declare collapsedSections: string[];
  declare sectionHeadingLevel: number;
  declare otherSectionLabel: string;
  declare showSectionCounts: boolean;
  declare hideEmptySections: boolean;
  declare autoExpandSections: boolean;
  declare sectionMatchCount: boolean;
  declare restoreSectionsOnClear: boolean;
  declare protected sectionCounts?: Record<string, number>;
  declare stickyHeaders: boolean;
  declare scrollIntoViewOnOpen: 'never' | 'ifNeeded' | 'always';
  declare scrollBehavior: 'auto' | 'smooth';
  declare scrollBlock: 'start' | 'nearest' | 'panel';
  declare scrollOffset: number;
  declare stickySections: boolean;
  declare stickyStacking: 'stack' | 'replace';
  declare stickyOffset: number;
  declare stickyContainer: string;

  constructor() {
    super();
    this.groups = [];
    this.stickyHeaders = false;
    this.scrollIntoViewOnOpen = 'never';
    this.scrollBehavior = 'smooth';
    this.scrollBlock = 'nearest';
    this.scrollOffset = 0;
    this.stickySections = false;
    this.stickyStacking = 'stack';
    this.stickyOffset = 0;
    this.stickyContainer = 'window';
    this.groupField = 'group';
    this.groupOrder = 'config';
    this.sectionCollapsible = false;
    this.collapsedSections = [];
    this.sectionHeadingLevel = 3;
    this.otherSectionLabel = 'Other';
    this.showSectionCounts = false;
    this.hideEmptySections = true;
    this.autoExpandSections = true;
    this.sectionMatchCount = false;
    this.restoreSectionsOnClear = true;
    this.focusMode = 'all';
    this.activeItemId = '';
    this.arrowNavigation = true;
    this.announce = 'off';
    this.announceMessages = {};
    this.announceDebounce = 100;
    this.showBulkControls = false;
    this.bulkLabels = {};
  }
}
