import { NumericBaseValueProperties } from './numeric-base-value-properties.js';
import { live } from 'lit/directives/live.js';
import { focus } from './numeric-lifecycle.js';
import { text } from './numeric-state.js';
import { display } from './numeric-formula.js';
import type { PropertyDeclarations } from 'lit';

/** Propiedades reactivas de entrada, validación, accesibilidad, sugerencias y expresiones de `WarNumericTextBox`. */
export class NumericBaseInputProperties extends NumericBaseValueProperties {
  static override properties: PropertyDeclarations = {
    allowedValues: { attribute: false },
    defaultValue: {
      attribute: 'default-value',
      converter: (text: string | null) =>
        text === null || text.trim() === '' ? null : Number(text),
    },
    wheel: { type: Boolean },
    showSpinners: { type: Boolean, attribute: 'show-spinners' },
    clearable: { type: Boolean },
    locale: {},
    format: {},
    currency: {},
    currencyDisplay: { attribute: 'currency-display' },
    unit: {},
    unitDisplay: { attribute: 'unit-display' },
    notation: {},
    numberingSystem: { attribute: 'numbering-system' },
    prefix: {},
    suffix: {},
    parser: { attribute: false },
    formatter: { attribute: false },
    filterKeys: { type: Boolean, attribute: 'filter-keys' },
    liveUpdate: { type: Boolean, attribute: 'live-update' },
    debounce: { type: Number },
    selectOnFocus: { type: Boolean, attribute: 'select-on-focus' },
    shortcuts: { type: Boolean },
    inputMode: { attribute: 'inputmode' },
    enterKeyHint: { attribute: 'enterkeyhint' },
    placeholder: {},
    required: { type: Boolean, reflect: true },
    validators: { attribute: false },
    warnAbove: { type: Number, attribute: 'warn-above' },
    warnBelow: { type: Number, attribute: 'warn-below' },
    hint: {},
    error: {},
    messages: { attribute: false },
    size: { reflect: true },
    align: { reflect: true },
    tabularNums: { type: Boolean, attribute: 'tabular-nums', reflect: true },
    draft: { state: true },
    focused: { type: Boolean, reflect: true },
  };

  declare allowedValues: number[] | undefined;

  declare defaultValue: number | null;

  declare wheel: boolean;

  declare showSpinners: boolean;

  declare clearable: boolean;

  declare locale: string;

  declare format: '' | 'decimal' | 'currency' | 'percent' | 'unit' | 'date';

  declare currency: string;

  declare currencyDisplay: 'symbol' | 'code' | 'name' | 'narrowSymbol';

  declare unit: string;

  declare unitDisplay: 'short' | 'long' | 'narrow';

  declare notation: '' | 'standard' | 'compact' | 'scientific';

  declare numberingSystem: string;

  declare prefix: string;

  declare suffix: string;

  declare parser: ((text: string) => number | null) | undefined;

  declare formatter: ((value: number) => string) | undefined;

  declare filterKeys: boolean;

  declare liveUpdate: boolean;

  declare debounce: number;

  declare selectOnFocus: boolean;

  declare shortcuts: boolean;

  declare inputMode: string;

  declare enterKeyHint: string;

  declare placeholder: string;

  declare required: boolean;

  declare validators: ((value: number | null) => string | null)[] | undefined;

  declare warnAbove: number | undefined;

  declare warnBelow: number | undefined;

  declare hint: string;

  declare error: string;

  declare messages: Record<string, string> | undefined;

  declare size: 'sm' | 'md' | 'lg';

  declare align: 'start' | 'center' | 'end';

  declare tabularNums: boolean;

  declare protected draft: string | null;

  declare focused: boolean;

  constructor() {
    super();
    this.defaultValue = null;
    this.wheel = false;
    this.showSpinners = false;
    this.clearable = false;
    this.locale = '';
    this.format = '';
    this.currency = 'USD';
    this.currencyDisplay = 'symbol';
    this.unit = '';
    this.unitDisplay = 'short';
    this.notation = '';
    this.numberingSystem = '';
    this.prefix = '';
    this.suffix = '';
    this.filterKeys = false;
    this.liveUpdate = false;
    this.debounce = 0;
    this.selectOnFocus = false;
    this.shortcuts = false;
    this.inputMode = '';
    this.enterKeyHint = '';
    this.placeholder = '';
    this.required = false;
    this.hint = '';
    this.error = '';
    this.size = 'md';
    this.align = 'start';
    this.tabularNums = false;
    this.draft = null;
    this.focused = false;
  }
}
