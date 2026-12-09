import { afterEach, expect, test, vi } from 'vitest';
import { WarChipInput } from './war-chip-input.js';
import type { WarChip } from './war-chip.js';

async function add(
  props: Partial<WarChipInput> = {},
  attributes: Record<string, string> = {},
): Promise<WarChipInput> {
  const el = new WarChipInput();
  for (const [name, value] of Object.entries(attributes))
    el.setAttribute(name, value);
  Object.assign(el, props);
  document.body.append(el);
  await el.updateComplete;
  return el;
}

const input = (el: WarChipInput): HTMLInputElement =>
  el.shadowRoot!.querySelector<HTMLInputElement>('input[part="input"]')!;
const chips = (el: WarChipInput): WarChip[] => [
  ...el.shadowRoot!.querySelectorAll<WarChip>('war-chip'),
];
const labels = (el: WarChipInput): string[] =>
  chips(el).map((chip) => chip.label);
const part = <T extends HTMLElement = HTMLElement>(
  el: WarChipInput,
  name: string,
): T | null => el.shadowRoot!.querySelector<T>(`[part="${name}"]`);

function detailOf(
  handler: ReturnType<typeof vi.fn>,
  call = 0,
): Record<string, unknown> {
  const index = call < 0 ? handler.mock.calls.length + call : call;
  return (handler.mock.calls[index]![0] as CustomEvent<Record<string, unknown>>)
    .detail;
}

async function type(el: WarChipInput, text: string): Promise<void> {
  const field = input(el);
  field.value = text;
  field.dispatchEvent(new Event('input', { bubbles: true }));
  await el.updateComplete;
}

async function key(
  el: WarChipInput,
  name: string,
  init: KeyboardEventInit = {},
  target: HTMLElement = input(el),
): Promise<KeyboardEvent> {
  const event = new KeyboardEvent('keydown', {
    key: name,
    bubbles: true,
    cancelable: true,
    composed: true,
    ...init,
  });
  target.dispatchEvent(event);
  await el.updateComplete;
  return event;
}

async function paste(el: WarChipInput, text: string): Promise<Event> {
  const event = new Event('paste', { bubbles: true, cancelable: true });
  Object.defineProperty(event, 'clipboardData', {
    value: { getData: () => text },
  });
  input(el).dispatchEvent(event);
  await el.updateComplete;
  return event;
}

afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
  vi.useRealTimers();
});

test('A02-F04 Enter, a separator and paste turn text into chips', async () => {
  const el = await add({ label: 'Tags' });
  const change = vi.fn();
  el.addEventListener('war-change', change);
  await type(el, 'alpha');
  await key(el, 'Enter');
  expect(labels(el)).toEqual(['alpha']);
  expect(input(el).value).toBe('');
  await type(el, 'beta,gam');
  expect(labels(el)).toEqual(['alpha', 'beta']);
  expect(input(el).value).toBe('gam');
  await paste(el, 'one, two\nthree');
  expect(labels(el)).toEqual(['alpha', 'beta', 'one', 'two', 'three']);
  expect(el.value).toEqual(['alpha', 'beta', 'one', 'two', 'three']);
  expect(detailOf(change, -1).reason).toBe('paste');
});

test('A02-F04 separators are configurable and empty or whitespace input is ignored', async () => {
  const el = await add({}, { separators: ';' });
  await type(el, 'a,b;c');
  expect(labels(el)).toEqual(['a,b']);
  await type(el, '   ');
  const event = await key(el, 'Enter');
  expect(labels(el)).toEqual(['a,b']);
  expect(event.defaultPrevented).toBe(false);
  await type(el, '  long   text  here ');
  await key(el, 'Enter');
  expect(labels(el)).toEqual(['a,b', 'long text here']);
});

