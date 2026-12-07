import { afterEach, expect, test, vi } from 'vitest';
import {
  formatPinInputNumber,
  formatPinInputTime,
  setPinInputMessages,
  sortPinInputLabels,
} from './pin-input-i18n.js';
import { WarPinInput } from './war-pin-input.js';

async function make(attrs: Record<string, string> = {}): Promise<WarPinInput> {
  const el = new WarPinInput();
  for (const [name, value] of Object.entries(attrs))
    el.setAttribute(name, value);
  document.body.append(el);
  await el.updateComplete;
  return el;
}
const cells = (el: WarPinInput): HTMLInputElement[] =>
  Array.from(el.shadowRoot?.querySelectorAll('input') ?? []);
const part = (el: WarPinInput, name: string): string =>
  el.shadowRoot?.querySelector(`[part=${name}]`)?.textContent?.trim() ?? '';

afterEach(() => {
  document.body.replaceChildren();
  vi.useRealTimers();
});

test('PINI-A07-F01 right-to-left arrows', async () => {
  const el = await make({ dir: 'rtl', value: '12' });
  el.focus();
  const third = cells(el)[2];
  third?.dispatchEvent(
    new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }),
  );
  expect(el.shadowRoot?.activeElement).toBe(cells(el)[1]);
});

test('PINI-A07-F02 messages are overridable and fall back', async () => {
  const el = await make({ state: 'error' });
  el.messages = { pinWrong: 'Nope' };
  await el.updateComplete;
  expect(part(el, 'message')).toBe('Nope');
  el.messages = {};
  await el.updateComplete;
  expect(part(el, 'message')).toBe('That code is not right.');
});

test('PINI-A07-F03 locale numbers', async () => {
  expect(formatPinInputNumber(1234.5, 'de')).toBe('1.234,5');
  expect(
    formatPinInputNumber(5, 'en', { currency: 'x', style: 'currency' }),
  ).toBe('5');
});

test('PINI-A07-F04 expiry as a clock time', async () => {
  const date = new Date(Date.UTC(2026, 0, 1, 15, 30));
  expect(formatPinInputTime(date, 'en-GB', { timeZone: 'UTC' })).toBe('15:30');
  const el = await make({ 'expires-in': '60', 'expiry-format': 'time' });
  await el.updateComplete;
  expect(part(el, 'message')).toMatch(/\d:\d\d/);
});

test('PINI-A07-F05 bidirectional isolation', async () => {
  const el = await make({ amount: '5' });
  expect(el.shadowRoot?.querySelector('bdi')?.textContent).toBe('5');
});

test('PINI-A07-F06 native digits keep ASCII data', async () => {
  const el = await make({ 'numbering-system': 'arab', value: '12' });
  expect(cells(el)[0]?.value).toBe('١');
  expect(el.value).toBe('12');
  const input = cells(el)[2]!;
  input.value = '٣';
  input.dispatchEvent(new Event('input', { bubbles: true }));
  expect(el.value).toBe('123');
});

test('PINI-A07-F07 plural messages', async () => {
  const bad = setPinInputMessages('en-x-test', {
    pinAttemptsLeft: {
      type: 'plural',
      argument: 'n',
      variants: { one: '# try', other: '# tries' },
    },
  });
  expect(bad).toEqual([]);
  const el = await make({ lang: 'en-x-test', attempts: '2' });
  el.state = 'error';
  await el.updateComplete;
  await el.updateComplete;
  expect(part(el, 'message')).toContain('1 try');
});

test('PINI-A07-F08 locale switching keeps the code and reports', async () => {
  const el = await make({ value: '12' });
  const seen = vi.fn();
  el.addEventListener('war-localechange', seen);
  el.locale = 'es';
  await el.updateComplete;
  await vi.waitFor(() => expect(seen).toHaveBeenCalled());
  expect(el.value).toBe('12');
});

test('PINI-A07-F09 currency amount', async () => {
  const el = await make({ amount: '12.5', currency: 'EUR', locale: 'de' });
  await el.updateComplete;
  expect(part(el, 'amount')).toContain('12,50');
});

test('PINI-A07-F10 collation and abbreviation', async () => {
  expect(sortPinInputLabels(['z', 'ä', 'a'], 'de')).toEqual(['a', 'ä', 'z']);
  const el = await make({ 'expires-in': '30', abbreviate: '' });
  await el.updateComplete;
  expect(part(el, 'message')).toBe('30s');
});

test('PINI-A07-F11 pseudo-locale', async () => {
  const el = await make({ 'pseudo-locale': '', state: 'verifying' });
  expect(part(el, 'message')).toMatch(/^\[.*~\]$/);
});

test('PINI-A07-F12 vertical writing', async () => {
  const el = await make({ 'writing-mode': 'vertical-rl' });
  expect(el.writingMode).toBe('vertical-rl');
});
