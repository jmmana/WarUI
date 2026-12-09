import { afterEach, expect, it, vi } from 'vitest';
import { hardWrap, indentText } from './text-box-multiline.js';
import { WarTextBox } from './war-text-box.js';

afterEach(() => document.body.replaceChildren());

async function mount(properties: Partial<WarTextBox> = {}) {
  const field = new WarTextBox();
  Object.assign(field, { label: 'Notes', multiline: true, ...properties });
  document.body.append(field);
  await field.updateComplete;
  const area = field.shadowRoot!.querySelector('textarea')!;
  const key = (init: KeyboardEventInit) => {
    const event = new KeyboardEvent('keydown', { cancelable: true, ...init });
    area.dispatchEvent(event);
    return event;
  };
  return { field, area, key };
}

it('wraps and indents text', () => {
  expect(hardWrap('one two three', 7)).toBe('one two\nthree');
  expect(indentText('a\nb', 0, 3, '  ').text).toBe('  a\n  b');
  expect(indentText('  a', 3, 3, '  ', true).text).toBe('a');
});

it('renders a textarea and reports lines and the wrapped value', async () => {
  const { field, area } = await mount({
    rows: 5,
    wrapColumn: 3,
    defaultValue: 'ab cd\nef',
  });
  expect(area.getAttribute('rows')).toBe('5');
  expect(field.getLineCount()).toBe(2);
  expect(field.getWrappedValue()).toBe('ab\ncd\nef');
});

it('inserts a tab until Escape is pressed', async () => {
  const { field, key } = await mount({ tabBehavior: 'insert' });
  expect(key({ key: 'Tab' }).defaultPrevented).toBe(true);
  expect(field.value).toBe('  ');
  key({ key: 'Escape' });
  expect(key({ key: 'Tab' }).defaultPrevented).toBe(false);
});

it('submits with mod+Enter, or Enter in send mode, but not while composing', async () => {
  const { field, key } = await mount();
  const submit = vi.fn();
  field.addEventListener('war-submit', submit);
  key({ key: 'Enter' });
  key({ key: 'Enter', ctrlKey: true });
  expect(submit).toHaveBeenCalledTimes(1);
  field.enterBehavior = 'send';
  key({ key: 'Enter', shiftKey: true });
  key({ key: 'Enter', isComposing: true });
  key({ key: 'Enter' });
  expect(submit).toHaveBeenCalledTimes(2);
});

it('grows between min and max rows and shrinks back', async () => {
  const { field, area } = await mount({ autoGrow: true, maxRows: 4, rows: 2 });
  let content = 200;
  Object.defineProperty(area, 'scrollHeight', { get: () => content });
  field.measure();
  const capped = parseFloat(area.style.height);
  expect(area.style.overflowY).toBe('auto');
  content = 10;
  field.measure();
  expect(parseFloat(area.style.height)).toBe(capped / 2);
  field.noShrink = true;
  content = 200;
  field.measure();
  content = 10;
  field.measure();
  expect(parseFloat(area.style.height)).toBe(capped);
});

it('resizes from the keyboard handle and resets with Home', async () => {
  const { field, area } = await mount({ resize: 'vertical' });
  field.setSize({ height: 100 });
  const grip = field.shadowRoot!.querySelector('[part="resize-handle"]')!;
  grip.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown' }));
  expect(area.style.height).toBe('116px');
  grip.dispatchEvent(new KeyboardEvent('keydown', { key: 'Home' }));
  expect(area.style.height).toBe('');
});
