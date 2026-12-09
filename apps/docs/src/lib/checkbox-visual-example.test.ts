import { describe, expect, it } from 'vitest';
import { checkboxVisualExample } from './checkbox-visual-example.js';

describe('WarCheckbox A03 live examples', () => {
  it('provides runnable, source-backed examples for all visual features', () => {
    for (let index = 1; index <= 12; index += 1) {
      const id = `CHEC-A03-F${String(index).padStart(2, '0')}`;
      const example = checkboxVisualExample(id);
      expect(example.featureId).toBe(id);
      expect(example.element).toBe('war-checkbox');
      expect(Object.values(example.sources).every(Boolean)).toBe(true);
      expect(example.controls.length).toBeGreaterThan(0);
    }
  });

  it('rejects identifiers outside A03', () => {
    expect(() => checkboxVisualExample('CHEC-A03-F13')).toThrow(
      'Unknown checkbox visual feature',
    );
  });
});
