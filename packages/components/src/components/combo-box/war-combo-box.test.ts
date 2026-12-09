import { afterEach, expect, it } from 'vitest';
import './war-combo-box.js';
import { WarComboBox } from './war-combo-box.js';

afterEach(() => document.body.replaceChildren());

async function mount(
  set: (box: WarComboBox) => void = () => {},
): Promise<WarComboBox> {
  const box = document.createElement('war-combo-box') as WarComboBox;
  box.options = ['Canada', 'Colombia', 'Mexico'];
  set(box);
  document.body.append(box);
  await box.updateComplete;
  return box;
}

const part = <T extends Element>(box: WarComboBox, name: string): T =>
  box.shadowRoot!.querySelector<T>(`[part~=${name}]`)!;

async function type(box: WarComboBox, text: string): Promise<string[]> {
  const input = part<HTMLInputElement>(box, 'input');
  input.value = text;
  input.dispatchEvent(new Event('input'));
  await box.updateComplete;
  return [...box.shadowRoot!.querySelectorAll('[role=option]')].map((option) =>
    option.textContent.trim(),
  );
}

it('starts on the default value and opens the full list from the button', async () => {
  const box = await mount((b) => (b.defaultValue = 'Mexico'));
  expect(part<HTMLInputElement>(box, 'input').value).toBe('Mexico');
  part<HTMLButtonElement>(box, 'toggle').click();
  await box.updateComplete;
  expect(box.shadowRoot!.querySelectorAll('[role=option]')).toHaveLength(3);
});

it('filters by prefix, by case, by predicate and by limit', async () => {
  const starts = await mount((b) => (b.filterMode = 'startsWith'));
  expect(await type(starts, 'co')).toEqual(['Colombia']);
  const cased = await mount((b) => (b.caseSensitive = true));
  expect(await type(cased, 'c')).toEqual(['Mexico']);
  const custom = await mount((b) => {
    b.filterPredicate = (option, query) => String(option).endsWith(query);
  });
  expect(await type(custom, 'da')).toEqual(['Canada']);
  const limited = await mount((b) => (b.maxResults = 1));
  expect(await type(limited, 'c')).toHaveLength(1);
});

it('reports the filtered count', async () => {
  const box = await mount();
  let detail: unknown;
  box.addEventListener(
    'war-filter-change',
    (event) => (detail = (event as CustomEvent<unknown>).detail),
  );
  await type(box, 'ca');
  expect(detail).toEqual({ query: 'ca', count: 1 });
});

it('COMB-A10-F15 adds classNames to parts and keeps defaults', async () => {
  const box = await mount((b) => {
    b.classNames = {
      input: 'my-input',
      option: (state) => (state.selected ? 'picked' : 'row'),
      nope: 'x',
    };
  });
  const input = part<HTMLInputElement>(box, 'input');
  expect(input.classList.contains('my-input')).toBe(true);
  box.classNames = { input: 'other' };
  await box.updateComplete;
  expect(input.classList.contains('my-input')).toBe(false);
  expect(input.classList.contains('other')).toBe(true);
});

it('COMB-A10-F20 keeps default styles in the war-components layer', () => {
  const styles = WarComboBox.styles as { cssText: string };
  expect(styles.cssText.startsWith('@layer war-components {')).toBe(true);
});