test('A02-F04 the field is labelled and Enter does not add while an IME composes', async () => {
  const el = await add({ label: 'Tags' });
  expect(part(el, 'label')?.textContent).toBe('Tags');
  expect(part(el, 'label')?.getAttribute('for')).toBe(input(el).id);
  await type(el, 'nihon');
  await key(el, 'Enter', { isComposing: true });
  expect(labels(el)).toEqual([]);
});

test('A02-F04 an initial value attribute and property become chips; bad entries are dropped', async () => {
  const el = await add({}, { value: 'a, b ,,c' });
  expect(labels(el)).toEqual(['a', 'b', 'c']);
  el.value = ['x', 42 as unknown as string, '  ', 'y'];
  await el.updateComplete;
  expect(labels(el)).toEqual(['x', 'y']);
});

test('A02-F01 the remove button removes a chip and war-remove can be cancelled', async () => {
  const el = await add({ value: ['a', 'b'] });
  const remove = vi.fn((event: Event) => event.preventDefault());
  el.addEventListener('war-remove', remove);
  chips(el)[0]!
    .shadowRoot!.querySelector<HTMLElement>('[part="remove"]')!
    .click();
  await el.updateComplete;
  expect(remove).toHaveBeenCalledOnce();
  expect(labels(el)).toEqual(['a', 'b']);
  el.removeEventListener('war-remove', remove);
  chips(el)[0]!
    .shadowRoot!.querySelector<HTMLElement>('[part="remove"]')!
    .click();
  await el.updateComplete;
  expect(el.value).toEqual(['b']);
});

test('A02-F02 Backspace in an empty input focuses the last chip; Delete removes it and focuses a neighbour', async () => {
  const el = await add({ value: ['a', 'b', 'c'] });
  const event = await key(el, 'Backspace');
  expect(event.defaultPrevented).toBe(true);
  const last = chips(el)[2]!;
  expect(last.shadowRoot!.activeElement).not.toBeNull();
  const first = chips(el)[1]!;
  first.shadowRoot!.querySelector<HTMLElement>('[part="remove"]')!.focus();
  await key(el, 'Delete', {}, first);
  first
    .shadowRoot!.querySelector('[part="base"]')!
    .dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Delete', bubbles: true }),
    );
  await el.updateComplete;
  expect(el.value).toEqual(['a', 'c']);
  await el.updateComplete;
  expect(chips(el)[1]!.shadowRoot!.activeElement).not.toBeNull();
});

test('A02-F02 removing the last chip returns focus to the input', async () => {
  const el = await add({ value: ['only'] });
  const chip = chips(el)[0]!;
  chip.shadowRoot!.querySelector<HTMLElement>('[part="remove"]')!.focus();
  chip.shadowRoot!.querySelector<HTMLElement>('[part="remove"]')!.click();
  await el.updateComplete;
  await el.updateComplete;
  expect(el.value).toEqual([]);
  expect(el.shadowRoot!.activeElement).toBe(input(el));
});

test('A02-F07 duplicates are rejected with feedback by default, ignoring case and whitespace', async () => {
  const el = await add({ value: ['Ada'] });
  const reject = vi.fn();
  el.addEventListener('war-reject', reject);
  await type(el, '  ada ');
  await key(el, 'Enter');
  expect(labels(el)).toEqual(['Ada']);
  expect(detailOf(reject)).toEqual({
    value: 'ada',
    reason: 'duplicate',
  });
  expect(part(el, 'message')?.textContent).toContain('already added');
  el.caseSensitive = true;
  await type(el, 'ada');
  await key(el, 'Enter');
  expect(labels(el)).toEqual(['Ada', 'ada']);
});

