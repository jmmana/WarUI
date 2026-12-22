// When the code of a data source cannot be downloaded the box stays a plain, usable box.
import { afterEach, expect, it, vi } from 'vitest';
import './war-combo-box.js';
import type { WarComboBox } from './war-combo-box.js';

vi.mock('./features/async.js', () => {
  throw new Error('offline');
});

afterEach(() => document.body.replaceChildren());

it.each([['before'], ['after']])(
  'stays usable with a data source set %s connection when its code fails to load',
  async (when) => {
    const source = vi.fn(() => Promise.resolve(['Delta']));
    const box = document.createElement('war-combo-box') as WarComboBox;
    box.label = 'Letter';
    box.debounce = 0;
    if (when === 'before') box.dataSource = source;
    document.body.append(box);
    await box.updateComplete;
    if (when === 'after') box.dataSource = source;
    await vi.dynamicImportSettled();
    await expect(box.updateComplete).resolves.toBeDefined();
    const input =
      box.shadowRoot!.querySelector<HTMLInputElement>('[part~=input]')!;
    input.value = 'd';
    input.dispatchEvent(new Event('input'));
    await vi.dynamicImportSettled();
    await expect(box.updateComplete).resolves.toBeDefined();
    expect(input.value).toBe('d');
    expect(source).not.toHaveBeenCalled();
  },
);
