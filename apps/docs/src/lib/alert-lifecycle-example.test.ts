import { describe, expect, it } from 'vitest';
import { alertLifecycleExample } from './alert-lifecycle-example.js';

describe('WarAlert A03 live examples', () => {
  it('ALER-A03-F01..F12 provide examples', () => {
    for (let i = 1; i <= 12; i += 1) {
      const id = `ALER-A03-F${String(i).padStart(2, '0')}`;
      expect(alertLifecycleExample(id).featureId).toBe(id);
    }
  });
  it('rejects unknown ids', () => {
    expect(() => alertLifecycleExample('ALER-A03-F13')).toThrow(
      'Unknown alert lifecycle feature',
    );
  });
});
