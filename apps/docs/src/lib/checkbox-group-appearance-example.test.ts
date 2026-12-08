import { describe, expect, it } from 'vitest';
import { checkboxGroupAppearanceExample } from './checkbox-group-appearance-example.js';

describe('WarCheckboxGroup CHECK-A03 live examples', () => {
  it('provides source-backed API examples and controls for all appearance features', () => {
    for (let index = 1; index <= 12; index += 1) {
      const featureId = `CHECK-A03-F${String(index).padStart(2, '0')}`;
      const example = checkboxGroupAppearanceExample(featureId);
      expect(example.featureId).toBe(featureId);
      expect(example.element).toBe('war-checkbox-group');
      expect(Object.values(example.sources).every(Boolean)).toBe(true);
      expect(example.controls.length).toBeGreaterThan(0);
      expect(example.api?.length).toBeGreaterThan(0);
    }
  });

  it('rejects unknown feature identifiers', () => {
    expect(() => checkboxGroupAppearanceExample('CHECK-A03-F13')).toThrow(
      'Unknown checkbox group appearance feature',
    );
  });
});
