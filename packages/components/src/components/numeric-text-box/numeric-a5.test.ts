import { afterEach, expect, it, vi } from 'vitest';
import { warTestUtils as t } from './numeric-test-utils.js';
import { WarNumericTextBox } from './war-numeric-text-box.js';

afterEach(() => {
  document.body.replaceChildren();
  localStorage.clear();
});

const blur = (field: WarNumericTextBox) =>
  t.input(field).dispatchEvent(new FocusEvent('blur'));

const saved = (key: string) =>
  JSON.parse(localStorage.getItem(key) ?? 'null') as {
    value: number | null;
    draft: string | null;
  };

it('NUME-A05-F01 submits the value in the chosen format', async () => {
  const field = await t.mount({ value: 12.5, decimals: 2, locale: 'en-US' });
  expect(field.formValue).toBe('12.5');
  field.submitFormat = 'minor';
  expect(field.formValue).toBe('1250');
  field.submitFormat = 'display';
  expect(field.formValue).toBe('12.50');
});

it('NUME-A05-F02 controlled mode waits for the parent', async () => {
  const field = await t.mount({ value: 1, controlled: true });
  const seen = vi.fn<(value: number) => void>();
  field.addEventListener('war-change', (e) =>
    seen((e as CustomEvent<{ value: number }>).detail.value),
  );
  t.type(field, '9');
  blur(field);
  await field.updateComplete;
  expect(seen).toHaveBeenCalledWith(9);
  expect(field.value).toBe(1);
  expect(t.input(field).value).toBe('1');
  await t.setData(field, 9);
  expect(t.input(field).value).toBe('9');
});

it('NUME-A05-F05 moves between cells with Enter and Tab', async () => {
  const field = await t.mount({ cell: true, value: 1 });
  const moves: string[] = [];
  field.addEventListener('war-cell-move', (e) =>
    moves.push((e as CustomEvent<{ direction: string }>).detail.direction),
  );
  t.type(field, '4');
  const enter = t.press(field, 'Enter');
  t.press(field, 'Tab');
  t.press(field, 'Tab', { shiftKey: true });
  expect(enter.defaultPrevented).toBe(true);
  expect(field.value).toBe(4);
  expect(moves).toEqual(['down', 'next', 'previous']);
});

it('NUME-A05-F06 recalculates a formula from linked fields', async () => {
  const a = await t.mount({ value: 4 });
  a.id = 'qty';
  const b = await t.mount({ value: 2.5 });
  b.id = 'price';
  const total = await t.mount({
    formula: 'qty * price',
    linkedFields: 'qty, price',
  });
  await total.featuresReady;
  await vi.waitFor(() => expect(total.value).toBe(10));
  a.setValue(10);
  await vi.waitFor(() => expect(total.value).toBe(25));
});

it('NUME-A05-F07 stays in sync with a slider', async () => {
  const slider = document.body.appendChild(document.createElement('input'));
  slider.type = 'range';
  slider.id = 'slide';
  slider.min = '0';
  slider.max = '100';
  const field = await t.mount({ pairWith: 'slide', value: 30 });
  await field.updateComplete;
  expect(slider.value).toBe('30');
  slider.value = '70';
  slider.dispatchEvent(new Event('input'));
  expect(field.value).toBe(70);
  field.setValue(15);
  expect(slider.value).toBe('15');
});

it('NUME-A05-F08 converts with a rates table', async () => {
  const field = await t.mount({
    value: 100,
    format: 'currency',
    currency: 'USD',
    convertTo: 'EUR',
    rates: { USD: 1, EUR: 0.9 },
    locale: 'en-US',
  });
  expect(field.convertedValue).toBe(90);
  expect(field.shadowRoot!.querySelector('.converted')?.textContent).toContain(
    '€90.00',
  );
  field.convertTo = 'GBP';
  expect(field.convertedValue).toBeNull();
});

it('NUME-A05-F09 persists the value and the draft', async () => {
  const a = await t.mount({ persistKey: 'qty' });
  t.type(a, '4');
  expect(saved('qty').draft).toBe('4');
  blur(a);
  expect(saved('qty').value).toBe(4);
  const b = await t.mount({ persistKey: 'qty' });
  expect(b.value).toBe(4);
  b.forget();
  expect(localStorage.getItem('qty')).toBeNull();
});

it('NUME-A05-F10 round-trips a definition', async () => {
  const a = await t.mount({
    min: 0,
    max: 9,
    format: 'currency',
    currency: 'EUR',
    locale: 'de-DE',
    value: 3.5,
  });
  const definition = JSON.parse(JSON.stringify(a.toDefinition())) as Record<
    string,
    unknown
  >;
  const b = await t.mount();
  b.fromDefinition(definition);
  await b.updateComplete;
  expect(b.display(b.value)).toBe(a.display(a.value));
  expect(b.toDefinition()).toEqual(a.toDefinition());
});

it('NUME-A05-F11 counts usage locally only when asked', async () => {
  const field = await t.mount({ interaction: true, value: 1 });
  field.stepBy(1);
  field.stepBy(1);
  t.type(field, '8');
  blur(field);
  expect(field.getStats()).toMatchObject({ steps: 2, commits: 1 });
  field.resetStats();
  expect(field.getStats().steps).toBe(0);
  const quiet = await t.mount({ value: 1 });
  quiet.stepBy(1);
  expect(quiet.getStats().steps).toBe(0);
});

it('NUME-A05-F12 reports diagnostics and stable test ids', async () => {
  const field = await t.mount({
    testing: true,
    min: 0,
    value: 2,
    label: 'Qty',
  });
  const report = field.getDiagnostics();
  expect(report).toMatchObject({ value: 2, invalid: false, text: '2' });
  expect(t.input(field).dataset.testid).toBe('numeric-input');
  expect(field.hasAttribute('testing')).toBe(true);
});
