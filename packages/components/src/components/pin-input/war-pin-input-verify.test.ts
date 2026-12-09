import { afterEach, expect, test, vi } from 'vitest';
import { WarPinInput } from './war-pin-input.js';

async function make(attrs: Record<string, string>): Promise<WarPinInput> {
  const el = new WarPinInput();
  for (const [name, value] of Object.entries(attrs))
    el.setAttribute(name, value);
  document.body.append(el);
  await el.updateComplete;
  return el;
}
const text = (el: WarPinInput, part: string): string =>
  el.shadowRoot?.querySelector(`[part=${part}]`)?.textContent?.trim() ?? '';

afterEach(() => {
  document.body.replaceChildren();
  vi.useRealTimers();
});

test('verify sets success or error', async () => {
  const el = await make({ length: '2' });
  el.verify = (value) => Promise.resolve(value === '12');
  el.value = '';
  const cell = el.shadowRoot?.querySelector<HTMLInputElement>('[part=cell]');
  const paste = new Event('paste', {
    bubbles: true,
    cancelable: true,
  }) as ClipboardEvent;
  Object.defineProperty(paste, 'clipboardData', {
    value: { getData: () => '12' },
  });
  cell?.dispatchEvent(paste);
  await vi.waitFor(() => expect(el.state).toBe('success'));
  expect(text(el, 'message')).toBe('Code verified.');
});

test('error clears, counts attempts and locks out', async () => {
  const el = await make({
    value: '123456',
    attempts: '1',
    'error-behavior': 'clear',
  });
  el.state = 'error';
  await el.updateComplete;
  await el.updateComplete;
  expect(el.value).toBe('');
  expect(text(el, 'message')).toBe('Too many attempts. Try again later.');
});

test('resend countdown and expiry', async () => {
  vi.useFakeTimers();
  const el = await make({ 'resend-in': '2', 'expires-in': '1' });
  expect(
    el.shadowRoot?.querySelector<HTMLButtonElement>('[part=resend]')?.disabled,
  ).toBe(true);
  vi.advanceTimersByTime(2000);
  await el.updateComplete;
  expect(
    el.shadowRoot?.querySelector<HTMLButtonElement>('[part=resend]')?.disabled,
  ).toBe(false);
  expect(el.state).toBe('error');
});

test('error message follows validate-on', async () => {
  const el = await make({ error: 'Bad', 'validate-on': 'blur' });
  expect(text(el, 'message')).toBe('');
  el.dispatchEvent(new Event('invalid'));
  await el.updateComplete;
  expect(text(el, 'message')).toBe('Bad');
});
