import { describe, expect, it } from 'vitest';
import { switchAppearanceExample } from './switch-appearance-example.js';

describe('WarSwitch A03 live examples', () => {
  it('SWIT-A03-F01..F12 provide examples', () => {
    for (let i = 1; i <= 12; i += 1) {
      const id = `SWIT-A03-F${String(i).padStart(2, '0')}`;
      expect(switchAppearanceExample(id).featureId).toBe(id);
    }
  });
  it('rejects unknown ids', () => {
    expect(() => switchAppearanceExample('SWIT-A03-F13')).toThrow(
      'Unknown switch appearance feature',
    );
  });
});
