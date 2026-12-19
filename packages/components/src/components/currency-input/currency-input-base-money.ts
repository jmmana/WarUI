import { minorDigits, toMinor, fromMinor, type WarCurrencyInputMoney, allocateMoney, addMoney } from './money.js';
import type { WarCurrencyInputChange } from './currency-input-types.js';
import { getCurrencyInputHost } from './currency-input-host.js';
import { CurrencyInputBaseState } from './currency-input-base-state.js';

/** Money values, minor units, allocation and currency changes of the currency input. */
export abstract class CurrencyInputBaseMoney extends CurrencyInputBaseState {
  /** Decimal places of the current currency. */
  get minorUnitDigits(): number {
    const host = getCurrencyInputHost(this);
    return this.decimals ?? minorDigits(this.currency, host.rules);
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
    const host = getCurrencyInputHost(this);
    host.setValue(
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
    const host = getCurrencyInputHost(this);
    if (next) this.currency = next.currency;
    host.setValue(next ? Number(next.amount) : null);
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
    const host = getCurrencyInputHost(this);
    host.setValue(
      Number(addMoney(this.getDecimal() ?? '0', amount, this.minorUnitDigits)),
    );
  }

  toggleSign(): void {
    const host = getCurrencyInputHost(this);
    if (this.allowNegative && this.value) host.setValue(-this.value);
  }

  /** Changes currency following `conversionPolicy`. */
  changeCurrency(next: string): void {
    const host = getCurrencyInputHost(this);
    const from = this.currency;
    if (next === from || !host.allows(next)) return;
    const detail = { from, to: next, value: this.value };
    const accepted = this.emit<WarCurrencyInputChange>(
      'currency-change',
      detail,
      { cancelable: host.conversionPolicy === 'ask' },
    );
    if (!accepted) {
      this.requestUpdate();
      return;
    }
    const a = this.rates?.[from];
    const b = this.rates?.[next];
    const convert =
      host.conversionPolicy === 'convert' && a && b && this.value !== null
        ? (this.value / a) * b
        : undefined;
    this.currency = next;
    if (convert !== undefined)
      host.setValue(Number(convert.toFixed(minorDigits(next, host.rules))));
  }
}
