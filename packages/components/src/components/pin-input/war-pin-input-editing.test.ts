import { afterEach, expect, test } from 'vitest';
import { WarPinInput } from './war-pin-input.js';
import { parseIndexes, pushHistory, stepIndex } from './pin-input-model.js';

async function make(attrs: Record<string, string>): Promise<WarPinInput> {
  const el = new WarPinInput();
  for (const [name, value] of Object.entries(attrs))
    el.setAttribute(name, value);
  document.body.append(el);
  await el.updateComplete;
  return el;
}
const cells = (el: WarPinInput): HTMLInputElement[] =>
  Array.from(
    el.shadowRoot?.querySelectorAll<HTMLInputElement>('[part=cell]') ?? [],
  );
const press = (
  el: WarPinInput,
  index: number,
  init: KeyboardEventInit,
): void => {
  cells(el)[index]?.dispatchEvent(
    new KeyboardEvent('keydown', { bubbles: true, cancelable: true, ...init }),
  );
};

afterEach(() => document.body.replaceChildren());

test('model helpers', () => {
  expect([...parseIndexes('2, 4,x,0')]).toEqual([2, 4]);
  expect(stepIndex(2, 1, 2, true, () => false)).toBe(0);
  expect(stepIndex(2, 1, 2, false, () => false)).toBe(2);
  expect(stepIndex(0, 1, 3, false, (box) => box === 1)).toBe(2);
  expect(pushHistory(['a', 'b'], 'c', 2)).toEqual(['b', 'c']);
});

test('wrap, disabled boxes and tab mode', async () => {
  const el = await make({
    value: '123',
    wrap: '',
    'disabled-boxes': '2',
    'tab-mode': 'each',
  });
  expect(cells(el)[1]?.disabled).toBe(true);
  expect(cells(el).every((cell) => cell.tabIndex === 0 || cell.disabled)).toBe(
    true,
  );
  cells(el)[3]?.focus();
  press(el, 3, { key: 'ArrowRight' });
  expect(el.shadowRoot?.activeElement).toBe(cells(el)[0]);
});

test('select all replaces and clears; shortcut clears', async () => {
  const el = await make({ value: '1234' });
  el.selectAll();
  await el.updateComplete;
  expect(cells(el)[0]?.hasAttribute('data-selected')).toBe(true);
  press(el, 0, { key: 'Backspace' });
  await el.updateComplete;
  expect(el.value).toBe('');
  el.value = '1234';
  await el.updateComplete;
  press(el, 0, { key: 'Backspace', ctrlKey: true });
  expect(el.value).toBe('');
});

test('undo and redo', async () => {
  const el = await make({ undoable: '' });
  const cell = cells(el)[0] as HTMLInputElement;
  cell.value = '7';
  cell.dispatchEvent(new Event('input', { bubbles: true }));
  expect(el.value).toBe('7');
  el.undo();
  expect(el.value).toBe('');
  el.redo();
  expect(el.value).toBe('7');
});

test('copy can be blocked; input mode and autofocus', async () => {
  const el = await make({
    value: '12',
    'allow-copy': 'false',
    inputmode: 'tel',
    autofocus: '',
  });
  const event = new Event('copy', { bubbles: true, cancelable: true });
  cells(el)[0]?.dispatchEvent(event);
  expect(event.defaultPrevented).toBe(true);
  expect(cells(el)[0]?.getAttribute('inputmode')).toBe('tel');
  expect(el.shadowRoot?.activeElement).toBe(cells(el)[2]);
});
