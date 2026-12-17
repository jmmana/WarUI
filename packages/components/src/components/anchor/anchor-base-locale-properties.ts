import type { WarAnchorMessages } from './anchor-messages.js';
import type { WarAnchorPlural, WarAnchorAdapter } from './anchor-types.js';
import type { WarAnchorItem } from './anchor-model.js';
import type { PropertyDeclarations } from 'lit';
import { AnchorBaseStateProperties } from './anchor-base-state-properties.js';

/** Locale, loading and test properties of the anchor. */
export abstract class AnchorBaseLocaleProperties extends AnchorBaseStateProperties {
  static override properties: PropertyDeclarations = {
    messages: { attribute: false },

    numberFormat: { attribute: false },

    dateFormat: { attribute: false },

    numberingSystem: { attribute: 'numbering-system' },

    calendar: {},

    timeZone: { attribute: 'time-zone' },

    pluralMessages: { attribute: false },

    sortLabels: { type: Boolean, attribute: 'sort-labels' },

    pseudoLocale: { type: Boolean, attribute: 'pseudo-locale' },

    writingMode: { reflect: true, attribute: 'writing-mode' },

    adapter: { attribute: false },

    rawItems: { attribute: false },

    loadItems: { attribute: false },

    loading: { type: Boolean },

    error: {},

    emptyContent: { attribute: 'empty-content' },

    testId: { attribute: 'test-id' },

    clock: { attribute: false },
  };

  declare messages: Partial<WarAnchorMessages> | undefined;

  declare numberFormat: Intl.NumberFormatOptions | undefined;

  declare dateFormat: Intl.DateTimeFormatOptions | undefined;

  declare numberingSystem: string;

  declare calendar: string;

  declare timeZone: string;

  /** Header text by plural category; `{count}` is the number of sections. */
  declare pluralMessages: WarAnchorPlural | undefined;

  declare sortLabels: boolean;

  declare pseudoLocale: boolean;

  declare writingMode: string;

  declare adapter: WarAnchorAdapter | undefined;

  declare rawItems: readonly unknown[] | undefined;

  declare loadItems: (() => Promise<readonly WarAnchorItem[]>) | undefined;

  declare loading: boolean;

  declare error: string;

  declare emptyContent: string;

  declare testId: string;

  declare clock: (() => number) | undefined;

  constructor() {
    super();
    this.numberingSystem = '';
    this.calendar = '';
    this.timeZone = '';
    this.sortLabels = false;
    this.pseudoLocale = false;
    this.writingMode = '';
    this.loading = false;
    this.error = '';
    this.emptyContent = '';
    this.testId = '';
  }

}