test('A02-F07 merge keeps one chip silently, flag marks the duplicate, allow adds it', async () => {
  const merge = await add({ value: ['a'], duplicates: 'merge' });
  await type(merge, 'A');
  await key(merge, 'Enter');
  expect(labels(merge)).toEqual(['a']);
  expect(input(merge).value).toBe('');
  expect(part(merge, 'message')?.textContent?.trim()).toBe('');

  const flag = await add({ value: ['a'], duplicates: 'flag' });
  await type(flag, 'a');
  await key(flag, 'Enter');
  expect(chips(flag).map((chip) => chip.isInvalid)).toEqual([false, true]);

  const allow = await add({ value: ['a'], duplicates: 'allow' });
  await type(allow, 'a');
  await key(allow, 'Enter');
  expect(labels(allow)).toEqual(['a', 'a']);
  expect(chips(allow).some((chip) => chip.isInvalid)).toBe(false);

  const bad = await add({ duplicates: 'nope' as never });
  expect(bad.duplicates).toBe('reject');
});

test('A02-F08 a validator marks invalid chips with a translatable message, sync and async', async () => {
  const validator = (value: string) =>
    value.includes('@') ? undefined : `${value}: nicht gültig`;
  const el = await add({ validator });
  const validate = vi.fn();
  el.addEventListener('war-validate', validate);
  await type(el, 'ada@example.test');
  await key(el, 'Enter');
  await type(el, 'broken');
  await key(el, 'Enter');
  expect(chips(el).map((chip) => chip.isInvalid)).toEqual([false, true]);
  expect(chips(el)[1]!.error).toBe('broken: nicht gültig');
  expect(detailOf(validate, -1).invalid).toEqual([
    { value: 'broken', message: 'broken: nicht gültig' },
  ]);

  const later = await add({
    validator: (value) => Promise.resolve(value === 'x' ? 'bad' : undefined),
  });
  await type(later, 'x');
  await key(later, 'Enter');
  await vi.waitFor(() => expect(chips(later)[0]!.isInvalid).toBe(true));
});

test('A02-F08 validators that throw mark the chip invalid, and changing the validator revalidates', async () => {
  const el = await add({
    value: ['a'],
    validator: () => {
      throw new Error('boom');
    },
  });
  expect(chips(el)[0]!.isInvalid).toBe(true);
  el.validator = undefined;
  await el.updateComplete;
  expect(chips(el)[0]!.isInvalid).toBe(false); // reset without a validator
  el.validator = () => 'again';
  await el.updateComplete;
  expect(chips(el)[0]!.isInvalid).toBe(true);
  el.validator = () => undefined;
  await el.updateComplete;
  expect(chips(el)[0]!.isInvalid).toBe(false);
});

test('A02-F10 max blocks entries at the exact limit, shows a counter and reports the rejection', async () => {
  const el = await add({ max: 2, value: ['a'] });
  expect(part(el, 'counter')?.textContent).toBe('1/2');
  const reject = vi.fn();
  el.addEventListener('war-reject', reject);
  await type(el, 'b');
  await key(el, 'Enter');
  expect(part(el, 'counter')?.hasAttribute('data-full')).toBe(true);
  await type(el, 'c');
  await key(el, 'Enter');
  expect(labels(el)).toEqual(['a', 'b']);
  expect(detailOf(reject).reason).toBe('limit');
  expect(part(el, 'message')?.textContent).toContain('Limit of 2');
  el.value = ['x', 'y', 'z'];
  await el.updateComplete;
  expect(labels(el)).toEqual(['x', 'y']);
  el.max = 0;
  await el.updateComplete;
  expect(part(el, 'counter')).toBeNull();
});

test('A02-F10 a paste over the limit adds what fits and reports the rest', async () => {
  const el = await add({ max: 3, value: ['a'] });
  const pasted = vi.fn();
  el.addEventListener('war-paste', pasted);
  await paste(el, 'b,c,d,e');
  expect(labels(el)).toEqual(['a', 'b', 'c']);
  const detail = detailOf(pasted);
  expect(detail.added).toEqual(['b', 'c']);
  expect(detail.rejected).toEqual([
    { value: 'd', reason: 'limit' },
    { value: 'e', reason: 'limit' },
  ]);
});

