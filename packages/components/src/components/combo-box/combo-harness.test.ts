import { afterEach, expect, it } from 'vitest';
import './war-combo-box.js';
import type { WarComboBox } from './war-combo-box.js';
import { WarComboBoxHarness } from './combo-harness.js';

afterEach(() => document.body.replaceChildren());

async function make(multiple = false): Promise<WarComboBoxHarness> {
  const box = document.createElement('war-combo-box') as WarComboBox;
  box.options = ['Lisbon', 'Oslo', 'Lima'];
  box.multiple = multiple;
  box.required = true;
  document.body.append(box);
  await box.updateComplete;
  return WarComboBoxHarness.find(document.body);
}

it('COMB-A14-F07 opens, types, selects by label and reads the result', async () => {
  const h = await make();
  expect(h.isOpen()).toBe(false);
  await h.type('li');
  expect(h.isOpen()).toBe(true);
  expect(h.getOptions().map((o) => o.label)).toEqual(['Lisbon', 'Lima']);
  await h.selectByLabel('Lisbon');
  expect(h.getSelectedLabels()).toEqual(['Lisbon']);
  expect(h.isOpen()).toBe(false);
  await h.deselect();
  expect(h.getSelectedLabels()).toEqual([]);
  await h.selectByValue('Oslo');
  expect(h.getSelectedLabels()).toEqual(['Oslo']);
  await expect(h.selectByLabel('Nowhere')).rejects.toThrow('No option');
  expect(h.isDisabled()).toBe(false);
});

it('COMB-A14-F07 handles multiple selection and the active option', async () => {
  const h = await make(true);
  await h.selectByLabel('Oslo');
  await h.selectByLabel('Lima');
  expect(h.getSelectedLabels()).toEqual(['Oslo', 'Lima']);
  await h.deselect('Oslo');
  expect(h.getSelectedLabels()).toEqual(['Lima']);
  await h.open();
  await h.close();
  expect(h.isOpen()).toBe(false);
  expect(h.getErrorText()).toBeTypeOf('string');
  expect(() =>
    WarComboBoxHarness.find(document.createElement('div')),
  ).toThrow();
});
