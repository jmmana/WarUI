import { afterEach, expect, test, vi } from 'vitest';
import { WarPinInput } from './war-pin-input.js';
import { filterText, parseGroups, placeChars } from './pin-input-model.js';

async function make(
  props: Partial<
    Pick<
      WarPinInput,
      | 'length'
      | 'type'
      | 'charset'
      | 'letterCase'
      | 'exclude'
      | 'autoAdvance'
      | 'backspace'
      | 'overwrite'
      | 'variant'
      | 'groups'
      | 'separator'
      | 'mask'
      | 'revealable'
      | 'value'
      | 'required'
      | 'readonly'
    >
  > = {},
): Promise<WarPinInput> {
  const el = new WarPinInput();
  Object.assign(el, props);
  document.body.append(el);
  await el.updateComplete;
  return el;
}

const cells = (el: WarPinInput): HTMLInputElement[] =>
  Array.from(
    el.shadowRoot?.querySelectorAll<HTMLInputElement>('[part=cell]') ?? [],
  );
const focused = (el: WarPinInput): number =>
  cells(el).findIndex((cell) => cell === el.shadowRoot?.activeElement);

async function type(
  el: WarPinInput,
  index: number,
  text: string,
): Promise<void> {
  const cell = cells(el)[index];
  if (!cell) throw new Error('missing cell');
  cell.focus();
  cell.value = text;
  cell.dispatchEvent(new Event('input', { bubbles: true }));
  await el.updateComplete;
}

async function key(
  el: WarPinInput,
  index: number,
  name: string,
): Promise<KeyboardEvent> {
  const event = new KeyboardEvent('keydown', {
    key: name,
    cancelable: true,
    bubbles: true,
  });
  cells(el)[index]?.dispatchEvent(event);
  await el.updateComplete;
  return event;
}

async function paste(
  el: WarPinInput,
  index: number,
  text: string,
): Promise<void> {
  const event = new Event('paste', { cancelable: true, bubbles: true });
  Object.defineProperty(event, 'clipboardData', {
    value: { getData: () => text },
  });
  cells(el)[index]?.dispatchEvent(event);
  await el.updateComplete;
}

afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

test('PINI-A01-F01 renders one box per character and follows length changes', async () => {
  const el = await make({ length: 4 });
  expect(cells(el)).toHaveLength(4);
  el.length = 1;
  await el.updateComplete;
  expect(cells(el)).toHaveLength(1);
  el.length = 12;
  await el.updateComplete;
  expect(cells(el)).toHaveLength(12);
  el.length = 99;
  await el.updateComplete;
  expect(cells(el)).toHaveLength(32);
  el.length = Number.NaN;
  await el.updateComplete;
  expect(cells(el)).toHaveLength(6);
});

test('PINI-A01-F01 truncates the value when the length shrinks and emits complete once', async () => {
  const el = await make({ length: 3 });
  const complete = vi.fn();
  el.addEventListener('war-complete', (e) => {
    complete((e as CustomEvent).detail);
  });
  await type(el, 0, '1');
  await type(el, 1, '2');
  await type(el, 2, '3');
  expect(el.value).toBe('123');
  expect(complete).toHaveBeenCalledTimes(1);
  expect(complete).toHaveBeenCalledWith({ value: '123' });
  el.length = 2;
  await el.updateComplete;
  expect(el.value).toBe('12');
});

test('PINI-A01-F02 numeric rejects letters and reports without the text', async () => {
  const el = await make({ length: 4 });
  const reject = vi.fn();
  el.addEventListener('war-reject', (e) => {
    reject((e as CustomEvent).detail);
  });
  await type(el, 0, 'a');
  expect(el.value).toBe('');
  expect(cells(el)[0]?.value).toBe('');
  expect(reject).toHaveBeenCalledWith({ reason: 'charset' });
  await type(el, 0, '７');
  expect(el.value).toBe('7');
});

test('PINI-A01-F02 alphanumeric and custom charsets filter input and set the keyboard hint', async () => {
  const alnum = await make({ type: 'alphanumeric', length: 4 });
  await type(alnum, 0, 'k');
  await type(alnum, 1, '-');
  await type(alnum, 1, 'é');
  expect(alnum.value).toBe('k');
  expect(cells(alnum)[0]?.getAttribute('inputmode')).toBe('text');
  const custom = await make({ type: 'custom', charset: 'ab', length: 4 });
  await type(custom, 0, 'a');
  await type(custom, 1, 'c');
  await type(custom, 1, 'b');
  expect(custom.value).toBe('ab');
  const numeric = await make({ length: 4 });
  expect(cells(numeric)[0]?.getAttribute('inputmode')).toBe('numeric');
  expect(cells(numeric)[0]?.getAttribute('pattern')).toBe('[0-9]*');
});

