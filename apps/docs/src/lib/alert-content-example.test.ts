import { describe, expect, it } from 'vitest';
import { alertContentExample } from './alert-content-example.js';

describe('WarAlert A02 live examples', () => {
  it('ALER-A02-F01..F12 provide examples', () => {
    for (let i = 1; i <= 12; i += 1) {
      const id = `ALER-A02-F${String(i).padStart(2, '0')}`;
      expect(alertContentExample(id).featureId).toBe(id);
    }
  });
  it('rejects unknown ids', () => {
    expect(() => alertContentExample('ALER-A02-F13')).toThrow(
      'Unknown alert content feature',
    );
  });
});
