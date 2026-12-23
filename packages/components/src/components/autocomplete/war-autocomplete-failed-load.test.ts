import { afterEach, describe, expect, it, vi } from 'vitest';
import { WarAutocomplete } from './war-autocomplete.js';

vi.mock('./autocomplete-feature-all.js', () => {
  throw new Error('offline');
});

afterEach(() => document.body.replaceChildren());

describe('features that fail to load', () => {
  it('shows an error with Retry, and updateComplete still resolves', async () => {
    const field = new WarAutocomplete();
    field.dataSource = () => Promise.resolve([]);
    document.body.append(field);
    await field.updateComplete;
    const root = field.shadowRoot!;
    expect(root.querySelector('[role=alert]')).not.toBeNull();
    const retry = root.querySelector<HTMLButtonElement>('[part=retry]')!;
    expect(retry.textContent!.trim()).toBe('Retry');
    retry.click();
    await new Promise((resolve) => setTimeout(resolve, 20));
    expect(root.querySelector('[role=alert]')).not.toBeNull();
  });
});