test('PINI-A01-F02 an unknown type falls back to numeric', async () => {
  const el = await make({ type: 'nope' as never });
  await type(el, 0, 'x');
  expect(el.value).toBe('');
});

test('PINI-A01-F03 advances focus after each character and stays on the last box', async () => {
  const el = await make({ length: 3 });
  await type(el, 0, '1');
  expect(focused(el)).toBe(1);
  await type(el, 1, '2');
  await type(el, 2, '3');
  expect(focused(el)).toBe(2);
});

test('PINI-A01-F03 does not advance when auto-advance is off', async () => {
  const el = await make({ length: 3, autoAdvance: false });
  await type(el, 0, '1');
  expect(focused(el)).toBe(0);
  expect(el.value).toBe('1');
});

test('PINI-A01-F03 fast typing keeps characters in order and ignores empty boxes ahead', async () => {
  const el = await make({ length: 4 });
  await Promise.all(['1', '2', '3'].map((c, i) => type(el, i, c)));
  expect(el.value).toBe('123');
  await type(el, 3, '4');
  expect(el.value).toBe('1234');
  const other = await make({ length: 4 });
  await type(other, 3, '9');
  expect(other.value).toBe('9');
  expect(focused(other)).toBe(1);
});

test('PINI-A01-F04 backspace on an empty box deletes the previous character and moves back', async () => {
  const el = await make({ length: 4, value: '12' });
  await key(el, 2, 'Backspace');
  expect(el.value).toBe('1');
  expect(focused(el)).toBe(1);
  await key(el, 1, 'Backspace');
  expect(el.value).toBe('');
  expect(focused(el)).toBe(0);
});

test('PINI-A01-F04 backspace on a filled box deletes it and moves back; stay keeps focus', async () => {
  const el = await make({ length: 4, value: '123' });
  const event = await key(el, 2, 'Backspace');
  expect(event.defaultPrevented).toBe(true);
  expect(el.value).toBe('12');
  expect(focused(el)).toBe(1);
  const stay = await make({ length: 4, value: '123', backspace: 'stay' });
  await key(stay, 2, 'Backspace');
  expect(stay.value).toBe('12');
  expect(focused(stay)).toBe(2);
});

test('PINI-A01-F04 backspace in the first box and when empty does nothing else', async () => {
  const el = await make({ length: 3, value: '1' });
  await key(el, 0, 'Backspace');
  expect(el.value).toBe('');
  expect(focused(el)).toBe(0);
  await key(el, 0, 'Backspace');
  await key(el, 0, 'Backspace');
  expect(el.value).toBe('');
  expect(focused(el)).toBe(0);
});

test('PINI-A01-F04 held key keeps deleting backwards and delete removes in place', async () => {
  const el = await make({ length: 4, value: '1234' });
  for (let i = 0; i < 3; i++)
    await key(el, Math.min(el.value.length, 3), 'Backspace');
  expect(el.value).toBe('1');
  const other = await make({ length: 4, value: '1234' });
  await key(other, 1, 'Delete');
  expect(other.value).toBe('134');
});

test('PINI-A01-F05 paste distributes a full code and focuses the last box', async () => {
  const el = await make({ length: 6 });
  const change = vi.fn();
  el.addEventListener('war-change', (e) => {
    change((e as CustomEvent).detail);
  });
  await paste(el, 2, '123456');
  expect(el.value).toBe('123456');
  expect(
    cells(el)
      .map((c) => c.value)
      .join(''),
  ).toBe('123456');
  expect(focused(el)).toBe(5);
  expect(change).toHaveBeenCalledTimes(1);
});

test('PINI-A01-F05 paste strips spaces, ignores extra characters and keeps partial codes', async () => {
  const el = await make({ length: 4 });
  await paste(el, 0, ' 12 34 56 ');
  expect(el.value).toBe('1234');
  const partial = await make({ length: 6 });
  await paste(partial, 0, '12');
  expect(partial.value).toBe('12');
  expect(focused(partial)).toBe(2);
});

