// @vitest-environment happy-dom
import { afterEach, describe, expect, it } from 'vitest';
import { evaluateExpression } from './calculator.js';
import { bindCurrencyForm } from './form-binding.js';
import { warCurrencyTestUtils } from './currency-test-utils.js';
import {
  createReferenceFields,
  referenceDirections,
  referenceStates,
  referenceThemes,
} from './reference-states.js';
import { historicalRules } from './historical.js';
import { addMoney, allocateMoney, toMinor } from './money.js';
import { WarCurrencyInput } from './war-currency-input.js';

async function field(
  props: Partial<WarCurrencyInput> = {},
): Promise<WarCurrencyInput> {
  const element = new WarCurrencyInput();
  Object.assign(element, { label: 'Amount', locale: 'en-US' }, props);
  document.body.append(element);
  await element.updateComplete;
  return element;
}

afterEach(() => document.body.replaceChildren());

describe('money', () => {
  it('adds and splits exactly', () => {
    expect(addMoney('0.1', '0.2')).toBe('0.30');
    expect(allocateMoney('100', 3)).toEqual(['33.34', '33.33', '33.33']);
    expect(allocateMoney('-0.05', [1, 1])).toEqual(['-0.03', '-0.02']);
    expect(toMinor('2.5', 0, 'half-even')).toBe(2n);
    expect(toMinor('2.675', 2)).toBe(268n);
  });
});

describe('war-currency-input', () => {
  it('takes decimals and symbol from the currency', async () => {
    const element = await field({ currency: 'JPY', value: 1234 });
    expect(element.display(1234)).toBe('¥1,234');
    element.currency = 'KWD';
    await element.updateComplete;
    expect(element.minorUnitDigits).toBe(3);
  });

  it('reads accounting negatives and shows them', async () => {
    const element = await field({ negativeStyle: 'parentheses' });
    expect(element.parse('($1,200.50)')).toBe(-1200.5);
    expect(element.display(-5)).toBe('($5.00)');
  });

  it('converts on currency change only when told to', async () => {
    const element = await field({
      value: 10,
      conversionPolicy: 'convert',
      rates: { USD: 1, EUR: 0.5 },
    });
    element.changeCurrency('EUR');
    expect(element.value).toBe(5);
  });

  it('flags currency rules', async () => {
    const element = await field({ stepMultiple: 5, value: 7 });
    expect(element.validationText).toContain('multiple');
  });
});

describe('war-currency-input typing aids', () => {
  it('groups while typing and keeps the caret beside its digit', async () => {
    const field = document.createElement('war-currency-input');
    field.locale = 'en-US';
    field.liveFormat = true;
    document.body.append(field);
    await field.updateComplete;
    const input = field.shadowRoot!.querySelector('input')!;
    input.focus();
    input.value = '1234';
    input.setSelectionRange(2, 2);
    input.dispatchEvent(new Event('input', { bubbles: true }));
    expect(input.value).toBe('1,234');
    expect(input.selectionStart).toBe(3);
    field.remove();
  });
});

describe('calculator popup', () => {
  it('calculates with exact decimals and precedence', () => {
    expect(evaluateExpression('0.1 + 0.2')).toBe('0.30');
    expect(evaluateExpression('10 / 3', 2)).toBe('3.33');
    expect(evaluateExpression('2 + 3 × 4')).toBe('14.00');
    expect(evaluateExpression('-5 + 2.5 × 2', 1)).toBe('0.0');
    expect(evaluateExpression('12345678901234567.89 + 0.11')).toBe(
      '12345678901234568.00',
    );
    expect(() => evaluateExpression('1 / 0')).toThrow(/zero/);
    expect(() => evaluateExpression('1 +')).toThrow();
    expect(() => evaluateExpression('2 ** 3')).toThrow();
  });

  it('opens, applies on confirm and keeps history', async () => {
    const element = await field({
      calculator: true,
      calculatorHistory: true,
      value: 10,
    });
    const results: unknown[] = [];
    element.addEventListener('war-calculator-result', (event) =>
      results.push((event as CustomEvent).detail),
    );
    const open = element.shadowRoot!.querySelector<HTMLButtonElement>(
      '[part~="calculator-button"]',
    )!;
    expect(open.getAttribute('aria-haspopup')).toBe('dialog');
    open.click();
    await element.updateComplete;
    const dialog = element.shadowRoot!.querySelector('[part~="calculator"]')!;
    expect(dialog.getAttribute('role')).toBe('dialog');
    const input = dialog.querySelector<HTMLInputElement>('input')!;
    input.value = '10 + 0.2 + 0.1';
    input.dispatchEvent(new Event('input'));
    await element.updateComplete;
    expect(dialog.querySelector('output')!.textContent).toContain('10.30');
    expect(element.value).toBe(10);
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
    await element.updateComplete;
    expect(element.value).toBe(10.3);
    expect(
      element.shadowRoot!.querySelector('[part~="calculator"]'),
    ).toBeNull();
    expect(results).toEqual([
      { expression: '10 + 0.2 + 0.1', result: '10.30', applied: true },
    ]);
    open.click();
    await element.updateComplete;
    expect(
      element.shadowRoot!.querySelector('[part~="calculator-history"]')
        ?.textContent,
    ).toContain('10.30');
  });

  it('shows division by zero and closes without applying', async () => {
    const element = await field({ calculator: true, value: 5 });
    element.openCalculator();
    await element.updateComplete;
    const input = element.shadowRoot!.querySelector<HTMLInputElement>(
      '[part~="calculator-input"]',
    )!;
    input.value = '5 / 0';
    input.dispatchEvent(new Event('input'));
    await element.updateComplete;
    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(element.applyCalculator()).toBe(false);
    input.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }),
    );
    await element.updateComplete;
    expect(
      element.shadowRoot!.querySelector('[part~="calculator"]'),
    ).toBeNull();
    expect(element.value).toBe(5);
  });
});

