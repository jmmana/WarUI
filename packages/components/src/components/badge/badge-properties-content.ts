import type { PropertyDeclarations } from 'lit';


import { type Message } from '@warlockcode/warui-core';

import type * as Flip from './features/flip.js';
import type * as Clear from './features/clear.js';
import type * as Aggregate from './features/aggregate.js';

import { type WarBadgeBidi, type WarBadgePseudo, type WarBadgeWritingMode } from './badge-locale.js';

import { DEFAULT_MAX, DEFAULT_MAX_CHARS } from './badge-constants.js';

import { BadgePropertiesStyle } from './badge-properties-style.js';

/** Declares the first group of properties of the war component: BadgePropertiesContent. */
export abstract class BadgePropertiesContent extends BadgePropertiesStyle {
  static override properties: PropertyDeclarations = {
    dismissible: { type: Boolean, reflect: true },
    dismissed: { type: Boolean, reflect: true },
    dismissLabel: { attribute: 'dismiss-label', reflect: true },
    value: { type: Number, reflect: true },
    max: { type: Number, reflect: true },
    count: { reflect: false },
    dot: { type: Boolean, reflect: true },
    showZero: { type: Boolean, attribute: 'show-zero', reflect: true },
    format: { reflect: true },
    locale: { reflect: false },
    numberingSystem: { attribute: 'numbering-system', reflect: false },
    currency: { reflect: false },
    unit: { reflect: false },
    unitSystem: { attribute: 'unit-system', reflect: false },
    date: { reflect: false },
    relativeDate: { type: Boolean, attribute: 'relative-date', reflect: false },
    calendar: { reflect: false },
    timeZone: { attribute: 'time-zone', reflect: false },
    bidi: { reflect: false },
    isolate: {
      attribute: 'isolate',
      converter: {
        fromAttribute: (value: string | null) =>
          value !== null && value !== 'false',
      },
    },
    abbreviate: { type: Boolean, reflect: false },
    pseudoLocale: { attribute: 'pseudo-locale', reflect: false },
    writingMode: { attribute: 'writing-mode', reflect: false },
    lineHeight: { type: Number, attribute: 'line-height', reflect: false },
    messages: { attribute: false },
    items: { attribute: false },
    numberFormat: { attribute: false },
    dateFormat: { attribute: false },
    collator: { attribute: false },
    pluralRules: { attribute: false },
    messageFormat: { attribute: false },
    animateChanges: { type: Boolean, attribute: 'animate', reflect: true },
    hideWhenEmpty: {
      attribute: 'hide-when-empty',
      converter: {
        fromAttribute: (value: string | null) =>
          value !== null && value !== 'false',
      },
    },
    maxChars: { type: Number, attribute: 'max-chars' },
    suffix: { reflect: false },
    delta: { reflect: false },
    fallback: { reflect: false },
    asyncStatus: { state: true },
    resolved: { state: true },
    hideZero: { type: Boolean, attribute: 'hide-zero', reflect: true },
  };
  declare dismissible: boolean;
  declare dismissed: boolean;
  declare dismissLabel: string;
  declare value: number | undefined;
  declare max: number;
  declare count: unknown;
  declare dot: boolean;
  declare showZero: boolean;
  declare format: string;
  declare locale: string | undefined;
  declare numberingSystem: string;
  declare currency: string;
  declare unit: string;
  declare unitSystem: string;
  declare date: string | number | undefined;
  declare relativeDate: boolean;
  declare calendar: string;
  declare timeZone: string;
  declare bidi: WarBadgeBidi;
  declare isolate: boolean;
  declare abbreviate: boolean;
  declare pseudoLocale: WarBadgePseudo;
  declare writingMode: WarBadgeWritingMode;
  declare lineHeight: number;
  declare messages: Record<string, Record<string, unknown>> | undefined;
  declare numberFormat: Record<string, string | number | boolean> | undefined;
  declare dateFormat: Record<string, string | number | boolean> | undefined;
  declare collator: Record<string, string | number | boolean> | undefined;
  declare pluralRules: Intl.PluralRulesOptions | undefined;
  declare messageFormat: Message | undefined;
  /** Property of the `animate` attribute (`Element.animate` is taken by the DOM). */
  declare animateChanges: boolean;
  declare hideWhenEmpty: boolean;
  declare maxChars: number;
  declare suffix: string | undefined;
  declare delta: unknown;
  declare fallback: string;
  declare private asyncStatus: 'idle' | 'loading' | 'ready' | 'error';
  declare private resolved: unknown;
  declare hideZero: boolean;
  constructor() {
    super();
    this.dismissible = false;
    this.dismissed = false;
    this.dismissLabel = 'Dismiss';
    this.max = DEFAULT_MAX;
    this.showZero = false;
    this.dot = false;
    this.format = 'cap';
    this.numberingSystem = '';
    this.currency = '';
    this.unit = '';
    this.unitSystem = '';
    this.relativeDate = false;
    this.calendar = '';
    this.timeZone = '';
    this.bidi = 'auto';
    this.isolate = true;
    this.abbreviate = false;
    this.pseudoLocale = 'off';
    this.writingMode = 'horizontal-tb';
    this.lineHeight = 0;
    this.animateChanges = false;
    this.hideWhenEmpty = false;
    this.maxChars = DEFAULT_MAX_CHARS;
    this.fallback = '\u2013';
    this.asyncStatus = 'idle';
    this.hideZero = false;
  }
}