test('PINI-A01-F05 paste with invalid characters is refused whole and prevented', async () => {
  const el = await make({ length: 4, value: '1' });
  const reject = vi.fn();
  el.addEventListener('war-reject', reject);
  const event = new Event('paste', { cancelable: true, bubbles: true });
  Object.defineProperty(event, 'clipboardData', {
    value: { getData: () => '12ab' },
  });
  cells(el)[0]?.dispatchEvent(event);
  expect(event.defaultPrevented).toBe(true);
  expect(el.value).toBe('1');
  expect(reject).toHaveBeenCalledTimes(1);
});

test('PINI-A01-F06 sets one-time-code autocomplete and distributes an autofilled code', async () => {
  const el = await make({ length: 6 });
  expect(
    cells(el).every((c) => c.getAttribute('autocomplete') === 'one-time-code'),
  ).toBe(true);
  await type(el, 0, '482913');
  expect(el.value).toBe('482913');
  expect(focused(el)).toBe(5);
});

test('PINI-A01-F06 autocomplete can be turned off and ignores unknown values', async () => {
  const el = await make();
  el.autocomplete = 'off';
  await el.updateComplete;
  expect(cells(el)[0]?.getAttribute('autocomplete')).toBe('off');
  el.autocomplete = 'cc-number' as never;
  await el.updateComplete;
  expect(cells(el)[0]?.getAttribute('autocomplete')).toBe('one-time-code');
});

test('PINI-A01-F07 single mode renders one labelled input and filters it', async () => {
  const el = await make({ variant: 'single', length: 4 });
  expect(cells(el)).toHaveLength(1);
  const input = cells(el)[0];
  expect(input?.getAttribute('maxlength')).toBe('4');
  expect(input?.getAttribute('aria-label')).toBe('Verification code');
  await type(el, 0, '12a3');
  expect(el.value).toBe('123');
  expect(input?.value).toBe('123');
  await type(el, 0, '123456');
  expect(el.value).toBe('1234');
});

test('PINI-A01-F07 single mode supports paste, autofill and the password mask', async () => {
  const el = await make({ variant: 'single', length: 4, mask: '' });
  await paste(el, 0, '9 8 7 6');
  expect(el.value).toBe('9876');
  expect(cells(el)[0]?.type).toBe('password');
  el.revealed = true;
  await el.updateComplete;
  expect(cells(el)[0]?.type).toBe('text');
});

test('PINI-A01-F08 groups boxes and renders hidden separators', async () => {
  const el = await make({ length: 6, groups: '3-3', separator: '·' });
  const groups = el.shadowRoot?.querySelectorAll('[part=group]');
  const separators = el.shadowRoot?.querySelectorAll('[part=separator]');
  expect(groups).toHaveLength(2);
  expect(separators).toHaveLength(1);
  expect(separators?.[0]?.textContent).toBe('·');
  expect(separators?.[0]?.getAttribute('aria-hidden')).toBe('true');
  expect(cells(el)).toHaveLength(6);
});

test('PINI-A01-F08 ignores groups that do not add up, handles odd lengths and many groups', async () => {
  const bad = await make({ length: 6, groups: '3-2' });
  expect(bad.shadowRoot?.querySelectorAll('[part=group]')).toHaveLength(1);
  const odd = await make({ length: 5, groups: '2,3' });
  expect(odd.shadowRoot?.querySelectorAll('[part=group]')).toHaveLength(2);
  const many = await make({ length: 8, groups: '1-1-1-1-1-1-1-1' });
  expect(many.shadowRoot?.querySelectorAll('[part=separator]')).toHaveLength(7);
  expect(parseGroups('3-x', 6)).toBeUndefined();
  expect(parseGroups('0-6', 6)).toBeUndefined();
});

test('PINI-A01-F08 arrow keys swap direction in RTL and skip separators', async () => {
  const el = new WarPinInput();
  el.setAttribute('dir', 'rtl');
  el.length = 4;
  el.groups = '2-2';
  el.value = '1234';
  document.body.append(el);
  await el.updateComplete;
  await key(el, 1, 'ArrowLeft');
  expect(focused(el)).toBe(2);
  await key(el, 2, 'ArrowRight');
  expect(focused(el)).toBe(1);
});

