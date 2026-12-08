import { describe, expect, it } from 'vitest';
import { triStateFrameworkExample } from './tri-state-framework-example.js';

describe('WarTriStateCheckbox A08 live examples', () => {
  it('TRIS-A08-F01..F12 provide examples', () => {
    for (let i = 1; i <= 12; i += 1) {
      const id = `TRIS-A08-F${String(i).padStart(2, '0')}`;
      const ex = triStateFrameworkExample(id);
      expect(ex.featureId).toBe(id);
      expect(ex.element).toBe('war-tri-state-checkbox');
      expect(ex.api.length).toBeGreaterThan(0);
    }
  });
  it('rejects unknown ids', () => {
    expect(() => triStateFrameworkExample('TRIS-A08-F13')).toThrow(
      'Unknown tri-state framework feature',
    );
  });
});
