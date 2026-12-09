import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import {
  auditTextBox,
  cleanPaste,
  dateOrder,
  formatIban,
  formatNumber,
  isoDate,
  parseNumber,
  pickMask,
  validIban,
  westernDigits,
} from './text-box-extras.js';
import { applyMask } from './text-box-logic.js';
import { WarTextBox } from './war-text-box.js';

async function mount(properties: Partial<WarTextBox> = {}) {
  const field = new WarTextBox();
  Object.assign(field, { label: 'Name', testMode: true, ...properties });
  document.body.append(field);
  await field.updateComplete;
  const input =
    field.shadowRoot!.querySelector<HTMLInputElement>('input, textarea')!;
  const type = async (text: string) => {
    input.value = text;
    input.setSelectionRange(text.length, text.length);
    input.dispatchEvent(new Event('input'));
    await field.updateComplete;
  };
  const key = (name: string, init: KeyboardEventInit = {}) =>
    input.dispatchEvent(
      new KeyboardEvent('keydown', { key: name, cancelable: true, ...init }),
    );
  const part = (name: string) =>
    field.shadowRoot!.querySelector<HTMLElement>(`[part~="${name}"]`);
  const events = (name: string) => {
    const seen: unknown[] = [];
    field.addEventListener(name, (event) =>
      seen.push((event as CustomEvent).detail),
    );
    return seen;
  };
  return { field, input, type, key, part, events };
}
const tick = () => new Promise((resolve) => setTimeout(resolve, 5));

beforeEach(() => {
  vi.spyOn(console, 'warn').mockImplementation(() => {});
});
afterEach(() => document.body.replaceChildren());

it('handles optional segments, custom tokens and escapes', () => {
  expect(applyMask('12345', '99999[-9999]').complete).toBe(true);
  expect(applyMask('123456', '99999[-9999]').display).toBe('12345-6');
  expect(applyMask('ff', 'HH', { tokens: { H: /[0-9a-f]/ } }).raw).toBe('ff');
  expect(applyMask('123', '+\\9 999').display).toBe('+9 123');
  expect(pickMask('1234', ['99-9', '999-999'])).toBe('999-999');
});

it('validates IBAN, dates and numbers by locale', () => {
  expect(formatIban('de89370400440532013000xx')).toBe(
    'DE89 3704 0044 0532 0130 00',
  );
  expect(validIban('DE89 3704 0044 0532 0130 00')).toBe(true);
  expect(validIban('DE89 3704 0044 0532 0130 01')).toBe(false);
  expect(dateOrder('en-US').order).toEqual(['month', 'day', 'year']);
  expect(isoDate('31/02/2026', 'es')).toBe('');
  expect(isoDate('28/02/2026', 'es')).toBe('2026-02-28');
  expect(parseNumber('1.234,5', 'de-DE')).toBe('1234.5');
  expect(formatNumber('1234.5', 'de-DE')).toBe('1.234,5');
  expect(westernDigits('١٢３')).toBe('123');
  expect(cleanPaste(' a\r\nb​ ', false)).toBe('a b');
});

it('applies mask types to the field', async () => {
  const date = await mount({ maskType: 'date', lang: 'es' });
  await date.type('31022026');
  expect(date.input.value).toBe('31/02/2026');
  expect(date.field.validity.patternMismatch).toBe(true);
  const number = await mount({ maskType: 'number', lang: 'de-DE' });
  await number.type('1234,5x');
  number.input.dispatchEvent(new Event('blur'));
  expect(number.field.value).toBe('1.234,5');
  expect(number.field.rawValue).toBe('1234.5');
  number.input.dispatchEvent(new Event('focus'));
  expect(number.field.value).toBe('1234,5');
});

it('undoes and redoes masked edits and reports rejected input', async () => {
  const { field, type, key, events, part } = await mount({
    mask: '99-99',
    rejectFeedback: true,
  });
  const rejected = events('war-reject');
  await type('12');
  await type('123x');
  expect(rejected.length).toBe(1);
  await field.updateComplete;
  expect(part('announcer')!.textContent).toBe('Character not allowed.');
  key('z', { ctrlKey: true });
  expect(field.value).toBe('12');
  key('z', { ctrlKey: true, shiftKey: true });
  expect(field.value).toBe('12-3');
});

it('formats on blur and sanitises pastes', async () => {
  const { field, input, type } = await mount({
    cleanPaste: true,
    formatOnBlur: (value) => `$${value}`,
  });
  const paste = new Event('paste', { cancelable: true });
  Object.assign(paste, { clipboardData: { getData: () => ' a\nb ' } });
  input.dispatchEvent(paste);
  expect(field.value).toBe('a b');
  await type('5');
  input.dispatchEvent(new Event('blur'));
  expect(field.value).toBe('$5');
});

