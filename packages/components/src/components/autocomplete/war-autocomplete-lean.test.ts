import { afterEach, describe, expect, it } from 'vitest';
import { hasAutoCompleteFeature } from './autocomplete-features.js';
import { WarAutocomplete } from './war-autocomplete.js';

afterEach(() => document.body.replaceChildren());

describe('lean entry (no optional feature imported)', () => {
  it('filters plain options without any feature module', async () => {
    const el = new WarAutocomplete();
    el.options = ['Alpha', 'Beta', 'Gamma'];
    document.body.append(el);
    await el.updateComplete;
    expect(hasAutoCompleteFeature('groups')).toBe(false);
    const input = el.shadowRoot!.querySelector('input')!;
    input.click();
    await el.updateComplete;
    expect(el.shadowRoot!.querySelectorAll('[role=option]')).toHaveLength(3);
  });

  it('names the missing feature when it is used', async () => {
    const el = new WarAutocomplete();
    el.options = [{ n: 'a', g: 'x' }];
    el.textField = 'n';
    el.groupBy = 'g';
    document.body.append(el);
    await expect(
      (async () => {
        await el.updateComplete;
        el.shadowRoot!.querySelector('input')!.click();
        await el.updateComplete;
      })(),
    ).rejects.toThrow(/"groups" feature is not loaded/);
  });
});
