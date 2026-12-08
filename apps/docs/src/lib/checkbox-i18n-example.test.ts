import { describe, expect, it } from 'vitest';
import { checkboxI18nExample } from './checkbox-i18n-example.js';

describe('WarCheckbox A09 live examples', () => {
  it('provides interactive, source-backed examples for all RTL and i18n features', () => {
    for (let index = 1; index <= 12; index += 1) {
      const id = `CHEC-A09-F${String(index).padStart(2, '0')}`;
      const example = checkboxI18nExample(id);
      expect(example.featureId).toBe(id);
      expect(example.element).toBe('war-checkbox');
      expect(Object.values(example.sources).every(Boolean)).toBe(true);
      expect(example.controls.length).toBeGreaterThan(0);
    }
  });

  it('rejects identifiers outside A09', () => {
    expect(() => checkboxI18nExample('CHEC-A09-F13')).toThrow(
      'Unknown checkbox i18n feature',
    );
  });
});
