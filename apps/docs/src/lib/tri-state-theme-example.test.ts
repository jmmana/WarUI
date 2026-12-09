import { describe, expect, it } from 'vitest';
import { triStateThemeExample } from './tri-state-theme-example.js';

describe('WarTriStateCheckbox A06 live examples', () => {
  it('TRIS-A06-F01..F12 provide examples', () => {
    for (let i = 1; i <= 12; i += 1) {
      const id = `TRIS-A06-F${String(i).padStart(2, '0')}`;
      const ex = triStateThemeExample(id);
      expect(ex.featureId).toBe(id);
      expect(ex.element).toBe('war-tri-state-checkbox');
      expect(ex.api.length).toBeGreaterThan(0);
    }
  });
  it('rejects unknown ids', () => {
    expect(() => triStateThemeExample('TRIS-A06-F13')).toThrow(
      'Unknown tri-state theme feature',
    );
  });
});
