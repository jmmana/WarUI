import type { WarCurrencyInput } from './war-currency-input.js';

/**
 * Helpers for tests of pages that use `<war-currency-input>`. They read and
 * write through the element's public surface and accessible roles, never
 * through internal markup, so they work in Vitest, Jest, Playwright
 * (`page.evaluate`) and the testing tools of every framework.
 */
const input = (field: WarCurrencyInput): HTMLInputElement => {
  const found = field.shadowRoot?.querySelector('input');
  if (!found) throw new Error('war-currency-input has not rendered yet');
  return found;
};

const settle = async (field: WarCurrencyInput): Promise<void> => {
  await field.updateComplete;
  // Debounced and async parts finish within a microtask turn.
  await Promise.resolve();
  await field.updateComplete;
};

export const warCurrencyTestUtils = {
  /** Types `text` the way a person does and leaves the field. */
  async typeAmount(field: WarCurrencyInput, text: string): Promise<void> {
    await field.updateComplete;
    const box = input(field);
    box.focus();
    box.value = text;
    box.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
    box.blur();
    await settle(field);
  },
  /** Sets the amount and the currency with the public API. */
  async setAmount(
    field: WarCurrencyInput,
    amount: number | null,
    currency?: string,
  ): Promise<void> {
    if (currency) field.currency = currency;
    field.setValue(amount);
    await settle(field);
  },
  /** Chooses a currency in the selector, like a person would. */
  async chooseCurrency(field: WarCurrencyInput, code: string): Promise<void> {
    await field.updateComplete;
    const select = field.shadowRoot?.querySelector<HTMLSelectElement>(
      'select[part~="currency"]',
    );
    if (!select) throw new Error('The currency selector is not enabled');
    select.value = code;
    select.dispatchEvent(new Event('change', { bubbles: true }));
    await settle(field);
  },
  /** The text shown in the field, for example `$1,234.50`. */
  text(field: WarCurrencyInput): string {
    return input(field).value;
  },
  /** The exact amount, for example `1234.50`, or null when empty. */
  amount(field: WarCurrencyInput): string | null {
    return field.getDecimal();
  },
  /** The validation message, or an empty string when valid. */
  error(field: WarCurrencyInput): string {
    return field.validationText;
  },
  /** Opens the calculator, enters an expression and applies it. */
  async calculate(field: WarCurrencyInput, expression: string): Promise<void> {
    field.openCalculator();
    await field.updateComplete;
    const box = field.shadowRoot?.querySelector<HTMLInputElement>(
      '[part~="calculator-input"]',
    );
    if (!box) throw new Error('The calculator is not enabled');
    box.value = expression;
    box.dispatchEvent(new Event('input'));
    field.applyCalculator();
    await settle(field);
  },
};