test('PINI-A01-F09 masks characters and never puts them in accessible names', async () => {
  const el = await make({ length: 4, mask: '', value: '1234' });
  expect(cells(el).map((c) => c.value)).toEqual(['•', '•', '•', '•']);
  expect(el.value).toBe('1234');
  for (const cell of cells(el)) {
    expect(cell.getAttribute('aria-label')).toMatch(/^Digit \d of 4$/);
    expect(cell.getAttribute('aria-label')).not.toMatch(/[1-4]{2}/);
  }
  expect(el.shadowRoot?.textContent).not.toMatch(/1234/);
});

test('PINI-A01-F09 a custom glyph works for typing, paste and the last character', async () => {
  const el = await make({ length: 3, mask: '*' });
  await type(el, 0, '1');
  expect(cells(el)[0]?.value).toBe('*');
  await type(el, 0, '*7');
  expect(el.value).toBe('7');
  await paste(el, 0, '905');
  expect(cells(el).map((c) => c.value)).toEqual(['*', '*', '*']);
  expect(el.value).toBe('905');
});

test('PINI-A01-F09 the reveal toggle shows real characters and exposes pressed state', async () => {
  const el = await make({
    length: 3,
    mask: '',
    revealable: true,
    value: '123',
  });
  const toggle =
    el.shadowRoot?.querySelector<HTMLButtonElement>('[part=toggle]');
  expect(toggle?.getAttribute('aria-pressed')).toBe('false');
  expect(toggle?.textContent?.trim()).toBe('Show code');
  toggle?.click();
  await el.updateComplete;
  expect(toggle?.getAttribute('aria-pressed')).toBe('true');
  expect(cells(el).map((c) => c.value)).toEqual(['1', '2', '3']);
  const plain = await make({ length: 3, revealable: true });
  expect(plain.shadowRoot?.querySelector('[part=toggle]')).toBeNull();
});

test('PINI-A01-F10 upper and lower case normalise typed and pasted text', async () => {
  const el = await make({
    type: 'alphanumeric',
    letterCase: 'upper',
    length: 4,
  });
  await type(el, 0, 'a');
  expect(el.value).toBe('A');
  await paste(el, 0, 'ab9z');
  expect(el.value).toBe('AB9Z');
  const lower = await make({
    type: 'alphanumeric',
    letterCase: 'lower',
    length: 3,
  });
  await paste(lower, 0, 'AbC');
  expect(lower.value).toBe('abc');
});

test('PINI-A01-F10 exclude removes ambiguous characters and custom charsets honour case', async () => {
  const el = await make({ type: 'alphanumeric', exclude: '0O', length: 4 });
  await type(el, 0, '0');
  await type(el, 0, 'O');
  expect(el.value).toBe('');
  await type(el, 0, 'Q');
  expect(el.value).toBe('Q');
  const custom = await make({
    type: 'custom',
    charset: 'abc',
    letterCase: 'upper',
    length: 3,
  });
  await type(custom, 0, 'b');
  expect(custom.value).toBe('B');
  expect(
    filterText('ß', {
      type: 'alphanumeric',
      charset: '',
      letterCase: 'upper',
      exclude: '',
    }),
  ).toEqual({ chars: ['S', 'S'], rejected: false });
});

test('PINI-A01-F11 prefilled partial values fill the first boxes and focus the first empty one', async () => {
  const el = await make({ length: 6, value: '123' });
  expect(cells(el).map((c) => c.value)).toEqual(['1', '2', '3', '', '', '']);
  expect(cells(el).map((c) => c.tabIndex)).toEqual([-1, -1, -1, 0, -1, -1]);
  el.focus();
  expect(focused(el)).toBe(3);
});

test('PINI-A01-F11 too long values are truncated and invalid values ignored', async () => {
  const long = await make({ length: 4, value: '123456' });
  expect(long.value).toBe('1234');
  const invalid = await make({ length: 4, value: '12ab' });
  expect(invalid.value).toBe('');
  expect(cells(invalid).every((c) => c.value === '')).toBe(true);
});

test('PINI-A01-F11 the value attribute is the form reset value and programmatic changes emit nothing', async () => {
  const el = new WarPinInput();
  el.setAttribute('value', '12');
  document.body.append(el);
  await el.updateComplete;
  expect(el.value).toBe('12');
  const change = vi.fn();
  el.addEventListener('war-change', change);
  el.value = '999';
  await el.updateComplete;
  expect(change).not.toHaveBeenCalled();
  el.formResetCallback();
  await el.updateComplete;
  expect(el.value).toBe('12');
  el.clear();
  await el.updateComplete;
  expect(el.value).toBe('');
});

