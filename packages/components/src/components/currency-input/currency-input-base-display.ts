import type { WarCurrencyInputDefinition } from './money.js';
import { codes } from './currency-input-codes.js';
import { type PropertyValues } from 'lit';
import { minorDigits } from './money.js';
import { getCurrencyInputHost } from './currency-input-host.js';
import { CurrencyInputBaseCalculator } from './currency-input-base-calculator.js';

/** Typing, parsing, display, limits and value setting of the currency input.
 *
 * @csspart currency - Currency selector.
 * @csspart presets - Quick amount buttons.
 * @csspart sign - Sign toggle button.
 * @csspart calculator - Calculator popup.
 * @csspart calculator-button - Button that opens the calculator.
 * @csspart as-of - Names the year of the rules in use.
 * @fires war-currency-change - The currency changed. Detail: `{ from, to, value }`. Cancel it when `conversion-policy` is `ask`.
 * @fires war-calculator-result - The calculator closed. Detail: `{ expression, result, applied }`.
 */
export abstract class CurrencyInputBaseDisplay extends CurrencyInputBaseCalculator {
  private groupWhileTyping(event: Event): void {
    const host = getCurrencyInputHost(this);
    const input = event.target as HTMLInputElement;
    if (!host.liveFormat || input.tagName !== 'INPUT') return;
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

  /** Currencies of the selector: favourites first. */
  get currencies(): string[] {
    const host = getCurrencyInputHost(this);
    const list = codes(host.allowedCurrencies);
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
          ...Object.keys(host.rules ?? {}),
        ];
    const first = codes(host.favoriteCurrencies).filter((c) => all.includes(c));
    return [...new Set([...first, ...all])];
  }

  override parse(input: string): number | null {
    const host = getCurrencyInputHost(this);
    let text = input.trim();
    const symbol = host.rules?.[this.currency]?.symbol;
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
    const host = getCurrencyInputHost(this);
    if (value === null) return '';
    if (value === 0 && host.zeroDisplay)
      return host.zeroDisplay === 'dash' ? '—' : '';
    if (this.formatter) return super.display(value);
    const negative = value < 0;
    let text = this.formatAmount(value);
    if (negative)
      text =
        host.negativeStyle === 'parentheses'
          ? `(${text})`
          : host.negativeStyle === 'trailing'
            ? `${text}-`
            : `-${text}`;
    return `${this.prefix}${text}${this.suffix}`;
  }

  /** Formats the absolute amount with the currency symbol and separators. */
  private formatAmount(value: number): string {
    const host = getCurrencyInputHost(this);
    const custom = host.rules?.[this.currency];
    let text: string;
    try {
      const options = this.amountFormatOptions(custom);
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
        } else if (part.type === 'group' && host.groupSeparator)
          body += host.groupSeparator;
        else if (part.type !== 'literal' || parts.length === 1)
          body += part.value;
      }
      const spaced = parts.some((p) => p.type === 'literal' && !p.value.trim());
      const space =
        host.symbolSpacing === 'space' ||
        (!host.symbolSpacing && (spaced || Boolean(custom)))
          ? ' '
          : '';
      const first = host.symbolPosition
        ? host.symbolPosition === 'before'
        : before;
      text = first ? symbol + space + body : body + space + symbol;
    } catch {
      text = String(Math.abs(value));
    }
    return text;
  }

  /** Intl options of the amount for the current currency and notation. */
  private amountFormatOptions(
    custom: WarCurrencyInputDefinition | undefined,
  ): Intl.NumberFormatOptions {
    const host = getCurrencyInputHost(this);
    const digits = this.minorUnitDigits;
    return {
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
              minimumFractionDigits: host.trimZeros ? 0 : digits,
              maximumFractionDigits: digits,
            }),
        ...(this.numberingSystem
          ? { numberingSystem: this.numberingSystem }
          : {}),
        ...(host.grouping === 'none' ? { useGrouping: false } : {}),
    };
  }

  protected override limit(value: number): number {
    const host = getCurrencyInputHost(this);
    let next = super.limit(value);
    const step = host.stepMultiple;
    if (host.snapToStep && step)
      next = Number((Math.round(next / step) * step).toPrecision(15));
    return next;
  }

  /** Message of the currency rules, or an empty string. */
  private currencyProblem(): string {
    const host = getCurrencyInputHost(this);
    const value = this.value;
    if (host.rejected) return this.text_('rejected');
    if (value === null) return '';
    if (host.noZero && value === 0) return this.text_('zero');
    if (!this.allowNegative && value < 0) return this.text_('negative');
    const step = host.stepMultiple;
    if (step && Math.abs(value / step - Math.round(value / step)) > 1e-9)
      return `${this.text_('multiple')} ${this.display(step)}`;
    const integers = Math.trunc(Math.abs(value)).toString().length;
    if (host.maxIntegerDigits && integers > host.maxIntegerDigits)
      return `${this.text_('digits')} ${host.maxIntegerDigits}`;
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
    const host = getCurrencyInputHost(this);
    const outside =
      value !== null &&
      ((this.min !== undefined && value < this.min) ||
        (this.max !== undefined && value > this.max));
    host.rejected = false;
    if (outside && host.outOfRange === 'reject') {
      host.rejected = true;
      this.requestUpdate();
      return;
    }
    super.setValue(value);
  }

  protected override willUpdate(changed: PropertyValues): void {
    const host = getCurrencyInputHost(this);
    if (changed.has('outOfRange') && host.outOfRange)
      this.clamp = host.outOfRange === 'clamp';
    if (
      changed.has('currency') ||
      changed.has('customCurrencies') ||
      changed.has('asOf') ||
      changed.has('historicalCurrencies')
    ) {
      if (changed.has('decimals') && this.decimals !== undefined)
        host.ownDecimals = true;
      // The base class rounds with `decimals`, so it follows the currency.
      if (!host.ownDecimals)
        this.decimals = minorDigits(this.currency, host.rules);
    }
    if (changed.has('asOf') || changed.has('currency')) {
      if (
        host.asOf !== undefined &&
        (!this.description || host.autoDescription)
      ) {
        this.description = this.asOfText();
        host.autoDescription = true;
      } else if (host.asOf === undefined && host.autoDescription) {
        this.description = '';
        host.autoDescription = false;
      }
    }
    super.willUpdate(changed);
  }

}
