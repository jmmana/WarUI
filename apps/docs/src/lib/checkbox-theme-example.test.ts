import { describe, expect, it } from 'vitest';
import { checkboxThemeExample } from './checkbox-theme-example.js';

describe('WarCheckbox A08 live examples', () => {
  it('provides interactive, source-backed examples for all theme features', () => {
    for (let index = 1; index <= 12; index += 1) {
      const id = `CHEC-A08-F${String(index).padStart(2, '0')}`;
      const example = checkboxThemeExample(id);
      expect(example.featureId).toBe(id);
      expect(example.element).toBe('war-checkbox');
      expect(Object.values(example.sources).every(Boolean)).toBe(true);
      expect(example.controls.length).toBeGreaterThan(0);
    }
  });

  it('rejects identifiers outside A08', () => {
    expect(() => checkboxThemeExample('CHEC-A08-F13')).toThrow(
      'Unknown checkbox theme feature',
    );
  });
});
