import type { PropertyDeclarations } from 'lit';

import { type WarRangeSliderValue } from './range-slider-model.js';

import { type WarRangeSliderBounds } from './range-slider-types.js';
import { WarRangeSliderBaseThemeProperties } from './range-slider-base-theme-properties.js';

/** Warning, persistence, submit, bounds loading, history and locale properties of the range slider. */
export abstract class WarRangeSliderBaseLocaleProperties extends WarRangeSliderBaseThemeProperties {
  static override properties: PropertyDeclarations = {
    warnMessage: { attribute: 'warn-message' },
    syncUrl: { attribute: 'sync-url' },
    persistKey: { attribute: 'persist-key' },
    submitHandler: { attribute: false },
    busy: { type: Boolean, reflect: true },
    resetButton: { type: Boolean, attribute: 'reset-button' },
    clearButton: { type: Boolean, attribute: 'clear-button' },
    loadBounds: { attribute: false },
    boundsKey: { attribute: 'bounds-key' },
    link: {},
    cascade: { attribute: false },
    brush: { type: Boolean },
    historyLimit: { type: Number, attribute: 'history-limit' },
    throttle: { type: Number },
    paused: { type: Boolean },
    label: {},
    locale: {},
    timeZone: { attribute: 'time-zone' },
    calendar: {},
    numberingSystem: { attribute: 'numbering-system' },
    messages: { type: Object },
    collator: { type: Boolean },
    pseudoLocale: { type: Boolean, attribute: 'pseudo-locale' },
    bidi: {},
  };

  declare warnMessage: string;
  declare syncUrl: string;
  declare persistKey: string;
  declare submitHandler:
      ((value: WarRangeSliderValue) => unknown) | null | undefined;
  declare busy: boolean;
  declare resetButton: boolean;
  declare clearButton: boolean;
  declare loadBounds: (() => Promise<WarRangeSliderBounds>) | null;
  declare boundsKey: string;
  declare link: string;
  declare cascade:
      ((value: WarRangeSliderValue) => WarRangeSliderBounds) | null;
  declare brush: boolean;
  declare historyLimit: number;
  declare throttle: number;
  declare paused: boolean;
  declare label: string;
  declare locale: string;
  declare timeZone: string;
  declare calendar: string;
  declare numberingSystem: string;
  declare messages: Record<string, string> | null;
  declare collator: boolean;
  declare pseudoLocale: boolean;
  declare bidi: 'auto' | 'isolate' | 'off';

  constructor() {
    super();
    this.warnMessage = '';
    this.syncUrl = this.persistKey = '';
    this.submitHandler = null;
    this.busy = this.resetButton = this.clearButton = false;
    this.loadBounds = null;
    this.boundsKey = '';
    this.link = '';
    this.cascade = null;
    this.brush = false;
    this.historyLimit = 50;
    this.throttle = 0;
    this.paused = false;
    this.label = this.locale = this.timeZone = this.calendar = '';
    this.numberingSystem = '';
    this.messages = null;
    this.collator = this.pseudoLocale = false;
    this.bidi = 'auto';
  }
}
