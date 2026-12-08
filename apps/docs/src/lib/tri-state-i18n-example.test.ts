import { describe, expect, it } from 'vitest';
import { triStateI18nExample } from './tri-state-i18n-example.js';

describe('WarTriStateCheckbox A07 live examples', () => {
  it('TRIS-A07-F01..F12 provide examples', () => {
    for (let i = 1; i <= 12; i += 1) {
      const id = `TRIS-A07-F${String(i).padStart(2, '0')}`;
      const ex = triStateI18nExample(id);
      expect(ex.featureId).toBe(id);
      expect(ex.element).toBe('war-tri-state-checkbox');
      expect(ex.api.length).toBeGreaterThan(0);
    }
  });
  it('rejects unknown ids', () => {
    expect(() => triStateI18nExample('TRIS-A07-F13')).toThrow(
      'Unknown tri-state i18n feature',
    );
  });
});
