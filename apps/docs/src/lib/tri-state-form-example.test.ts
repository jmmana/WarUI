import { describe, expect, it } from 'vitest';
import { triStateFormExample } from './tri-state-form-example.js';

describe('WarTriStateCheckbox A03 live examples', () => {
  it('TRIS-A03-F01..F12 provide examples', () => {
    for (let i = 1; i <= 12; i += 1) {
      const id = `TRIS-A03-F${String(i).padStart(2, '0')}`;
      const ex = triStateFormExample(id);
      expect(ex.featureId).toBe(id);
      expect(ex.element).toBe('war-tri-state-checkbox');
      expect(ex.api.length).toBeGreaterThan(0);
    }
  });
  it('rejects unknown ids', () => {
    expect(() => triStateFormExample('TRIS-A03-F13')).toThrow(
      'Unknown tri-state form feature',
    );
  });
});