test('A02-F06 paste splits values, skips duplicates and reports invalid items; plain text is left alone', async () => {
  const el = await add({ value: ['a'] });
  const pasted = vi.fn();
  el.addEventListener('war-paste', pasted);
  const event = await paste(el, 'a,B,b, ,C');
  expect(event.defaultPrevented).toBe(true);
  expect(labels(el)).toEqual(['a', 'B', 'C']);
  const detail = detailOf(pasted);
  expect(detail.rejected).toEqual([
    { value: 'a', reason: 'duplicate' },
    { value: 'b', reason: 'duplicate' },
  ]);
  const single = await paste(el, 'one value');
  expect(single.defaultPrevented).toBe(false);
  el.splitPaste = false;
  const off = await paste(el, 'x,y');
  expect(off.defaultPrevented).toBe(false);
  expect(labels(el)).toEqual(['a', 'B', 'C']);
});

test('A02-F06 huge pastes are capped and read-only fields ignore paste', async () => {
  const el = await add();
  const pasted = vi.fn();
  el.addEventListener('war-paste', pasted);
  // Duplicates are looked at but never rendered, so the 1000-item cap is
  // checked without mounting 1000 chips (30 s and more on CI).
  const values = [
    ...Array<string>(999).fill('same'),
    'last',
    ...Array<string>(100).fill('over'),
  ];
  await paste(el, values.join(','));
  expect(labels(el)).toEqual(['same', 'last']);
  const { rejected } = detailOf(pasted) as {
    rejected: { value: string; reason: string }[];
  };
  expect(rejected.filter((entry) => entry.reason === 'limit')).toEqual(
    Array<object>(100).fill({ value: 'over', reason: 'limit' }),
  );
  const locked = await add({ readonly: true });
  expect((await paste(locked, 'a,b')).defaultPrevented).toBe(false);
  expect(labels(locked)).toEqual([]);
});

test('A02-F05 suggestions filter while typing and are chosen with the keyboard', async () => {
  const el = await add({
    suggestions: ['Apple', 'Apricot', 'Banana'],
    value: ['Apricot'],
  });
  await type(el, 'ap');
  expect(input(el).getAttribute('role')).toBe('combobox');
  await vi.waitFor(() => expect(part(el, 'popup')).not.toBeNull());
  await el.updateComplete;
  const options = [...el.shadowRoot!.querySelectorAll('[role="option"]')];
  expect(options.map((o) => o.textContent?.trim())).toEqual(['Apple']);
  expect(input(el).getAttribute('aria-expanded')).toBe('true');
  await key(el, 'ArrowDown');
  expect(input(el).getAttribute('aria-activedescendant')).toBe(options[0]!.id);
  expect(options[0]!.id).not.toBe('');
  await key(el, 'Enter');
  expect(labels(el)).toEqual(['Apricot', 'Apple']);
  expect(part(el, 'popup')).toBeNull();
});

test('A02-F05 Escape closes, no matches is stated and ArrowDown opens the list', async () => {
  const el = await add({ suggestions: ['One', 'Two'] });
  await type(el, 'zzz');
  await vi.waitFor(() => expect(part(el, 'empty')).not.toBeNull());
  expect(part(el, 'empty')?.textContent).toContain('No matches');
  const esc = await key(el, 'Escape');
  expect(esc.defaultPrevented).toBe(true);
  expect(part(el, 'popup')).toBeNull();
  await type(el, '');
  await key(el, 'ArrowDown');
  await vi.waitFor(() =>
    expect(el.shadowRoot!.querySelectorAll('[role="option"]')).toHaveLength(2),
  );
  await key(el, 'ArrowUp');
  expect(
    el.shadowRoot!.querySelector('[aria-selected="true"]')?.textContent?.trim(),
  ).toBe('Two');
});

