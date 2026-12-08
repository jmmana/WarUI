import { describe, expect, it } from 'vitest';
import { triStatePerformanceExample } from './tri-state-performance-example.js';

describe('WarTriStateCheckbox A09 live examples', () => {
  it('TRIS-A09-F01..F12 provide examples', () => {
    for (let i = 1; i <= 12; i += 1) {
      const id = `TRIS-A09-F${String(i).padStart(2, '0')}`;
      const ex = triStatePerformanceExample(id);
      expect(ex.featureId).toBe(id);
      expect(ex.element).toBe('war-tri-state-checkbox');
      expect(ex.api.length).toBeGreaterThan(0);
    }
  });
  it('rejects unknown ids', () => {
    expect(() => triStatePerformanceExample('TRIS-A09-F13')).toThrow(
      'Unknown tri-state performance feature',
    );
  });
});
