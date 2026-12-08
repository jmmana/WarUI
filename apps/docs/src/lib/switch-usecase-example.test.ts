import { describe, expect, it } from 'vitest';
import { switchUsecaseExample } from './switch-usecase-example.js';

describe('WarSwitch A05 live examples', () => {
  it('SWIT-A05-F01..F12 provide examples', () => {
    for (let i = 1; i <= 12; i += 1) {
      const id = `SWIT-A05-F${String(i).padStart(2, '0')}`;
      expect(switchUsecaseExample(id).featureId).toBe(id);
    }
  });
  it('rejects unknown ids', () => {
    expect(() => switchUsecaseExample('SWIT-A05-F13')).toThrow(
      'Unknown switch use-case feature',
    );
  });
});
