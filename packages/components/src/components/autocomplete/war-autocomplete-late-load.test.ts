import { afterEach, describe, expect, it, vi } from 'vitest';
import { WarAutocomplete } from './war-autocomplete.js';

const gate = vi.hoisted(() => {
  let open = () => {};
  const wait = new Promise<void>((resolve) => (open = resolve));
  return { wait, open: () => open() };
});

vi.mock('./autocomplete-feature-all.js', async (importActual) => {
  await gate.wait;
  return importActual();
});

afterEach(() => document.body.replaceChildren());

describe('features that arrive late', () => {
  it('holds the first draw, then serves the dataSource', async () => {
    const dataSource = vi.fn(() => Promise.resolve(['Alpha']));
    const field = new WarAutocomplete();
    field.dataSource = dataSource;
    field.debounce = 0;
    field.openOnFocus = true;
    document.body.append(field);
    await new Promise((resolve) => setTimeout(resolve, 20));
    expect(field.shadowRoot!.querySelector('input')).toBeNull();
    gate.open();
    await field.updateComplete;
    const input = field.shadowRoot!.querySelector('input')!;
    input.value = 'al';
    input.dispatchEvent(new InputEvent('input', { bubbles: true }));
    await vi.waitFor(() => expect(dataSource).toHaveBeenCalled());
  });
});
