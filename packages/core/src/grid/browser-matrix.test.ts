import { describe, expect, it } from 'vitest';
import { createGridBrowserMatrix } from './browser-matrix.js';

describe('browser matrix', () => {
  const m = createGridBrowserMatrix(
    [{ browser: 'chrome', minVersion: 110 }],
    [
      {
        browser: 'safari',
        maxVersion: 16,
        feature: 'sticky',
        workaround: 'use transform',
      },
    ],
  );
  it('checks support and known issues', () => {
    expect(m.supports('chrome', 120)).toBe(true);
    expect(m.supports('chrome', 100)).toBe(false);
    expect(m.knownIssues('safari', 15)).toHaveLength(1);
    expect(m.knownIssues('safari', 17)).toHaveLength(0);
  });
});