test('PINI-A01-F12 overwrite replaces the character in a filled box', async () => {
  const el = await make({ length: 4, value: '1234', autoAdvance: false });
  await type(el, 1, '9');
  expect(el.value).toBe('1934');
  await type(el, 1, '29');
  expect(el.value).toBe('1234');
});

test('PINI-A01-F12 insert shifts the following characters and drops the overflow', async () => {
  const el = await make({ length: 4, value: '1234', overwrite: false });
  await type(el, 1, '9');
  expect(el.value).toBe('1923');
  expect(placeChars(['1', '2'], 1, ['9'], false, 4)).toEqual(['1', '9', '2']);
  expect(placeChars(['1', '2'], 5, ['9'], true, 4)).toEqual(['1', '2', '9']);
});

test('PINI-A01-F12 typing into a filled box with the old character present replaces it natively', async () => {
  const el = await make({ length: 4, value: '1234' });
  await type(el, 0, '91');
  expect(el.value).toBe('9234');
  await type(el, 0, '09');
  expect(el.value).toBe('0234');
});

test('PINI-A01 groups boxes under a labelled group and labels each box', async () => {
  const el = await make({ length: 6 });
  const group = el.shadowRoot?.querySelector('[role=group]');
  expect(group?.getAttribute('aria-label')).toBe('Verification code');
  expect(cells(el)[0]?.getAttribute('aria-label')).toBe('Digit 1 of 6');
  expect(cells(el)[5]?.getAttribute('aria-label')).toBe('Digit 6 of 6');
  el.label = 'Login code';
  el.type = 'alphanumeric';
  await el.updateComplete;
  expect(group?.getAttribute('aria-label')).toBe('Login code');
  expect(cells(el)[0]?.getAttribute('aria-label')).toBe('Character 1 of 6');
});

test('PINI-A01 uses a single tab stop and arrow, Home and End navigation', async () => {
  const el = await make({ length: 5, value: '123' });
  expect(cells(el).filter((c) => c.tabIndex === 0)).toHaveLength(1);
  await key(el, 3, 'ArrowLeft');
  expect(focused(el)).toBe(2);
  await key(el, 2, 'ArrowRight');
  await key(el, 3, 'ArrowRight');
  expect(focused(el)).toBe(3);
  await key(el, 3, 'Home');
  expect(focused(el)).toBe(0);
  await key(el, 0, 'ArrowLeft');
  expect(focused(el)).toBe(0);
  await key(el, 0, 'End');
  expect(focused(el)).toBe(3);
});

test('PINI-A01 form association submits the value, validates and resets', async () => {
  const form = document.createElement('form');
  const el = new WarPinInput();
  el.name = 'otp';
  el.required = true;
  el.length = 4;
  form.append(el);
  document.body.append(form);
  await el.updateComplete;
  expect(el.form).toBe(form);
  const internals = (el as unknown as { internals?: ElementInternals })
    .internals;
  if (internals && 'validity' in internals) {
    expect(internals.validity.valueMissing).toBe(true);
    await type(el, 0, '1');
    expect(internals.validity.tooShort).toBe(true);
    expect(internals.validationMessage).toBe('Enter all 4 characters.');
  }
  el.formDisabledCallback(true);
  await el.updateComplete;
  expect(cells(el).every((c) => c.disabled)).toBe(true);
  el.formStateRestoreCallback('1234');
  await el.updateComplete;
  expect(el.value).toBe('1234');
});

test('PINI-A01 readonly and disabled boxes refuse edits and the code never reaches console', async () => {
  const log = vi.spyOn(console, 'log');
  const warn = vi.spyOn(console, 'warn');
  const el = await make({ length: 4, value: '12', readonly: true });
  await type(el, 2, '3');
  await key(el, 1, 'Backspace');
  await paste(el, 0, '9999');
  expect(el.value).toBe('12');
  expect(cells(el).every((c) => c.readOnly)).toBe(true);
  expect(log).not.toHaveBeenCalled();
  expect(warn).not.toHaveBeenCalled();
});

test('PINI-A01 IME composition is processed once when it ends', async () => {
  const el = await make({ length: 4 });
  const cell = cells(el)[0];
  cell?.dispatchEvent(new Event('compositionstart'));
  cell!.value = '１';
  cell?.dispatchEvent(new Event('input', { bubbles: true }));
  expect(el.value).toBe('');
  cell?.dispatchEvent(new Event('compositionend'));
  await el.updateComplete;
  expect(el.value).toBe('1');
});
