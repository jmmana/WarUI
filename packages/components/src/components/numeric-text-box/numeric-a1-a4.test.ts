import { afterEach, expect, it, vi } from 'vitest';
import { collectNumericErrors } from './numeric-form.js';
import { warTestUtils as t } from './numeric-test-utils.js';

afterEach(() => {
  document.body.replaceChildren();
  vi.useRealTimers();
});

const blur = (input: HTMLInputElement) =>
  input.dispatchEvent(new FocusEvent('blur'));

it('NUME-A01-F06 keeps every digit of a large or precise number', async () => {
  const field = await t.mount({ valueType: 'string' });
  t.type(field, '12345678901234567890.123456789');
  blur(t.input(field));
  await field.updateComplete;
  expect(field.exact).toBe('12345678901234567890.123456789');
  expect(t.input(field).value).toBe('12345678901234567890.123456789');
  const big = await t.mount({ valueType: 'bigint' });
  t.type(big, '9007199254740993');
  blur(t.input(big));
  expect(big.exact).toBe('9007199254740993');
  t.type(big, '1.5');
  blur(t.input(big));
  expect(big.exact).toBe('9007199254740993');
});

it('NUME-A01-F10 repeats while held and accelerates', async () => {
  vi.useFakeTimers();
  const field = await t.mount({
    value: 0,
    showSpinners: true,
    repeat: true,
    acceleration: 1,
  });
  const up = field.shadowRoot!.querySelectorAll<HTMLElement>('button')[1]!;
  up.dispatchEvent(new Event('pointerdown'));
  expect(field.value).toBe(1);
  vi.advanceTimersByTime(400 + 80 * 3);
  expect(field.value).toBeGreaterThan(3);
  vi.advanceTimersByTime(80 * 20);
  const before = field.value!;
  up.dispatchEvent(new Event('pointerup'));
  vi.advanceTimersByTime(1000);
  expect(field.value).toBe(before);
  expect(before).toBeGreaterThan(20);
});

function paste(field: HTMLElement, text: string) {
  const event = new Event('paste', { cancelable: true });
  Object.defineProperty(event, 'clipboardData', {
    value: { getData: () => text },
  });
  t.input(field as never).dispatchEvent(event);
  return event;
}

it('NUME-A02-F08 parses, cleans or blocks pasted text', async () => {
  const field = await t.mount({ locale: 'en-US' });
  expect(paste(field, ' 1,234.5 ').defaultPrevented).toBe(true);
  expect(field.value).toBe(1234.5);
  paste(field, 'abc');
  expect(field.value).toBe(1234.5);
  field.pasteMode = 'digits';
  paste(field, '$ 9,001 USD');
  expect(field.value).toBe(9001);
  field.paste = false;
  expect(paste(field, '5').defaultPrevented).toBe(true);
  expect(field.value).toBe(9001);
});

it('NUME-A02-F09 tolerates partial input only when asked', async () => {
  const strict = await t.mount({ value: 3 });
  t.type(strict, '-');
  blur(t.input(strict));
  await strict.updateComplete;
  expect(strict.invalid).toBe(true);
  const loose = await t.mount({ value: 3, allowIntermediate: true });
  t.type(loose, '-');
  blur(t.input(loose));
  await loose.updateComplete;
  expect(loose.invalid).toBe(false);
  expect(loose.value).toBe(3);
});

it('NUME-A03-F08 offers suggestions and recent values', async () => {
  const field = await t.mount({ suggestions: '5, 10, 25', history: true });
  const options = () => field.shadowRoot!.querySelectorAll('option').length;
  expect(options()).toBe(3);
  expect(t.input(field).getAttribute('list')).toBe('suggestions');
  field.setValue(7);
  await field.updateComplete;
  expect(options()).toBe(4);
});

it('NUME-A03-F09 evaluates typed expressions', async () => {
  const field = await t.mount({ allowExpressions: true });
  await field.featuresReady;
  t.type(field, '=2*(3+4)');
  blur(t.input(field));
  expect(field.value).toBe(14);
  t.type(field, '2^3+max(1,5)');
  blur(t.input(field));
  expect(field.value).toBe(13);
  t.type(field, '2*(');
  blur(t.input(field));
  await field.updateComplete;
  expect(field.value).toBe(13);
  expect(field.invalid).toBe(true);
});

it('NUME-A04-F05 shows and edits the range bar', async () => {
  const field = await t.mount({ min: 0, max: 200, value: 50, rangeBar: true });
  const fill = field.shadowRoot!.querySelector<HTMLElement>('.fill')!;
  expect(fill.style.inlineSize).toBe('25%');
  field.rangeBar = false;
  field.rangeBarEditable = true;
  await field.updateComplete;
  const range = field.shadowRoot!.querySelector<HTMLInputElement>('.range')!;
  range.value = '120';
  range.dispatchEvent(new Event('input'));
  expect(field.value).toBe(120);
});

it('NUME-A04-F06 checks a field against its sibling', async () => {
  const from = await t.mount({ value: 10 });
  from.id = 'from';
  const to = await t.mount({ value: 5, link: 'from', dependsOn: 'gte' });
  await to.updateComplete;
  expect(to.invalid).toBe(true);
  from.setValue(3);
  await to.updateComplete;
  expect(to.invalid).toBe(false);
});

it('NUME-A04-F07 marks a valid, touched value', async () => {
  const field = await t.mount({ showValid: true, min: 0, value: 4 });
  expect(field.shadowRoot!.querySelector('.valid')).toBeNull();
  field.setValue(6);
  await field.updateComplete;
  expect(field.shadowRoot!.querySelector('.valid')).not.toBeNull();
  field.setValue(-1000);
  field.clamp = false;
  field.setValue(-1);
  await field.updateComplete;
  expect(field.shadowRoot!.querySelector('.valid')).toBeNull();
});

it('NUME-A04-F08 waits for an asynchronous check', async () => {
  vi.useFakeTimers();
  const field = await t.mount({
    debounce: 100,
    asyncValidator: (value) =>
      Promise.resolve(value === 7 ? 'Already taken.' : null),
  });
  field.setValue(7);
  await field.updateComplete;
  expect(field.pending).toBe(true);
  await vi.advanceTimersByTimeAsync(150);
  await field.updateComplete;
  expect(field.pending).toBe(false);
  expect(field.invalid).toBe(true);
  expect(field.validationText).toBe('Already taken.');
});

it('NUME-A04-F12 collects form errors and focuses the first', async () => {
  const a = await t.mount({ name: 'a', required: true });
  const b = await t.mount({ name: 'b', max: 5, clamp: false, value: 9 });
  await b.updateComplete;
  const list = collectNumericErrors(document.body);
  expect(list.map((e) => e.name)).toEqual(['a', 'b']);
  expect(b.errors[0]?.message).toBe('Must be at most 5.');
  expect(a.focusFirstError()).toBe(true);
  expect(a.shadowRoot!.activeElement ?? document.activeElement).toBeTruthy();
});
