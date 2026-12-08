import { describe, expect, it } from 'vitest';
import { triStateA11yExample } from './tri-state-a11y-example.js';

describe('WarTriStateCheckbox A05 live examples', () => {
  it('TRIS-A05-F01..F12 provide examples', () => {
    for (let i = 1; i <= 12; i += 1) {
      const id = `TRIS-A05-F${String(i).padStart(2, '0')}`;
      const ex = triStateA11yExample(id);
      expect(ex.featureId).toBe(id);
      expect(ex.element).toBe('war-tri-state-checkbox');
      expect(ex.api.length).toBeGreaterThan(0);
    }
  });
  it('rejects unknown ids', () => {
    expect(() => triStateA11yExample('TRIS-A05-F13')).toThrow(
      'Unknown tri-state accessibility feature',
    );
  });
});
