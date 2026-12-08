import { afterEach, describe, expect, it } from 'vitest';
import { checkboxGroupAccessibilityExample } from './checkbox-group-accessibility-example.js';

afterEach(() => document.body.replaceChildren());

describe('WarCheckboxGroup CHECK-A05 live examples', () => {
  it('renders a working group for every accessibility feature', async () => {
    for (let index = 1; index <= 12; index += 1) {
      const featureId = `CHECK-A05-F${String(index).padStart(2, '0')}`;
      const example = checkboxGroupAccessibilityExample(featureId);
      const target = document.body.appendChild(document.createElement('div'));
      await example.render(target, {});
      expect(target.querySelector('war-checkbox-group')).not.toBeNull();
    }
  });
});
