import { afterEach, describe, expect, it } from 'vitest';
import {
  checkboxGroupOptionsExample,
  renderCheckboxGroupOptionsExample,
} from './checkbox-group-options-example.js';

afterEach(() => document.body.replaceChildren());

describe('WarCheckboxGroup A01 live examples', () => {
  it('provides all twelve source-backed examples', () => {
    for (let index = 1; index <= 12; index += 1) {
      const id = `CHECK-A01-F${String(index).padStart(2, '0')}`;
      const example = checkboxGroupOptionsExample(id);
      expect(example.featureId).toBe(id);
      expect(example.element).toBe('war-checkbox-group');
      expect(Object.values(example.sources).every(Boolean)).toBe(true);
      expect(example.api?.length).toBeGreaterThan(0);
    }
  });

  it('renders an interactive options example and reports selection', async () => {
    const target = document.createElement('div');
    document.body.append(target);
    await renderCheckboxGroupOptionsExample('CHECK-A01-F01', target);
    const group = target.querySelector('war-checkbox-group');
    await (group as HTMLElement & { updateComplete: Promise<unknown> })
      .updateComplete;
    const checkbox = group?.querySelector('war-checkbox');
    (
      checkbox?.shadowRoot?.querySelector(
        '[part="control"]',
      ) as HTMLButtonElement
    ).click();
    await (group as HTMLElement & { updateComplete: Promise<unknown> })
      .updateComplete;
    expect(target.querySelector('output')?.textContent).toContain('email');
  });

  it('rejects an identifier outside A01', () => {
    expect(() => checkboxGroupOptionsExample('CHECK-A01-F13')).toThrow(
      'Unknown checkbox group feature',
    );
  });
});
