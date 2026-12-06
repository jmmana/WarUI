import { describe, expect, it } from 'vitest';
import { checkboxInteractionExample } from './checkbox-interaction-example.js';

describe('WarCheckbox A04 live examples', () => {
  it('provides one source-backed example for every interaction feature', () => {
    for (let index = 1; index <= 12; index += 1) {
      const featureId = `CHEC-A04-F${String(index).padStart(2, '0')}`;
      const example = checkboxInteractionExample(featureId);
      expect(example.featureId).toBe(featureId);
      expect(example.element).toBe('war-checkbox');
      expect(Object.values(example.sources).every(Boolean)).toBe(true);
      expect(example.controls.length).toBeGreaterThan(0);
      expect(example.api?.length).toBeGreaterThan(0);
    }
  });

  it('rejects identifiers outside A04', () => {
    expect(() => checkboxInteractionExample('CHEC-A04-F13')).toThrow(
      'Unknown checkbox interaction feature',
    );
  });
});
