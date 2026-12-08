import { describe, expect, it } from 'vitest';
import { switchGroupExample } from './switch-group-example.js';

describe('WarSwitch A04 live examples', () => {
  it('SWIT-A04-F01..F12 provide examples', () => {
    for (let i = 1; i <= 12; i += 1) {
      const id = `SWIT-A04-F${String(i).padStart(2, '0')}`;
      expect(switchGroupExample(id).featureId).toBe(id);
    }
  });
  it('rejects unknown ids', () => {
    expect(() => switchGroupExample('SWIT-A04-F13')).toThrow(
      'Unknown switch group feature',
    );
  });
});
