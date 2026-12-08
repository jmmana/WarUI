import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { WarTextBox } from './war-text-box.js';

async function mount(properties: Partial<WarTextBox> = {}) {
  const field = new WarTextBox();
  Object.assign(field, { label: 'Name', ...properties });
  document.body.append(field);
  await field.updateComplete;
  const input = field.shadowRoot!.querySelector('input')!;
  const type = async (text: string) => {
    input.value = text;
    input.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
    await field.updateComplete;
  };
  const part = (name: string) =>
    field.shadowRoot!.querySelector<HTMLElement>(`[part~="${name}"]`);
  return { field, input, type, part };
}

beforeEach(() => {
  vi.spyOn(console, 'warn').mockImplementation(() => {});
});
afterEach(() => document.body.replaceChildren());

it('formats typed text with a mask and exposes the raw value', async () => {
  const { field, input, type } = await mount({ mask: '(99) 9999' });
  await type('551234');
  expect(input.value).toBe('(55) 1234');
  expect(field.rawValue).toBe('551234');
  expect(field.maskComplete).toBe(true);
  expect(field.validity.patternMismatch).toBe(false);
});

it('flags an incomplete mask and submits the raw value when unmask is set', async () => {
  const { field, type } = await mount({ mask: '99-99', unmask: true });
  await type('12');
  expect(field.validity.patternMismatch).toBe(true);
  await type('1234');
  expect(field.validity.valid).toBe(true);
});

it('filters characters, changes case and trims', async () => {
  const digits = await mount({ allowedChars: '[0-9]' });
  await digits.type('a1b2');
  expect(digits.field.value).toBe('12');
  const upper = await mount({ textCase: 'upper', trim: 'input' });
  await upper.type(' ab ');
  expect(upper.field.value).toBe('AB');
});

it('trims on blur and reports dirty and touched', async () => {
  const { field, input, type } = await mount({ trim: 'blur' });
  expect(field.dirty).toBe(false);
  await type('  hi  ');
  expect(field.dirty).toBe(true);
  input.dispatchEvent(new FocusEvent('blur'));
  await field.updateComplete;
  expect(field.value).toBe('hi');
  expect(field.touched).toBe(true);
  field.formResetCallback();
  expect(field.dirty || field.touched).toBe(false);
});

it('counts characters, remaining characters and words', async () => {
  const used = await mount({ counter: 'used', maxLength: 10 });
  await used.type('abc');
  expect(used.part('counter')?.textContent?.trim()).toBe('3 / 10');
  const left = await mount({ counter: 'remaining', maxLength: 10 });
  await left.type('abc');
  expect(left.part('counter')?.textContent?.trim()).toBe('7');
  const words = await mount({
    counter: 'used',
    countMode: 'word',
    maxWords: 2,
  });
  await words.type('one two three');
  expect(words.part('counter')?.dataset.state).toBe('over');
  expect(words.field.validity.tooLong).toBe(true);
});

it('clears with the clear button and emits war-clear', async () => {
  const { field, type, part } = await mount({ clearable: true });
  await type('abc');
  const cleared = vi.fn();
  field.addEventListener('war-clear', cleared);
  part('action-clear')!.click();
  await field.updateComplete;
  expect(cleared).toHaveBeenCalledOnce();
  expect(field.value).toBe('');
  expect(part('action-clear')).toBeNull();
});

it('can cancel war-clear', async () => {
  const { field, type, part } = await mount({ clearable: true });
  await type('abc');
  field.addEventListener('war-clear', (event) => event.preventDefault());
  part('action-clear')!.click();
  expect(field.value).toBe('abc');
});

it('reveals a password', async () => {
  const { field, input, part } = await mount({
    type: 'password',
    revealable: true,
  });
  expect(input.type).toBe('password');
  part('action-reveal')!.click();
  await field.updateComplete;
  expect(input.type).toBe('text');
  expect(part('action-reveal')!.getAttribute('aria-pressed')).toBe('true');
});

it('copies the text', async () => {
  const writeText = vi.fn().mockResolvedValue(undefined);
  Object.defineProperty(navigator, 'clipboard', {
    value: { writeText },
    configurable: true,
  });
  const { field, type, part } = await mount({ copyable: true });
  await type('secret');
  part('action-copy')!.click();
  expect(writeText).toHaveBeenCalledWith('secret');
  await field.updateComplete;
});

it('renders prefix text, loading, optional indicator and datalist', async () => {
  const { field, part } = await mount({
    prefixText: '$',
    loading: true,
    showOptional: true,
    suggestions: ['a', 'b'],
  });
  expect(part('prefix-text')?.textContent).toBe('$');
  expect(part('spinner')).not.toBeNull();
  expect(part('label')?.textContent).toContain('optional');
  expect(field.shadowRoot!.querySelectorAll('datalist option')).toHaveLength(2);
});

it('emits war-search on Enter in a search field', async () => {
  const { field, input, type } = await mount({ type: 'search' });
  await type('lit');
  const found = vi.fn();
  field.addEventListener('war-search', found);
  input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
  expect(found).toHaveBeenCalledOnce();
});

it('passes native keyboard hints through', async () => {
  const { input } = await mount({
    enterKeyHint: 'send',
    spellCheck: 'false',
    autocapitalize: 'words',
  });
  expect(input.getAttribute('enterkeyhint')).toBe('send');
  expect(input.getAttribute('spellcheck')).toBe('false');
  expect(input.getAttribute('autocapitalize')).toBe('words');
});
