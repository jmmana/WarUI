import { afterEach, describe, expect, it } from 'vitest';
import { checkboxGroupSelectionExample } from './checkbox-group-selection-example.js';

afterEach(() => document.body.replaceChildren());

describe('WarCheckboxGroup CHECK-A02 live examples', () => {
  it('provides source-backed API examples for all selection features', () => {
    for (let index = 1; index <= 12; index += 1) {
      const featureId = `CHECK-A02-F${String(index).padStart(2, '0')}`;
      const example = checkboxGroupSelectionExample(featureId);
      expect(example.featureId).toBe(featureId);
      expect(example.element).toBe('war-checkbox-group');
      expect(Object.values(example.sources).every(Boolean)).toBe(true);
      expect(example.api?.length).toBeGreaterThan(0);
    }
  });

  it('rejects unknown feature identifiers', () => {
    expect(() => checkboxGroupSelectionExample('CHECK-A02-F13')).toThrow(
      'Unknown checkbox group feature',
    );
  });
});