test('A02-F05 async sources show a loading state and a slow stale response never wins', async () => {
  const resolvers: Record<string, (list: string[]) => void> = {};
  const signals: AbortSignal[] = [];
  const el = await add({
    suggestions: (query: string, signal: AbortSignal) => {
      signals.push(signal);
      return new Promise<string[]>((resolve) => {
        resolvers[query] = resolve;
      });
    },
  });
  await type(el, 'a');
  expect(part(el, 'empty')?.textContent).toContain('Loading');
  expect(input(el).getAttribute('aria-busy')).toBe('true');
  await type(el, 'ab');
  expect(signals[0]!.aborted).toBe(true);
  resolvers['ab']!(['abc']);
  await vi.waitFor(() =>
    expect(el.shadowRoot!.querySelectorAll('[role="option"]')).toHaveLength(1),
  );
  resolvers['a']!(['stale-a']);
  await Promise.resolve();
  await el.updateComplete;
  expect(
    el.shadowRoot!.querySelector('[role="option"]')?.textContent?.trim(),
  ).toBe('abc');
});

test('A02-F05 a failing source closes into an empty state without throwing', async () => {
  const el = await add({
    suggestions: () => Promise.reject(new Error('offline')),
  });
  await type(el, 'a');
  await vi.waitFor(() =>
    expect(input(el).hasAttribute('aria-busy')).toBe(false),
  );
  expect(el.shadowRoot!.querySelectorAll('[role="option"]')).toHaveLength(0);
});

test('A02-F09 double click edits a chip; Enter commits and Escape restores', async () => {
  const el = await add({ value: ['a', 'b'], editable: true });
  const edit = vi.fn();
  el.addEventListener('war-edit', edit);
  chips(el)[0]!.dispatchEvent(new MouseEvent('dblclick', { bubbles: true }));
  await el.updateComplete;
  let field = part<HTMLInputElement>(el, 'edit')!;
  expect(field.value).toBe('a');
  field.value = 'renamed';
  await key(el, 'Enter', {}, field);
  expect(labels(el)).toEqual(['renamed', 'b']);
  expect(el.value).toEqual(['renamed', 'b']);
  expect(detailOf(edit)).toEqual({
    previous: 'a',
    value: 'renamed',
    index: 0,
  });

  await key(el, 'F2', {}, chips(el)[1]);
  field = part<HTMLInputElement>(el, 'edit')!;
  field.value = 'changed';
  await key(el, 'Escape', {}, field);
  expect(labels(el)).toEqual(['renamed', 'b']);
  expect(part(el, 'edit')).toBeNull();
});

test('A02-F09 empty and duplicate edits restore the original; keyboard Enter starts editing', async () => {
  const el = await add({ value: ['a', 'b'], editable: true });
  await key(el, 'Enter', {}, chips(el)[0]);
  let field = part<HTMLInputElement>(el, 'edit')!;
  field.value = '   ';
  await key(el, 'Enter', {}, field);
  expect(labels(el)).toEqual(['a', 'b']);
  await key(el, 'Enter', {}, chips(el)[0]);
  field = part<HTMLInputElement>(el, 'edit')!;
  field.value = 'B';
  await key(el, 'Enter', {}, field);
  expect(labels(el)).toEqual(['a', 'b']);
  expect(part(el, 'message')?.textContent).toContain('already added');
  const locked = await add({ value: ['a'], editable: true, readonly: true });
  chips(locked)[0]!.dispatchEvent(
    new MouseEvent('dblclick', { bubbles: true }),
  );
  await locked.updateComplete;
  expect(part(locked, 'edit')).toBeNull();
});

