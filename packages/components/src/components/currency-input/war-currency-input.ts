import { css, html, nothing, type PropertyValues } from 'lit';
import { defineWarElement } from '../../base/registration.js';
import { WarNumericTextBox } from '../numeric-text-box/war-numeric-text-box.js';
import { CalculatorError, evaluateExpression } from './calculator.js';
import {
  historicalCurrencies,
  historicalDefinitions,
  historicalRules,
  type WarCurrencyInputHistory,
} from './historical.js';
import {
  addMoney,
  allocateMoney,
  fromMinor,
  minorDigits,
  toMinor,
  type WarCurrencyInputDefinitions,
  type WarCurrencyInputMoney,
} from './money.js';

export type WarCurrencyInputConversion = 'keep' | 'convert' | 'ask';
export type WarCurrencyInputNegative = 'minus' | 'parentheses' | 'trailing';
export type WarCurrencyInputOutOfRange = 'clamp' | 'reject' | 'flag';

export interface WarCurrencyInputChange {
  from: string;
  to: string;
  value: number | null;
}

const codes = (list: string): string[] => list.split(/[\s,]+/).filter(Boolean);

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
export class WarCurrencyInput extends WarNumericTextBox {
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

  static override styles = [
    WarNumericTextBox.styles,
    css`
      .money {
        display: flex;
        flex-wrap: wrap;
        gap: 4px;
        margin-block-start: 4px;
      }
      .money button,
      .money select {
        font: inherit;
        min-height: 2em;
      }
    `,
  ].flat();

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
  private calculatorOpen = false;
  private calculatorText = '';
  private calculatorLog: { expression: string; result: string }[] = [];
  private calculatorProblem = '';
  private autoDescription = false;
  private scrubFrom: number | null = null;

  private rejected = false;
  private ownDecimals = false;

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

  override connectedCallback(): void {
    super.connectedCallback();
    const root = this.shadowRoot!;
    const typed = (event: Event) => this.groupWhileTyping(event);
    const down = (event: Event) => {
      const { clientX, pointerId, target } = event as PointerEvent;
      const label = (target as Element).closest?.('[part~="label"]');
      if (!this.scrub || !label) return;
      event.preventDefault();
      label.setPointerCapture?.(pointerId);
      this.scrubFrom = clientX;
    };
    const move = (event: Event) => {
      if (this.scrubFrom === null) return;
      // One step for every eight pixels, the same as one arrow key press.
      const x = (event as PointerEvent).clientX;
      const steps = Math.trunc((x - this.scrubFrom) / 8);
      if (!steps) return;
      this.scrubFrom += steps * 8;
      this.stepBy(steps);
    };
    const up = () => (this.scrubFrom = null);
    const listeners = [
      ['input', typed],
      ['pointerdown', down],
      ['pointermove', move],
      ['pointerup', up],
      ['pointercancel', up],
    ] as const;
    for (const [type, listener] of listeners)
      root.addEventListener(type, listener);
    this.disposables.add(() => {
      for (const [type, listener] of listeners)
        root.removeEventListener(type, listener);
    });
  }

