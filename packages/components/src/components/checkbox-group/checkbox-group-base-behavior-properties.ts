import type { PropertyDeclarations } from 'lit';
import type { Message } from '@warlockcode/warui-core';
import { CheckboxGroupBaseRender } from './checkbox-group-base-render.js';

/** Loading, persistence, locale and diagnostics properties of the checkbox group. */
export abstract class CheckboxGroupBaseBehaviorProperties extends CheckboxGroupBaseRender {
  static override properties: PropertyDeclarations = {
    theme: { type: String, reflect: true },

    density: { type: String, reflect: true },

    palette: { type: String, reflect: true },

    messages: { attribute: false },

    numberLocale: { type: String, attribute: 'number-locale' },

    numberOptions: { attribute: false },

    numberingSystem: { type: String, attribute: 'numbering-system' },

    dateFormat: { type: String, attribute: 'date-format' },

    timeZone: { type: String, attribute: 'time-zone' },

    calendar: { type: String },

    currency: { type: String },

    unit: { type: String },

    sort: { type: String, reflect: true },

    truncate: { type: Number },

    pseudoLocale: { type: Boolean, attribute: 'pseudo-locale', reflect: true },

    writing: { type: String, reflect: true },

    clock: { attribute: false },

    adapter: { attribute: false },

    pageSize: { type: Number, attribute: 'page-size' },

    paused: { type: Boolean, reflect: true },

    lazy: { type: Boolean, reflect: true },

    testHooks: { type: Boolean, attribute: 'test-hooks' },

    diagnostics: { type: Boolean, reflect: true },

    renderOption: { attribute: false },
  };


  declare theme: '' | 'auto' | 'light' | 'dark' | 'high-contrast';

  declare density: '' | 'compact' | 'comfortable' | 'spacious';

  declare palette: '' | 'categorical' | 'sequential' | 'diverging';

  declare messages: Readonly<Record<string, Message>>;

  declare numberLocale: string;

  declare numberOptions: Intl.NumberFormatOptions;

  declare numberingSystem: string;

  declare dateFormat: 'short' | 'medium' | 'long' | 'relative';

  declare timeZone: string;

  declare calendar: string;

  declare currency: string;

  declare unit: string;

  declare sort: 'none' | 'asc' | 'desc';

  declare truncate: number;

  declare pseudoLocale: boolean;

  declare writing: 'horizontal' | 'vertical';

  declare clock: () => number;

  declare adapter?: (data: unknown) => readonly unknown[];

  declare pageSize: number;

  declare paused: boolean;

  declare lazy: boolean;

  declare testHooks: boolean;

  declare diagnostics: boolean;

  declare renderOption?: (option: unknown) => string;

  constructor() {
    super();
    this.theme = '';
    this.density = '';
    this.palette = '';
    this.messages = {};
    this.numberLocale = '';
    this.numberOptions = {};
    this.numberingSystem = '';
    this.dateFormat = 'medium';
    this.timeZone = '';
    this.calendar = '';
    this.currency = '';
    this.unit = '';
    this.sort = 'none';
    this.truncate = 0;
    this.pseudoLocale = false;
    this.writing = 'horizontal';
    this.clock = () => Date.now();
    this.pageSize = 0;
    this.paused = false;
    this.lazy = false;
    this.testHooks = false;
    this.diagnostics = false;
  }

}