describe('historical currencies', () => {
  it('switches the rules by year and falls back outside the periods', async () => {
    expect(historicalRules('ITL', 1990)).toMatchObject({
      decimals: 0,
      fallback: false,
    });
    expect(historicalRules('TRY', 1990)?.decimals).toBe(0);
    expect(historicalRules('TRY', 2010)).toMatchObject({
      decimals: 2,
      symbol: '₺',
    });
    expect(historicalRules('DEM', 2020)).toMatchObject({
      symbol: 'DM',
      fallback: true,
    });
    expect(historicalRules('USD', 1990)).toBeUndefined();
    const element = await field({ currency: 'TRY', value: 1500, asOf: 1995 });
    expect(element.minorUnitDigits).toBe(0);
    expect(element.display(1500)).toContain('TL');
    expect(element.description).toContain('1995');
    element.asOf = 2012;
    await element.updateComplete;
    expect(element.minorUnitDigits).toBe(2);
    expect(element.display(1500)).toContain('₺');
    element.asOf = undefined;
    await element.updateComplete;
    expect(element.description).toBe('');
  });

  it('accepts a table of its own', async () => {
    const element = await field({
      currency: 'XOF',
      asOf: 1950,
      historicalCurrencies: {
        XOF: [{ from: 1945, to: 1957, symbol: 'F.CFA', decimals: 0 }],
      },
    });
    expect(element.display(500)).toContain('F.CFA');
    expect(element.historicalFallback).toBe(false);
  });
});

describe('test utilities', () => {
  it('types, chooses a currency and reads text without internal selectors', async () => {
    const element = await field({
      currencySelector: true,
      allowedCurrencies: 'USD EUR',
    });
    await warCurrencyTestUtils.typeAmount(element, '1234.5');
    expect(warCurrencyTestUtils.amount(element)).toBe('1234.50');
    expect(warCurrencyTestUtils.text(element)).toContain('1,234.50');
    await warCurrencyTestUtils.chooseCurrency(element, 'EUR');
    expect(element.currency).toBe('EUR');
    await warCurrencyTestUtils.setAmount(element, 5, 'USD');
    expect(warCurrencyTestUtils.amount(element)).toBe('5.00');
    expect(warCurrencyTestUtils.error(element)).toBe('');
    await expect(
      warCurrencyTestUtils.calculate(element, '5 + 1'),
    ).rejects.toThrow(/not enabled/);
    element.calculator = true;
    await element.updateComplete;
    await warCurrencyTestUtils.calculate(element, '5 + 1.25');
    expect(warCurrencyTestUtils.amount(element)).toBe('6.25');
  });
});

describe('form library binding', () => {
  it('reports money, dirty, touched and resets', async () => {
    const element = await field({ value: 10 });
    const seen: unknown[] = [];
    let blurred = 0;
    const binding = bindCurrencyForm(element, {
      onChange: (money) => seen.push(money),
      onBlur: () => blurred++,
    });
    expect(binding.dirty).toBe(false);
    await warCurrencyTestUtils.typeAmount(element, '25.5');
    expect(seen.at(-1)).toEqual({ amount: '25.50', currency: 'USD' });
    expect(binding.dirty).toBe(true);
    expect(binding.touched).toBe(true);
    expect(blurred).toBeGreaterThan(0);
    binding.value = { amount: '7.00', currency: 'EUR' };
    await element.updateComplete;
    expect(element.currency).toBe('EUR');
    binding.reset();
    await element.updateComplete;
    expect(binding.dirty).toBe(false);
    expect(binding.touched).toBe(false);
    expect(element.getDecimal()).toBe('10.00');
    binding.dispose();
    const count = seen.length;
    await warCurrencyTestUtils.typeAmount(element, '1');
    expect(seen).toHaveLength(count);
  });
});

describe('reference states', () => {
  it('render with unique names and cover sizes, statuses and tools', async () => {
    const fields = createReferenceFields(document);
    document.body.append(...fields);
    await Promise.all(fields.map((f) => f.updateComplete));
    const labels = referenceStates.map((s) => s.label);
    expect(new Set(labels).size).toBe(labels.length);
    expect(new Set(referenceStates.map((s) => s.id)).size).toBe(
      referenceStates.length,
    );
    for (const f of fields) {
      expect(f.shadowRoot?.querySelector('input')).not.toBeNull();
      expect(f.label).not.toBe('');
    }
    const ids = referenceStates.map((s) => s.id);
    for (const wanted of ['small', 'large', 'invalid', 'disabled', 'tools'])
      expect(ids).toContain(wanted);
    expect(referenceDirections).toEqual(['ltr', 'rtl']);
    expect(referenceThemes).toEqual(['light', 'dark']);
  });
});
