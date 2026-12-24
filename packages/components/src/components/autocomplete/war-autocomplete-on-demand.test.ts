import { afterEach, describe, expect, it, vi } from 'vitest';
import { hasAutoCompleteFeature } from './autocomplete-features.js';
import { WarAutocomplete } from './war-autocomplete.js';

afterEach(() => document.body.replaceChildren());

const type = async (field: WarAutocomplete, text: string) => {
  const input = field.shadowRoot!.querySelector('input')!;
  input.value = text;
  input.dispatchEvent(new InputEvent('input', { bubbles: true }));
  await field.updateComplete;
};

describe('component entry: features load when a property needs them', () => {
  it('draws a plain field without loading anything', async () => {
    const field = new WarAutocomplete();
    field.options = ['Alpha', 'Beta'];
    document.body.append(field);
    await field.updateComplete;
    expect(hasAutoCompleteFeature('async')).toBe(false);
  });

  it('calls dataSource', async () => {
    const dataSource = vi.fn(() => Promise.resolve(['Alpha']));
    const field = new WarAutocomplete();
    field.dataSource = dataSource;
    field.debounce = 0;
    document.body.append(field);
    await field.updateComplete;
    await type(field, 'al');
    await vi.waitFor(() => expect(dataSource).toHaveBeenCalled());
  });

  it('draws the chips of a multiple field', async () => {
    const field = new WarAutocomplete();
    field.multiple = true;
    field.options = ['Alpha', 'Beta'];
    field.setValues(['Beta']);
    document.body.append(field);
    await field.updateComplete;
    expect(field.shadowRoot!.textContent).toContain('Beta');
    expect(field.getSelectedKeys()).toEqual(['Beta']);
  });
});
