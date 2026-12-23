import { defineWarElement } from '../../base/registration.js';
import { WarNumericTextBox } from '../numeric-text-box/war-numeric-text-box.js';

import { type WarCurrencyInputHistory } from './historical.js';
import { type WarCurrencyInputDefinitions } from './money.js';
import { defineFeatures } from '../../base/features.js';
import { type WarCurrencyInputConversion, type WarCurrencyInputNegative, type WarCurrencyInputOutOfRange } from './currency-input-types.js';

import { CurrencyInputBaseRender } from './currency-input-base-render.js';

/**
 * An amount of money: the currency decides the symbol and decimals, and the
 * amount keeps the rules of the numeric field.
 * @tag war-currency-input
 * @fires war-currency-change - The currency changed. Detail: `{ from, to, value }`. Cancel it when `conversion-policy` is `ask`.
 * @csspart currency - Currency selector.
 * @csspart presets - Quick amount buttons.
 * @csspart sign - Sign toggle button.
 * @csspart calculator - Calculator popup.
 * @csspart calculator-button - Button that opens the calculator.
 * @csspart as-of - Names the year of the rules in use.
 * @fires war-calculator-result - The calculator closed. Detail: `{ expression, result, applied }`.
 */
export class WarCurrencyInput extends CurrencyInputBaseRender {
  constructor() {
    super();
    this.format = 'currency';
    this.calculator = false;
    this.calculatorHistory = false;
    this.currency = 'USD';
    this.allowedCurrencies = '';
    this.favoriteCurrencies = '';
    this.currencySelector = false;
    this.conversionPolicy = 'keep';
    this.symbolPosition = '';
    this.symbolSpacing = '';
    this.negativeStyle = '';
    this.zeroDisplay = '';
    this.grouping = '';
    this.groupSeparator = '';
    this.trimZeros = false;
    this.amountPresets = '';
    this.presetMode = 'set';
    this.signToggle = false;
    this.outOfRange = '';
    this.snapToStep = false;
    this.noZero = false;
    this.liveFormat = false;
    this.scrub = false;
  }

  /** Loaded when its properties are set; `full` loads all. */
  static override features = defineFeatures({
    ...WarNumericTextBox.features,
    calculator: {
      props: { calculator: false, calculatorHistory: false },
      load: () => import('./features/calculator.js'),
    },
    money: {
      props: {
        currencySelector: false,
        amountPresets: '',
        signToggle: false,
        calculator: false,
        asOf: undefined,
        scrub: false,
        liveFormat: false,
      },
      load: () => import('./features/money.js'),
    },
  });

  static override properties = {
    ...WarNumericTextBox.properties,
    customCurrencies: { attribute: false },
    allowedCurrencies: { attribute: 'allowed-currencies' },
    favoriteCurrencies: { attribute: 'favorite-currencies' },
    currencySelector: { type: Boolean, attribute: 'currency-selector' },
    conversionPolicy: { attribute: 'conversion-policy' },
    symbolPosition: { attribute: 'symbol-position' },
    symbolSpacing: { attribute: 'symbol-spacing' },
    negativeStyle: { attribute: 'negative-style' },
    zeroDisplay: { attribute: 'zero-display' },
    grouping: {},
    groupSeparator: { attribute: 'group-separator' },
    trimZeros: { type: Boolean, attribute: 'trim-zeros' },
    amountPresets: { attribute: 'amount-presets' },
    presetMode: { attribute: 'preset-mode' },
    signToggle: { type: Boolean, attribute: 'sign-toggle' },
    outOfRange: { attribute: 'out-of-range' },
    snapToStep: { type: Boolean, attribute: 'snap-to-step' },
    noZero: { type: Boolean, attribute: 'no-zero' },
    stepMultiple: { type: Number, attribute: 'step-multiple' },
    maxIntegerDigits: { type: Number, attribute: 'max-integer-digits' },
    liveFormat: { type: Boolean, attribute: 'live-format' },
    scrub: { type: Boolean },
    asOf: { type: Number, attribute: 'as-of' },
    historicalCurrencies: { attribute: false },
    calculator: { type: Boolean },
    calculatorHistory: { type: Boolean, attribute: 'calculator-history' },
  };

  /** Currencies missing from the platform list, such as points or tokens. */
  declare customCurrencies: WarCurrencyInputDefinitions | undefined;

  declare allowedCurrencies: string;

  declare favoriteCurrencies: string;

  declare currencySelector: boolean;

  declare conversionPolicy: WarCurrencyInputConversion;

  declare symbolPosition: '' | 'before' | 'after';

  declare symbolSpacing: '' | 'space' | 'none';

  declare negativeStyle: '' | WarCurrencyInputNegative;

  declare zeroDisplay: '' | 'dash' | 'empty';

  declare grouping: '' | 'none';

  declare groupSeparator: string;

  /** Drops trailing zero decimals from the shown amount. */
  declare trimZeros: boolean;

  /** Amounts offered as buttons, such as `10 20 50`. */
  declare amountPresets: string;

  declare presetMode: 'set' | 'add';

  declare signToggle: boolean;

  declare outOfRange: '' | WarCurrencyInputOutOfRange;

  declare snapToStep: boolean;

  declare noZero: boolean;

  /** The amount must be a multiple of this. */
  declare stepMultiple: number | undefined;

  declare maxIntegerDigits: number | undefined;

  /** Groups thousands while typing and keeps the caret beside its digit. */
  declare liveFormat: boolean;

  /** Dragging the label sideways steps the amount. */
  declare scrub: boolean;

  /** Year of the amount: former currencies use the rules they had then. */
  declare asOf: number | undefined;

  /** Own periods per currency code, added to the built-in history. */
  declare historicalCurrencies: WarCurrencyInputHistory | undefined;

  /** Shows a button that opens an exact calculator. */
  declare calculator: boolean;

  /** Keeps the last calculations in the calculator. */
  declare calculatorHistory: boolean;
}

defineWarElement('currency-input', WarCurrencyInput);

declare global {
  interface HTMLElementTagNameMap {
    'war-currency-input': WarCurrencyInput;
  }
}

export { type WarCurrencyInputConversion, type WarCurrencyInputNegative, type WarCurrencyInputOutOfRange, type WarCurrencyInputChange } from './currency-input-types.js';