it('counts, announces and truncates', async () => {
  const { field, type, part, events } = await mount({
    counter: 'used',
    maxLength: 10,
    counterThreshold: 0.5,
    ignoreWhitespace: true,
  });
  const lengths = events('war-length-change');
  await type('a b');
  expect(part('counter')!.hidden).toBe(true);
  await type('abcdefghi');
  await tick();
  expect(part('counter')!.hidden).toBe(false);
  expect(part('announcer')!.textContent).toBe('1 character left.');
  expect(lengths.at(-1)).toEqual({ length: 9, remaining: 1, max: 10 });
  field.truncate(3);
  expect(field.value).toBe('abc');
  field.counterFormatter = (used) => `${used}!`;
  await field.updateComplete;
  expect(part('counter')!.textContent.trim()).toBe('3!');
});

it('normalises unicode, digits and line endings', async () => {
  const { field, type } = await mount({
    unicodeForm: 'NFC',
    normalizeDigits: true,
  });
  await type('é١');
  expect(field.value).toBe('é1');
  const area = await mount({ multiline: true, cols: 30 });
  area.field.value = 'a\r\nb\rc';
  expect(area.field.value).toBe('a\nb\nc');
  expect(area.input.getAttribute('cols')).toBe('30');
});

it('renders ordered, conditional actions and the search trigger', async () => {
  const { field, type, part, events, key } = await mount({
    searchable: true,
    escapeClears: true,
    actions: [
      { name: 'b', label: 'B', glyph: 'b', order: 2, when: 'filled' },
      { name: 'a', label: 'A', glyph: 'a', order: 1 },
    ],
  });
  const actions = events('war-action');
  const searches = events('war-search');
  expect(part('action-b')).toBeNull();
  await type('x');
  const names = [...field.shadowRoot!.querySelectorAll('button')].map((item) =>
    item.getAttribute('aria-label'),
  );
  expect(names).toEqual(['Search', 'A', 'B']);
  part('action-a')!.click();
  part('action-search')!.click();
  expect(actions).toEqual([{ name: 'a', value: 'x' }]);
  expect(searches).toEqual([{ value: 'x' }]);
  key('Escape');
  expect(field.value).toBe('');
});

it('focuses from the affix area and shows status icons', async () => {
  const { field, input, type, part } = await mount({
    prefixText: '$',
    statusIcons: true,
  });
  part('prefix-text')!.click();
  expect(field.shadowRoot!.activeElement).toBe(input);
  await type('ok');
  input.dispatchEvent(new Event('blur'));
  await field.updateComplete;
  expect(part('status-icon')!.textContent).toBe('✓');
});

it('waits for the end of a composition', async () => {
  const { field, input, type, events, key } = await mount({
    type: 'search',
    validationTrigger: 'input',
    minLength: 4,
  });
  const changes = events('war-change');
  const values = events('war-value-change');
  const searches = events('war-search');
  input.dispatchEvent(new Event('compositionstart'));
  await type('に');
  key('Enter', { isComposing: true });
  input.dispatchEvent(new Event('blur'));
  expect([changes, values, searches].map((list) => list.length)).toEqual([
    0, 0, 0,
  ]);
  expect(field.hasAttribute('data-invalid')).toBe(false);
  input.dispatchEvent(new Event('compositionend'));
  expect(values.length).toBe(1);
});

it('sets direction, keeps state on locale switch and audits names', async () => {
  const { field, input, part } = await mount({
    textDirection: 'auto',
    suffixText: 'kg',
    defaultValue: 'kept',
  });
  expect(input.dir).toBe('auto');
  expect(part('suffix-text')!.tagName).toBe('BDI');
  field.lang = 'es';
  field.dir = 'rtl';
  await field.updateComplete;
  expect(field.value).toBe('kept');
  expect(auditTextBox(field)).toEqual([]);
  const bare = await mount({ label: '', placeholder: 'Search' });
  expect(auditTextBox(bare.field)).toEqual([
    'only a placeholder names the field.',
  ]);
});

it('keeps literals and the caret while typing character by character', async () => {
  for (const [properties, typed, shown] of [
    [{ mask: '+\\9 999' }, '123', '+9 123'],
    [
      { maskType: 'iban' as const },
      'de89370400440532013000',
      'DE89 3704 0044 0532 0130 00',
    ],
  ] as const) {
    const { input, type } = await mount(properties);
    for (const char of typed) {
      const at = input.selectionStart ?? input.value.length;
      input.setRangeText(char, at, at, 'end');
      input.dispatchEvent(new Event('input'));
    }
    expect(input.value).toBe(shown);
    await type(shown);
    expect(input.value).toBe(shown);
  }
});