  private groupWhileTyping(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (!this.liveFormat || input.tagName !== 'INPUT') return;
    if ((event as InputEvent).isComposing) return;
    const { decimal, group } = this.separators();
    const text = input.value.split(group).join('');
    const match = /^(-?)(\d+)(.*)$/.exec(text);
    if (!match || (match[3] && !match[3].startsWith(decimal))) return;
    const [, sign = '', whole = '', rest = ''] = match;
    const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, group);
    const next = sign + grouped + rest;
    if (next === input.value) return;
    const caret = input.selectionStart ?? input.value.length;
    let kept = input.value.slice(0, caret).split(group).join('').length;
    let index = 0;
    while (index < next.length && kept > 0) if (next[index++] !== group) kept--;
    input.value = next;
    input.setSelectionRange(index, index);
    this.draft = next;
  }

  /** Decimal places of the current currency. */
  get minorUnitDigits(): number {
    return this.decimals ?? minorDigits(this.currency, this.rules);
  }

  /** The amount as an exact decimal string, or null when empty. */
  getDecimal(): string | null {
    if (this.value === null) return null;
    return this.exact ?? this.value.toFixed(this.minorUnitDigits);
  }

  /** The amount in minor units, such as cents. */
  get minorUnits(): number | null {
    const decimal = this.getDecimal();
    return decimal === null
      ? null
      : Number(toMinor(decimal, this.minorUnitDigits));
  }

  set minorUnits(units: number | null) {
    this.setValue(
      units === null
        ? null
        : Number(fromMinor(BigInt(Math.round(units)), this.minorUnitDigits)),
    );
  }

  /** Amount and currency together, so they cannot get out of step. */
  get money(): WarCurrencyInputMoney | null {
    const amount = this.getDecimal();
    return amount === null ? null : { amount, currency: this.currency };
  }

  set money(next: WarCurrencyInputMoney | null) {
    if (next) this.currency = next.currency;
    this.setValue(next ? Number(next.amount) : null);
  }

  toJSON(): WarCurrencyInputMoney | null {
    return this.money;
  }

  /** `EUR 1234.50`, or an empty string. */
  toMoneyString(): string {
    const money = this.money;
    return money ? `${money.currency} ${money.amount}` : '';
  }

  /** Reads `EUR 1234.50` or `1234.50 EUR`; false when it cannot. */
  fromMoneyString(text: string): boolean {
    const code = /\b[A-Z]{3}\b/.exec(text)?.[0];
    const amount = /-?\d+(\.\d+)?/.exec(text)?.[0];
    if (!code || !amount) return false;
    this.money = { amount, currency: code };
    return true;
  }

  allocate(ratios: number | readonly number[]): string[] {
    const amount = this.getDecimal();
    return amount === null
      ? []
      : allocateMoney(amount, ratios, this.minorUnitDigits);
  }

  /** Adds exactly in minor units. */
  addAmount(amount: string | number): void {
    this.setValue(
      Number(addMoney(this.getDecimal() ?? '0', amount, this.minorUnitDigits)),
    );
  }

  toggleSign(): void {
    if (this.allowNegative && this.value) this.setValue(-this.value);
  }

  /** Changes currency following `conversionPolicy`. */
  changeCurrency(next: string): void {
    const from = this.currency;
    if (next === from || !this.allows(next)) return;
    const detail = { from, to: next, value: this.value };
    const accepted = this.emit<WarCurrencyInputChange>(
      'currency-change',
      detail,
      { cancelable: this.conversionPolicy === 'ask' },
    );
    if (!accepted) {
      this.requestUpdate();
      return;
    }
    const a = this.rates?.[from];
    const b = this.rates?.[next];
    const convert =
      this.conversionPolicy === 'convert' && a && b && this.value !== null
        ? (this.value / a) * b
        : undefined;
    this.currency = next;
    if (convert !== undefined)
      this.setValue(Number(convert.toFixed(minorDigits(next, this.rules))));
  }

  /** Custom definitions plus the historical rules of `asOf`. */
  private get rules(): WarCurrencyInputDefinitions | undefined {
    if (this.asOf === undefined) return this.customCurrencies;
    const history = { ...historicalCurrencies, ...this.historicalCurrencies };
    const historic = historicalDefinitions(
      [this.currency, ...codes(this.allowedCurrencies)],
      this.asOf,
      history,
    );
    return Object.keys(historic).length
      ? { ...historic, ...this.customCurrencies }
      : this.customCurrencies;
  }

  /** Whether `asOf` falls outside the periods of the current currency. */
  get historicalFallback(): boolean {
    if (this.asOf === undefined) return false;
    return (
      historicalRules(this.currency, this.asOf, {
        ...historicalCurrencies,
        ...this.historicalCurrencies,
      })?.fallback ?? false
    );
  }

  /** Evaluates an expression exactly in the decimals of the currency. */
  calculate(expression: string): string | null {
    try {
      const result = evaluateExpression(expression, this.minorUnitDigits);
      this.calculatorProblem = '';
      return result;
    } catch (error) {
      this.calculatorProblem =
        error instanceof CalculatorError && error.reason === 'division'
          ? 'Cannot divide by zero'
          : 'Not a valid calculation';
      return null;
    }
  }

  openCalculator(): void {
    this.calculatorText = this.getDecimal() ?? '';
    this.calculatorProblem = '';
    this.calculatorOpen = true;
    this.requestUpdate();
    void this.updateComplete.then(() =>
      this.renderRoot
        .querySelector<HTMLInputElement>('[part~="calculator-input"]')
        ?.focus(),
    );
  }

  /** Closes the calculator; the field keeps its amount unless `apply`. */
  closeCalculator(apply = false): void {
    if (apply) this.applyCalculator();
    else this.finishCalculator(false, null);
  }

  /** Puts the result of the expression into the field and closes. */
  applyCalculator(): boolean {
    const result = this.calculate(this.calculatorText);
    if (result === null) {
      this.requestUpdate();
      return false;
    }
    this.setValue(Number(result));
    if (this.calculatorHistory)
      this.calculatorLog = [
        { expression: this.calculatorText, result },
        ...this.calculatorLog,
      ].slice(0, 5);
    this.finishCalculator(true, result);
    return true;
  }

  private finishCalculator(applied: boolean, result: string | null): void {
    const expression = this.calculatorText;
    this.calculatorOpen = false;
    this.dispatchEvent(
      new CustomEvent('war-calculator-result', {
        detail: { expression, result, applied },
        bubbles: true,
        composed: true,
      }),
    );
    this.requestUpdate();
    void this.updateComplete.then(() =>
      this.renderRoot
        .querySelector<HTMLElement>('[part~="calculator-button"]')
        ?.focus(),
    );
  }

  private renderCalculator() {
    if (!this.calculator) return nothing;
    const label = `${this.label || 'Amount'}: calculator`;
    const preview = this.calculatorOpen
      ? this.calculate(this.calculatorText)
      : null;
    const keys = [
      '7',
      '8',
      '9',
      '÷',
      '4',
      '5',
      '6',
      '×',
      '1',
      '2',
      '3',
      '-',
      '0',
      '.',
      '⌫',
      '+',
    ];
    return html`<button
        type="button"
        part="calculator-button"
        aria-haspopup="dialog"
        aria-expanded=${this.calculatorOpen ? 'true' : 'false'}
        aria-label=${label}
        ?disabled=${this.disabled || this.readonly}
        @click=${() =>
          this.calculatorOpen ? this.closeCalculator() : this.openCalculator()}
      >
        ±×
      </button>
      ${
        this.calculatorOpen
          ? html`<div
              part="calculator"
              role="dialog"
              aria-label=${label}
              @keydown=${(event: KeyboardEvent) => {
                if (event.key === 'Escape') {
                  event.stopPropagation();
                  this.closeCalculator();
                }
              }}
            >
              <input
                part="calculator-input"
                inputmode="decimal"
                aria-label="Expression"
                aria-invalid=${this.calculatorProblem ? 'true' : 'false'}
                .value=${this.calculatorText}
                @input=${(event: Event) => {
                  this.calculatorText = (
                    event.target as HTMLInputElement
                  ).value;
                  this.calculate(this.calculatorText);
                  this.requestUpdate();
                }}
                @keydown=${(event: KeyboardEvent) => {
                  if (event.key === 'Enter') {
                    event.preventDefault();
                    this.applyCalculator();
                  }
                }}
              />
              <output part="calculator-result" aria-live="polite">
                ${
                  this.calculatorProblem ||
                  (preview === null ? '' : `= ${preview}`)
                }
              </output>
              <span part="calculator-keys" role="group" aria-label="Keys">
                ${keys.map(
                  (key) =>
                    html`<button
                      type="button"
                      @click=${() => {
                        this.calculatorText =
                          key === '⌫'
                            ? this.calculatorText.slice(0, -1)
                            : this.calculatorText + key;
                        this.calculate(this.calculatorText);
                        this.requestUpdate();
                      }}
                    >
                      ${key}
                    </button>`,
                )}
                <button
                  type="button"
                  @click=${() => {
                    this.calculatorText = '';
                    this.calculatorProblem = '';
                    this.requestUpdate();
                  }}
                >
                  C
                </button>
              </span>
              ${
                this.calculatorHistory && this.calculatorLog.length
                  ? html`<ol part="calculator-history" aria-label="History">
                      ${this.calculatorLog.map(
                        (entry) =>
                          html`<li>
                            <button
                              type="button"
                              @click=${() => {
                                this.calculatorText = entry.result;
                                this.requestUpdate();
                              }}
                            >
                              ${entry.expression} = ${entry.result}
                            </button>
                          </li>`,
                      )}
                    </ol>`
                  : nothing
              }
              <button
                type="button"
                part="calculator-apply"
                @click=${() => this.applyCalculator()}
              >
                Apply
              </button>
              <button type="button" @click=${() => this.closeCalculator()}>
                Cancel
              </button>
            </div>`
          : nothing
      }`;
  }

  /** Names the year and the currency of the rules in use. */
  asOfText(): string {
    if (this.asOf === undefined) return '';
    const rules = historicalRules(this.currency, this.asOf, {
      ...historicalCurrencies,
      ...this.historicalCurrencies,
    });
    const name = rules?.name ?? this.currency;
    return `Amounts as of ${this.asOf}: ${name}${rules?.fallback ? ' (nearest known period)' : ''}`;
  }

  private allows(code: string): boolean {
    const allowed = codes(this.allowedCurrencies);
    return !allowed.length || allowed.includes(code);
  }

  /** Currencies of the selector: favourites first. */
  get currencies(): string[] {
    const list = codes(this.allowedCurrencies);
    const all = list.length
      ? list
      : [
          'USD',
          'EUR',
          'GBP',
          'JPY',
          'CHF',
          'COP',
          'MXN',
          ...Object.keys(this.rules ?? {}),
        ];
    const first = codes(this.favoriteCurrencies).filter((c) => all.includes(c));
    return [...new Set([...first, ...all])];
  }

  override parse(input: string): number | null {
    let text = input.trim();
    const symbol = this.rules?.[this.currency]?.symbol;
    if (symbol) text = text.split(symbol).join('').trim();
    const negative = /^\(.*\)$/.test(text) || /\d\s*[-−]$/.test(text);
    if (negative) text = `-${text.replace(/[()]|[-−]\s*$/g, '')}`;
    // "12.5" in a comma locale is a decimal; "12.500" stays grouped.
    const other = this.separators().decimal === ',' ? '.' : ',';
    const lone = new RegExp(`^-?\\d+\\${other}(\\d{1,2}|\\d{4,})$`);
    if (lone.test(text)) text = text.replace(other, this.separators().decimal);
    return super.parse(text);
  }

  override display(value: number | null): string {
    if (value === null) return '';
    if (value === 0 && this.zeroDisplay)
      return this.zeroDisplay === 'dash' ? '—' : '';
    if (this.formatter) return super.display(value);
    const custom = this.rules?.[this.currency];
    const digits = this.minorUnitDigits;
    const negative = value < 0;
    let text: string;
    try {
      const options: Intl.NumberFormatOptions = {
        ...(custom
          ? {}
          : {
              style: 'currency',
              currency: this.currency,
              currencyDisplay: this.currencyDisplay,
            }),
        ...(this.notation || this.abbreviate
          ? { notation: this.notation || 'compact' }
          : {
              minimumFractionDigits: this.trimZeros ? 0 : digits,
              maximumFractionDigits: digits,
            }),
        ...(this.numberingSystem
          ? { numberingSystem: this.numberingSystem }
          : {}),
        ...(this.grouping === 'none' ? { useGrouping: false } : {}),
      };
      const parts = new Intl.NumberFormat(
        this.activeLocale,
        options,
      ).formatToParts(Math.abs(value));
      let symbol = custom?.symbol ?? '';
      let before = !custom;
      let body = '';
      for (const [index, part] of parts.entries()) {
        if (part.type === 'currency') {
          symbol = part.value;
          before = index === 0;
        } else if (part.type === 'group' && this.groupSeparator)
          body += this.groupSeparator;
        else if (part.type !== 'literal' || parts.length === 1)
          body += part.value;
      }
      const spaced = parts.some((p) => p.type === 'literal' && !p.value.trim());
      const space =
        this.symbolSpacing === 'space' ||
        (!this.symbolSpacing && (spaced || Boolean(custom)))
          ? ' '
          : '';
      const first = this.symbolPosition
        ? this.symbolPosition === 'before'
        : before;
      text = first ? symbol + space + body : body + space + symbol;
    } catch {
      text = String(Math.abs(value));
    }
    if (negative)
      text =
        this.negativeStyle === 'parentheses'
          ? `(${text})`
          : this.negativeStyle === 'trailing'
            ? `${text}-`
            : `-${text}`;
    return `${this.prefix}${text}${this.suffix}`;
  }

  protected override limit(value: number): number {
    let next = super.limit(value);
    const step = this.stepMultiple;
    if (this.snapToStep && step)
      next = Number((Math.round(next / step) * step).toPrecision(15));
    return next;
  }

  /** Message of the currency rules, or an empty string. */
  private currencyProblem(): string {
    const value = this.value;
    if (this.rejected) return this.text_('rejected');
    if (value === null) return '';
    if (this.noZero && value === 0) return this.text_('zero');
    if (!this.allowNegative && value < 0) return this.text_('negative');
    const step = this.stepMultiple;
    if (step && Math.abs(value / step - Math.round(value / step)) > 1e-9)
      return `${this.text_('multiple')} ${this.display(step)}`;
    const integers = Math.trunc(Math.abs(value)).toString().length;
    if (this.maxIntegerDigits && integers > this.maxIntegerDigits)
      return `${this.text_('digits')} ${this.maxIntegerDigits}`;
    return '';
  }

  private text_(key: string): string {
    const english: Record<string, string> = {
      rejected: 'That amount is outside the allowed range.',
      zero: 'Enter an amount other than zero.',
      negative: 'The amount cannot be negative.',
      multiple: 'Use a multiple of',
      digits: 'Largest number of whole digits:',
    };
    return this.messages?.[key as never] ?? english[key]!;
  }

  protected override customMessage(): string {
    return super.customMessage() || this.currencyProblem();
  }

  override setValue(value: number | null): void {
    const outside =
      value !== null &&
      ((this.min !== undefined && value < this.min) ||
        (this.max !== undefined && value > this.max));
    this.rejected = false;
    if (outside && this.outOfRange === 'reject') {
      this.rejected = true;
      this.requestUpdate();
      return;
    }
    super.setValue(value);
  }

  protected override willUpdate(changed: PropertyValues): void {
    if (changed.has('outOfRange') && this.outOfRange)
      this.clamp = this.outOfRange === 'clamp';
    if (
      changed.has('currency') ||
      changed.has('customCurrencies') ||
      changed.has('asOf') ||
      changed.has('historicalCurrencies')
    ) {
      if (changed.has('decimals') && this.decimals !== undefined)
        this.ownDecimals = true;
      // The base class rounds with `decimals`, so it follows the currency.
      if (!this.ownDecimals)
        this.decimals = minorDigits(this.currency, this.rules);
    }
    if (changed.has('asOf') || changed.has('currency')) {
      if (
        this.asOf !== undefined &&
        (!this.description || this.autoDescription)
      ) {
        this.description = this.asOfText();
        this.autoDescription = true;
      } else if (this.asOf === undefined && this.autoDescription) {
        this.description = '';
        this.autoDescription = false;
      }
    }
    super.willUpdate(changed);
  }

  override render() {
    const presets = codes(this.amountPresets).map(Number);
    const locked = this.disabled || this.readonly;
    return html`${super.render()}${
      this.currencySelector ||
      presets.length ||
      this.signToggle ||
      this.calculator ||
      this.asOf !== undefined
        ? html`<div class="money">
            ${
              this.currencySelector
                ? html`<select
                    part="currency"
                    aria-label=${`${this.label || 'Amount'}: currency`}
                    ?disabled=${locked}
                    @change=${(event: Event) => {
                      const select = event.target as HTMLSelectElement;
                      this.changeCurrency(select.value);
                      select.value = this.currency;
                    }}
                  >
                    ${this.currencies.map(
                      (code) =>
                        html`<option
                          value=${code}
                          ?selected=${code === this.currency}
                        >
                          ${code} ${this.rules?.[code]?.symbol ?? ''}
                        </option>`,
                    )}
                  </select>`
                : nothing
            }
            ${
              this.signToggle
                ? html`<button
                    type="button"
                    part="sign"
                    aria-label="Change sign"
                    ?disabled=${locked || !this.allowNegative}
                    @click=${() => this.toggleSign()}
                  >
                    ±
                  </button>`
                : nothing
            }
            ${this.renderCalculator()}
            ${
              this.asOf !== undefined
                ? html`<span part="as-of" id="as-of">${this.asOfText()}</span>`
                : nothing
            }
            ${
              presets.length
                ? html`<span
                    part="presets"
                    role="group"
                    aria-label="Quick amounts"
                  >
                    ${presets.map(
                      (amount) =>
                        html`<button
                          type="button"
                          ?disabled=${locked}
                          @click=${() =>
                            this.presetMode === 'add'
                              ? this.addAmount(amount)
                              : this.setValue(amount)}
                        >
                          ${this.presetMode === 'add' ? '+' : ''}${this.display(amount)}
                        </button>`,
                    )}
                  </span>`
                : nothing
            }
          </div>`
        : nothing
    }`;
  }
}

defineWarElement('currency-input', WarCurrencyInput);

declare global {
  interface HTMLElementTagNameMap {
    'war-currency-input': WarCurrencyInput;
  }
}
