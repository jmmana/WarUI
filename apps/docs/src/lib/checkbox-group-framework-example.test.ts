import { afterEach, describe, expect, it } from 'vitest';
import { checkboxGroupFrameworkExample } from './checkbox-group-framework-example.js';

afterEach(() => document.body.replaceChildren());

describe('WarCheckboxGroup CHECK-A08 live examples', () => {
  it('renders a working group for every feature', async () => {
    for (let index = 1; index <= 12; index += 1) {
      const featureId = `CHECK-A08-F${String(index).padStart(2, '0')}`;
      const example = checkboxGroupFrameworkExample(featureId);
      expect(Object.values(example.sources).every(Boolean)).toBe(true);
      const target = document.body.appendChild(document.createElement('div'));
      await example.render(target, {});
      const group = target.querySelector('war-checkbox-group');
      await (group as unknown as { updateComplete: Promise<unknown> })
        .updateComplete;
      expect(group?.shadowRoot?.querySelector('fieldset')).toBeTruthy();
      target.querySelectorAll('button').forEach((button) => button.click());
    }
  });

  it('rejects unknown identifiers', () => {
    expect(() => checkboxGroupFrameworkExample('CHECK-A08-F13')).toThrow(
      'Unknown',
    );
  });
});
