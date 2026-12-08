import { describe, expect, it } from 'vitest';
import { checkboxFrameworkExample } from './checkbox-framework-example.js';

describe('WarCheckbox A10 framework examples', () => {
  it('provides interactive examples and source for every supported framework feature', () => {
    for (let index = 1; index <= 12; index += 1) {
      const id = `CHEC-A10-F${String(index).padStart(2, '0')}`;
      const example = checkboxFrameworkExample(id);
      expect(example.featureId).toBe(id);
      expect(example.element).toBe('war-checkbox');
      expect(Object.values(example.sources).every(Boolean)).toBe(true);
      expect(example.controls.length).toBeGreaterThan(0);
    }
  });

  it('rejects identifiers outside A10', () => {
    expect(() => checkboxFrameworkExample('CHEC-A10-F13')).toThrow(
      'Unknown checkbox framework feature',
    );
  });
});
