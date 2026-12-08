import { describe, expect, it } from 'vitest';
import { triStateInteractionExample } from './tri-state-interaction-example.js';

describe('WarTriStateCheckbox A04 live examples', () => {
  it('TRIS-A04-F01..F12 provide examples', () => {
    for (let i = 1; i <= 12; i += 1) {
      const id = `TRIS-A04-F${String(i).padStart(2, '0')}`;
      const ex = triStateInteractionExample(id);
      expect(ex.featureId).toBe(id);
      expect(ex.element).toBe('war-tri-state-checkbox');
      expect(ex.api.length).toBeGreaterThan(0);
    }
  });
  it('rejects unknown ids', () => {
    expect(() => triStateInteractionExample('TRIS-A04-F13')).toThrow(
      'Unknown tri-state interaction feature',
    );
  });
});
