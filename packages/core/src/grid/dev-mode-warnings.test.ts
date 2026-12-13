import { describe, expect, it } from 'vitest';
import { createGridDevWarnings } from './dev-mode-warnings.js';

describe('dev-mode warnings', () => {
  it('dedupes and suppresses', () => {
    const w = createGridDevWarnings({ suppress: ['WG-2'] });
    expect(w.warn('WG-1', 'a')).toBe(true);
    expect(w.warn('WG-1', 'a')).toBe(false);
    expect(w.warn('WG-2', 'b')).toBe(false);
  });
  it('throws at error level', () => {
    expect(() =>
      createGridDevWarnings({ level: 'error' }).warn('WG-3', 'x'),
    ).toThrow('WG-3');
  });
});
