// @vitest-environment happy-dom
import { afterEach, describe, expect, it } from 'vitest';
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
