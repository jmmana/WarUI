// A data source set while the code that runs it is still loading must not break the box.
import { afterEach, expect, it, vi } from 'vitest';
import './war-combo-box.js';
import type { WarComboBox } from './war-combo-box.js';

afterEach(() => document.body.replaceChildren());

const create = (): WarComboBox => {
  const box = document.createElement('war-combo-box') as WarComboBox;
  box.label = 'Letter';
  box.debounce = 0;
  return box;
};

async function typeAndSettle(box: WarComboBox, text: string): Promise<void> {
  const input =
    box.shadowRoot!.querySelector<HTMLInputElement>('[part~=input]')!;
  input.focus();
  input.value = text;
  input.dispatchEvent(new Event('input'));
  await vi.dynamicImportSettled();
  await new Promise((done) => setTimeout(done, 60));
  await box.updateComplete;
}

const optionsOf = (box: WarComboBox): number =>
  box.shadowRoot!.querySelectorAll('[role=option]').length;

// The first test runs before anything has loaded the source code.
it('updates with a data source set after connection, before its code is there', async () => {
  const box = create();
  document.body.append(box);
  await box.updateComplete;
  box.dataSource = () => Promise.resolve(['Delta', 'Echo']);
  await expect(box.updateComplete).resolves.toBeDefined();
  await typeAndSettle(box, 'e');
  expect(optionsOf(box)).toBeGreaterThan(0);
});

it('takes a data source set before connection', async () => {
  const box = create();
  box.dataSource = () => Promise.resolve(['Delta', 'Echo']);
  document.body.append(box);
  await expect(box.updateComplete).resolves.toBeDefined();
  await typeAndSettle(box, 'e');
  expect(optionsOf(box)).toBeGreaterThan(0);
});
