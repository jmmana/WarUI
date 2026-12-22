// Text typed and values selected while a feature chunk is still loading are kept.
import { afterEach, expect, it, vi } from 'vitest';
import './war-combo-box.js';
import type { WarComboBox } from './war-combo-box.js';

afterEach(() => document.body.replaceChildren());

const options = [
  { value: 'a', label: 'Alpha' },
  { value: 'b', label: 'Beta' },
];

async function mount(set: (box: WarComboBox) => void): Promise<WarComboBox> {
  const box = document.createElement('war-combo-box') as WarComboBox;
  box.label = 'Letter';
  box.options = options;
  set(box);
  document.body.append(box);
  await box.updateComplete;
  return box;
}

const inputOf = (box: WarComboBox): HTMLInputElement =>
  box.shadowRoot!.querySelector<HTMLInputElement>('[part~=input]')!;

/** Types before the chunk can arrive, then lets every import finish. */
async function typeWhileLoading(box: WarComboBox, text: string): Promise<void> {
  const input = inputOf(box);
  input.focus();
  input.value = text;
  input.dispatchEvent(new Event('input'));
  await vi.dynamicImportSettled();
  await box.updateComplete;
}

it.each([
  ['fast filter', (box: WarComboBox) => (box.memoizeFilter = true)],
  ['validation', (box: WarComboBox) => (box.validators = [() => null])],
  ['grouping', (box: WarComboBox) => (box.groupBy = 'label')],
])('keeps the typed text while the %s chunk loads', async (_name, set) => {
  const box = await mount(set);
  await typeWhileLoading(box, 'Alp');
  expect(inputOf(box).value).toBe('Alp');
});

it('keeps a selection made while the multiple chunk loads', async () => {
  const box = await mount((b) => {
    b.multiple = true;
    b.value = ['b'] as unknown as WarComboBox['value'];
  });
  await vi.dynamicImportSettled();
  await box.updateComplete;
  expect(box.value).toEqual(['b']);
});
