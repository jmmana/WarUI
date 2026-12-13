import { describe, expect, it } from 'vitest';
import { resolveGridHeaderOrientation } from './vertical-headers.js';

describe('vertical headers', () => {
  it('horizontal keeps a single line height', () => {
    expect(resolveGridHeaderOrientation('Total').minHeight).toBe(32);
  });
  it('rotation grows with the label', () => {
    expect(resolveGridHeaderOrientation('Quantity', 90)).toMatchObject({
      writingMode: 'vertical-rl',
      minHeight: 76,
    });
    expect(resolveGridHeaderOrientation('Quantity', 45).minHeight).toBeLessThan(
      76,
    );
  });
});
