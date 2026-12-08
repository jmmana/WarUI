import { describe, expect, it } from 'vitest';
import { checkboxAccessibilityExample } from './checkbox-accessibility-example.js';

describe('WarCheckbox A07 live examples', () => {
  it('provides runnable source-backed examples for the accessibility features', () => {
    for (let index = 1; index <= 12; index += 1) {
      const id = `CHEC-A07-F${String(index).padStart(2, '0')}`;
      const example = checkboxAccessibilityExample(id);
      expect(example.featureId).toBe(id);
      expect(example.element).toBe('war-checkbox');
      expect(Object.values(example.sources).every(Boolean)).toBe(true);
      expect(example.controls.length).toBeGreaterThan(0);
    }
  });

  it('rejects identifiers outside A07', () => {
    expect(() => checkboxAccessibilityExample('CHEC-A07-F13')).toThrow(
      'Unknown checkbox accessibility feature',
    );
  });
});
