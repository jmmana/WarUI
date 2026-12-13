import { describe, expect, it } from 'vitest';
import { computeGridFooterHeight } from './footer-wrap.js';

describe('footer wrap', () => {
  it('grows with wrapped lines up to the max', () => {
    expect(computeGridFooterHeight('x'.repeat(10), 800)).toEqual({
      lines: 1,
      truncated: false,
      height: 32,
    });
    expect(computeGridFooterHeight('x'.repeat(100), 80)).toEqual({
      lines: 3,
      truncated: true,
      height: 72,
    });
  });
});
