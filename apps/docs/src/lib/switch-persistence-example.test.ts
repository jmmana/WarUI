import { describe, expect, it } from 'vitest';
import { switchPersistenceExample } from './switch-persistence-example.js';

describe('WarSwitch A06 live examples', () => {
  it('SWIT-A06-F01..F12 provide examples', () => {
    for (let i = 1; i <= 12; i += 1) {
      const id = `SWIT-A06-F${String(i).padStart(2, '0')}`;
      expect(switchPersistenceExample(id).featureId).toBe(id);
    }
  });
  it('rejects unknown ids', () => {
    expect(() => switchPersistenceExample('SWIT-A06-F13')).toThrow(
      'Unknown switch persistence feature',
    );
  });
});
