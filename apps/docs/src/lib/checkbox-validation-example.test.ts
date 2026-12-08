import { describe, expect, it } from 'vitest';
import { checkboxValidationExample } from './checkbox-validation-example.js';

describe('WarCheckbox A06 live examples', () => {
  it('provides source-backed examples for all validation features', () => {
    for (let index = 1; index <= 12; index += 1) {
      const id = `CHEC-A06-F${String(index).padStart(2, '0')}`;
      const example = checkboxValidationExample(id);
      expect(example.featureId).toBe(id);
      expect(example.element).toBe('war-checkbox');
      expect(Object.values(example.sources).every(Boolean)).toBe(true);
      expect(example.controls.length).toBeGreaterThan(0);
    }
  });

  it('rejects feature identifiers outside A06', () => {
    expect(() => checkboxValidationExample('CHEC-A06-F13')).toThrow(
      'Unknown checkbox validation feature',
    );
  });
});
