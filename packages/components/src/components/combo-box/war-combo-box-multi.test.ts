import { afterEach, expect, it } from 'vitest';
import './war-combo-box.js';
import type { WarComboBox } from './war-combo-box.js';

afterEach(() => document.body.replaceChildren());

async function mount(
  set: (box: WarComboBox) => void = () => {},
): Promise<WarComboBox> {
  const box = document.createElement('war-combo-box') as WarComboBox;
  box.options = ['Canada', 'Colombia', 'Mexico'];
  box.multiple = true;
  set(box);
  document.body.append(box);
  await box.updateComplete;
  return box;
}

const all = (box: WarComboBox, selector: string) => [
  ...box.shadowRoot!.querySelectorAll<HTMLElement>(selector),
];
const input = (box: WarComboBox) =>
  box.shadowRoot!.querySelector<HTMLInputElement>('[part=input]')!;
const press = async (box: WarComboBox, key: string) => {
  input(box).dispatchEvent(new KeyboardEvent('keydown', { key }));
  await box.updateComplete;
};
const type = async (box: WarComboBox, text: string) => {
  input(box).value = text;
  input(box).dispatchEvent(new Event('input'));
  await box.updateComplete;
};

it('toggles options into chips and respects limits and locked values', async () => {
  const box = await mount((b) => {
    b.maxSelected = 2;
    b.lockedValues = ['Canada'];
    b.values = ['Canada'];
  });
  const events: string[] = [];
  box.addEventListener('war-limit', () => events.push('limit'));
  box.show();
  await box.updateComplete;
  all(box, '[role=option]')[1]!.click();
  all(box, '[role=option]')[2]!.click();
  await box.updateComplete;
  expect(box.values).toEqual(['Canada', 'Colombia']);
  expect(events).toEqual(['limit']);
  expect(all(box, '[part=chip-remove]')).toHaveLength(1);
  await press(box, 'Backspace');
  expect(box.values).toEqual(['Canada']);
  box.clear();
  expect(box.selectedValues).toEqual(['Canada']);
});

it('creates tags, refuses invalid ones and selects all', async () => {
  const box = await mount((b) => {
    b.creatable = true;
    b.selectAll = true;
    b.validateTag = (text) => (text === 'wrong' ? 'No' : null);
  });
  await type(box, 'wrong');
  await press(box, 'Enter');
  expect(box.selectedValues).toEqual([]);
  await type(box, 'Chile');
  await press(box, 'Enter');
  expect(box.selectedValues).toEqual(['Chile']);
  box.show();
  await box.updateComplete;
  all(box, '[role=option]')[0]!.click();
  expect(box.selectedValues).toHaveLength(4);
});

it('validates counts, tracks dirtiness and resets', async () => {
  const box = await mount((b) => {
    b.required = true;
    b.minSelected = 2;
    b.defaultValues = ['Mexico'];
  });
  expect(box.validationMessage).toBe('Select at least 2.');
  expect(box.dirty).toBe(false);
  box.addValue('Canada');
  expect(box.checkValidity()).toBe(true);
  expect(box.dirty).toBe(true);
  box.formResetCallback();
  expect(box.selectedValues).toEqual(['Mexico']);
});

it('jumps by typing in select-only mode and runs async validators', async () => {
  const box = await mount((b) => {
    b.multiple = false;
    b.selectOnly = true;
    b.validator = () => Promise.resolve('Nope');
  });
  await press(box, 'm');
  await press(box, 'Enter');
  expect(box.value).toBe('Mexico');
  await new Promise((done) => setTimeout(done, 0));
  expect(box.validationMessage).toBe('Nope');
});
