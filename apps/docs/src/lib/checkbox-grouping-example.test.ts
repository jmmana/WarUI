import { describe, expect, it } from 'vitest';
import { checkboxGroupingExample } from './checkbox-grouping-example.js';

describe('WarCheckbox A05 live examples', () => {
  it('provides a runnable, source-backed example for all grouping features', () => {
    for (let index = 1; index <= 12; index += 1) {
      const featureId = `CHEC-A05-F${String(index).padStart(2, '0')}`;
      const example = checkboxGroupingExample(featureId);
      expect(example.featureId).toBe(featureId);
      expect(example.element).toBe('war-checkbox');
      expect(Object.values(example.sources).every(Boolean)).toBe(true);
      expect(example.controls.length).toBeGreaterThan(0);
      expect(example.api?.length).toBeGreaterThan(0);
    }
  });

  it('rejects unknown feature identifiers', () => {
    expect(() => checkboxGroupingExample('CHEC-A05-F13')).toThrow(
      'Unknown checkbox grouping feature',
    );
  });
});
