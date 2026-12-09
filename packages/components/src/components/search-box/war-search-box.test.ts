import { afterEach, expect, it, vi } from 'vitest';
import { WarSearchBox } from './war-search-box.js';

async function mount(properties: Partial<WarSearchBox> = {}) {
  const field = new WarSearchBox();
  Object.assign(field, properties);
  document.body.append(field);
  await field.updateComplete;
  const root = field.shadowRoot!;
  const input = root.querySelector('input')!;
  const changed = vi.fn();
  field.addEventListener('war-input', changed);
  return {
    field,
    root,
    input,
    changed,
    clear: () => root.querySelector<HTMLButtonElement>('[part=clear-button]'),
  };
}

afterEach(() => document.body.replaceChildren());

it('SEAR-A01-F01 keeps query text and value in sync', async () => {
  const { field, input, changed } = await mount({ value: 'ab' });
  expect(input.value).toBe('ab');
  input.value = 'abc';
  input.dispatchEvent(new InputEvent('input'));
  expect(field.value).toBe('abc');
  expect(changed).toHaveBeenCalledOnce();
});

it('SEAR-A01-F03 clears with a button and keeps focus', async () => {
  const { field, input, root, clear, changed } = await mount({ value: 'x' });
  clear()!.click();
  await field.updateComplete;
  expect(field.value).toBe('');
  expect(root.activeElement).toBe(input);
  expect(clear()).toBeNull();
  expect(changed).toHaveBeenCalledOnce();
});

it('SEAR-A01-F08 shows placeholder and label', async () => {
  const { input, root } = await mount({
    label: 'Find users',
    placeholder: 'Name',
  });
  expect(input.placeholder).toBe('Name');
  expect(root.querySelector('label')?.textContent).toBe('Find users');
});

it('SEAR-A07-F01 is a named search field', async () => {
  const fallback = await mount();
  expect(fallback.input.type).toBe('search');
  expect(fallback.input.getAttribute('aria-label')).toBe('Search');
  const named = await mount({ accessibleName: 'Search rooms' });
  expect(named.input.getAttribute('aria-label')).toBe('Search rooms');
});

it('SEAR-A07-F02 searches on Enter and clears on Escape', async () => {
  const { field, input } = await mount({ value: 'q' });
  const searched = vi.fn();
  field.addEventListener('war-search', searched);
  const press = (key: string) =>
    input.dispatchEvent(
      new KeyboardEvent('keydown', { key, cancelable: true }),
    );
  press('Enter');
  expect(searched).toHaveBeenCalledOnce();
  press('Escape');
  expect(field.value).toBe('');
});

it('SEAR-A08-F02 styles only through theme tokens', () => {
  const css = WarSearchBox.styles.map(String).join('');
  expect(css).toContain('var(--war-color-surface');
  expect(css).toContain('var(--war-color-border');
});

it('puts the query in the war-input and war-search detail', async () => {
  const { field, input, changed } = await mount();
  const searched = vi.fn();
  field.addEventListener('war-search', searched);
  input.value = 'abc';
  input.dispatchEvent(new InputEvent('input'));
  input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
  field.clear();
  expect(
    changed.mock.calls.map(([event]) => (event as CustomEvent<unknown>).detail),
  ).toEqual([{ value: 'abc' }, { value: '' }]);
  expect((searched.mock.calls[0]?.[0] as CustomEvent).detail).toMatchObject({
    value: 'abc',
  });
});
