import type { WarCurrencyInputDefinitions } from './money.js';
import { historicalCurrencies, historicalDefinitions, historicalRules } from './historical.js';
import { codes } from './currency-input-codes.js';
import { evaluateExpression, CalculatorError } from './calculator.js';
import { getCurrencyInputHost } from './currency-input-host.js';
import { CurrencyInputBaseMoney } from './currency-input-base-money.js';

/** Historical rules and the calculator popup of the currency input. */
export abstract class CurrencyInputBaseCalculator extends CurrencyInputBaseMoney {
  /** Custom definitions plus the historical rules of `asOf`. */
  private get rules(): WarCurrencyInputDefinitions | undefined {
    const host = getCurrencyInputHost(this);
    if (host.asOf === undefined) return host.customCurrencies;
    const history = { ...historicalCurrencies, ...host.historicalCurrencies };
    const historic = historicalDefinitions(
      [this.currency, ...codes(host.allowedCurrencies)],
      host.asOf,
      history,
    );
    return Object.keys(historic).length
      ? { ...historic, ...host.customCurrencies }
      : host.customCurrencies;
  }

  /** Whether `asOf` falls outside the periods of the current currency. */
  get historicalFallback(): boolean {
    const host = getCurrencyInputHost(this);
    if (host.asOf === undefined) return false;
    return (
      historicalRules(this.currency, host.asOf, {
        ...historicalCurrencies,
        ...host.historicalCurrencies,
      })?.fallback ?? false
    );
  }

  /** Evaluates an expression exactly in the decimals of the currency. */
  calculate(expression: string): string | null {
    const host = getCurrencyInputHost(this);
    try {
      const result = evaluateExpression(expression, this.minorUnitDigits);
      host.calculatorProblem = '';
      return result;
    } catch (error) {
      host.calculatorProblem =
        error instanceof CalculatorError && error.reason === 'division'
          ? 'Cannot divide by zero'
          : 'Not a valid calculation';
      return null;
    }
  }

  openCalculator(): void {
    const host = getCurrencyInputHost(this);
    host.calculatorText = this.getDecimal() ?? '';
    host.calculatorProblem = '';
    host.calculatorOpen = true;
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
    const host = getCurrencyInputHost(this);
    const result = this.calculate(host.calculatorText);
    if (result === null) {
      this.requestUpdate();
      return false;
    }
    host.setValue(Number(result));
    if (host.calculatorHistory)
      host.calculatorLog = [
        { expression: host.calculatorText, result },
        ...host.calculatorLog,
      ].slice(0, 5);
    this.finishCalculator(true, result);
    return true;
  }

  private finishCalculator(applied: boolean, result: string | null): void {
    const host = getCurrencyInputHost(this);
    const expression = host.calculatorText;
    host.calculatorOpen = false;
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

  /** Names the year and the currency of the rules in use. */
  asOfText(): string {
    const host = getCurrencyInputHost(this);
    if (host.asOf === undefined) return '';
    const rules = historicalRules(this.currency, host.asOf, {
      ...historicalCurrencies,
      ...host.historicalCurrencies,
    });
    const name = rules?.name ?? this.currency;
    return `Amounts as of ${host.asOf}: ${name}${rules?.fallback ? ' (nearest known period)' : ''}`;
  }

  private allows(code: string): boolean {
    const host = getCurrencyInputHost(this);
    const allowed = codes(host.allowedCurrencies);
    return !allowed.length || allowed.includes(code);
  }
}
