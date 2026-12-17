import { NumericBaseEditing } from './numeric-base-editing.js';
import { text } from './numeric-state.js';
import { parse } from './numeric-formula.js';
import type { PropertyDeclarations } from 'lit';

/** Propiedades reactivas de valor, límites, pasos, formato, moneda, unidades y fecha de `WarNumericTextBox`. */
export class NumericBaseValueProperties extends NumericBaseEditing {
  static override properties: PropertyDeclarations = {
    name: { reflect: true },
    value: {
      converter: (text: string | null) =>
        text === null || text.trim() === '' ? null : Number(text),
    },
    min: { type: Number },
    max: { type: Number },
    step: { type: Number },
    integer: { type: Boolean },
    valueType: { attribute: 'value-type' },
    exact: {},
    repeat: { type: Boolean },
    acceleration: { type: Number },
    paste: { converter: (text: string | null) => text !== 'false' },
    pasteMode: { attribute: 'paste-mode' },
    allowIntermediate: { type: Boolean, attribute: 'allow-intermediate' },
    suggestions: {},
    history: { type: Boolean },
    maxPoints: { type: Number, attribute: 'max-points' },
    allowExpressions: { type: Boolean, attribute: 'allow-expressions' },
    rangeBar: { type: Boolean, attribute: 'range-bar' },
    rangeBarEditable: { type: Boolean, attribute: 'range-bar-editable' },
    link: {},
    dependsOn: { attribute: 'depends-on' },
    showValid: { type: Boolean, attribute: 'show-valid' },
    asyncValidator: { attribute: false },
    valid: { type: Boolean, reflect: true },
    pending: { type: Boolean, reflect: true },
    asyncError: { state: true },
    recent: { state: true },
    label: {},
    description: {},
    accessibleName: { attribute: 'aria-label' },
    disabled: { type: Boolean, reflect: true },
    readonly: { type: Boolean, reflect: true },
    plaintext: { type: Boolean, reflect: true },
    clamp: { converter: (text: string | null) => text !== 'false' },
    allowNegative: {
      attribute: 'allow-negative',
      converter: (text: string | null) => text !== 'false',
    },
    decimals: { type: Number },
    roundingMode: { attribute: 'rounding-mode' },
  };

  /** Key used in native form submission. */
  declare name: string;

  declare value: number | null;

  declare min: number | undefined;

  declare max: number | undefined;

  declare step: number;

  declare integer: boolean;

  /** How the value is kept: a double, or exact decimal text for large and precise numbers. */
  declare valueType: 'number' | 'string' | 'bigint';

  declare exact: string | null;

  declare repeat: boolean;

  declare acceleration: number;

  declare paste: boolean;

  declare pasteMode: 'parse' | 'digits' | 'plain';

  declare allowIntermediate: boolean;

  declare suggestions: string;

  declare history: boolean;

  declare maxPoints: number;

  declare allowExpressions: boolean;

  declare rangeBar: boolean;

  declare rangeBarEditable: boolean;

  declare link: string;

  declare dependsOn: '' | 'gt' | 'gte' | 'lt' | 'lte' | 'eq';

  declare showValid: boolean;

  declare asyncValidator:
    ((value: number | null) => Promise<string | null>) | undefined;

  declare valid: boolean;

  declare pending: boolean;

  declare private asyncError: string;

  declare private recent: number[];

  declare label: string;

  declare description: string;

  declare accessibleName: string;

  declare disabled: boolean;

  declare readonly: boolean;

  declare plaintext: boolean;

  declare clamp: boolean;

  declare allowNegative: boolean;

  declare decimals: number | undefined;

  declare roundingMode: 'round' | 'floor' | 'ceil' | 'trunc';

  constructor() {
    super();
    this.name = '';
    this.value = null;
    this.step = 1;
    this.integer = false;
    this.valueType = 'number';
    this.exact = null;
    this.repeat = false;
    this.acceleration = 1;
    this.paste = true;
    this.pasteMode = 'parse';
    this.allowIntermediate = false;
    this.suggestions = '';
    this.history = false;
    this.maxPoints = 100;
    this.allowExpressions = false;
    this.rangeBar = false;
    this.rangeBarEditable = false;
    this.link = '';
    this.dependsOn = '';
    this.showValid = false;
    this.valid = false;
    this.pending = false;
    this.asyncError = '';
    this.recent = [];
    this.label = '';
    this.description = '';
    this.accessibleName = '';
    this.disabled = false;
    this.readonly = false;
    this.plaintext = false;
    this.clamp = true;
    this.allowNegative = true;
    this.roundingMode = 'round';
  }
}
