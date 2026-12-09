import { describe, expect, it } from 'vitest';
import { switchInteractionExample } from './switch-interaction-example.js';

describe('WarSwitch A02 live examples', () => {
  it('SWIT-A02-F01..F12 provide examples', () => {
    for (let i = 1; i <= 12; i += 1) {
      const id = `SWIT-A02-F${String(i).padStart(2, '0')}`;
      expect(switchInteractionExample(id).featureId).toBe(id);
    }
  });
  it('rejects unknown ids', () => {
    expect(() => switchInteractionExample('SWIT-A02-F13')).toThrow(
      'Unknown switch interaction feature',
    );
  });
});