test('A02-F11 Alt+Arrow reorders with an event and announcement; single chips and edges are no-ops', async () => {
  const el = await add({ value: ['a', 'b', 'c'], reorderable: true });
  const reorder = vi.fn();
  el.addEventListener('war-reorder', reorder);
  await key(el, 'ArrowRight', { altKey: true }, chips(el)[0]);
  expect(labels(el)).toEqual(['b', 'a', 'c']);
  expect(detailOf(reorder)).toEqual({
    value: 'a',
    from: 0,
    to: 1,
  });
  expect(el.shadowRoot!.querySelector('.sr-only')?.textContent).toContain(
    'a moved to position 2 of 3',
  );
  await key(el, 'ArrowLeft', { altKey: true }, chips(el)[0]);
  expect(reorder).toHaveBeenCalledOnce();
  await key(el, 'ArrowLeft', { altKey: false }, chips(el)[1]);
  expect(labels(el)).toEqual(['b', 'a', 'c']);
  const single = await add({ value: ['x'], reorderable: true });
  await key(single, 'ArrowRight', { altKey: true }, chips(single)[0]);
  expect(labels(single)).toEqual(['x']);
});

test('A02-F11 drag and drop moves a chip', async () => {
  const el = await add({ value: ['a', 'b', 'c'], reorderable: true });
  const items = [
    ...el.shadowRoot!.querySelectorAll<HTMLElement>('[part="item"]'),
  ];
  expect(items[0]!.getAttribute('draggable')).toBe('true');
  items[0]!.dispatchEvent(new Event('dragstart', { bubbles: true }));
  const drop = new Event('drop', { bubbles: true, cancelable: true });
  items[2]!.dispatchEvent(drop);
  await el.updateComplete;
  expect(drop.defaultPrevented).toBe(true);
  expect(labels(el)).toEqual(['b', 'c', 'a']);
  const plain = await add({ value: ['a', 'b'] });
  expect(
    plain.shadowRoot!.querySelector('[part="item"]')!.getAttribute('draggable'),
  ).toBe('false');
});

test('A02-F12 clear() removes every chip with a count, is cancellable and is a no-op when empty', async () => {
  const el = await add({ value: ['a', 'b', 'c'], clearable: true });
  const clear = vi.fn((event: Event) => event.preventDefault());
  el.addEventListener('war-clear', clear);
  expect(part(el, 'clear')?.textContent).toContain('Clear all (3)');
  expect(el.clear()).toBe(false);
  expect(labels(el)).toHaveLength(3);
  el.removeEventListener('war-clear', clear);
  part<HTMLButtonElement>(el, 'clear')!.click();
  await el.updateComplete;
  expect(el.value).toEqual([]);
  expect(part(el, 'clear')).toBeNull();
  expect(el.clear()).toBe(false);
  await el.updateComplete;
  expect(el.shadowRoot!.querySelector('.sr-only')?.textContent).toContain(
    '3 removed',
  );
});

test('A02-F12 clear is hidden and blocked for read-only fields', async () => {
  const el = await add({ value: ['a'], clearable: true, readonly: true });
  expect(part(el, 'clear')).toBeNull();
  expect(el.clear()).toBe(false);
  expect(el.value).toEqual(['a']);
});

test('A02-F04 messages are translatable and war-add can be cancelled', async () => {
  const el = await add({
    messages: {
      duplicate: '{value} existiert bereits',
      clearAll: 'Alle löschen',
    },
    value: ['a'],
    clearable: true,
  });
  expect(part(el, 'clear')?.textContent).toContain('Alle löschen');
  await type(el, 'a');
  await key(el, 'Enter');
  expect(part(el, 'message')?.textContent).toContain('a existiert bereits');
  el.addEventListener('war-add', (event) => event.preventDefault());
  await type(el, 'z');
  await key(el, 'Enter');
  expect(labels(el)).toEqual(['a']);
});

test('A02-F04 disabled fields disable the input and chips and block removal', async () => {
  const el = await add({ value: ['a'], disabled: true });
  expect(input(el).disabled).toBe(true);
  expect(chips(el)[0]!.disabled).toBe(true);
  const remove = vi.fn();
  el.addEventListener('war-remove', remove);
  chips(el)[0]!
    .shadowRoot!.querySelector<HTMLElement>('[part="remove"]')!
    .click();
  expect(remove).not.toHaveBeenCalled();
});
