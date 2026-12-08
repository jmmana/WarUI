import { describe, expect, it } from 'vitest';
import { checkboxReliabilityExample } from './checkbox-reliability-example.js';

describe('WarCheckbox A11 live examples', () => {
  it('CHEC-A11-F01..F12 provide source-backed interactive examples', () => {
    for (let index = 1; index <= 12; index += 1) {
      const id = `CHEC-A11-F${String(index).padStart(2, '0')}`;
      const example = checkboxReliabilityExample(id);
      expect(example.featureId).toBe(id);
      expect(example.element).toBe('war-checkbox');
      expect(Object.values(example.sources).every(Boolean)).toBe(true);
      expect(example.controls.length).toBeGreaterThan(0);
    }
  });

  it('rejects identifiers outside A11', () => {
    expect(() => checkboxReliabilityExample('CHEC-A11-F13')).toThrow(
      'Unknown checkbox reliability feature',
    );
  });
});
