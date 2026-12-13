import { describe, expect, it } from 'vitest';
import { checkGridEnvironment } from './environment-check.js';

describe('environment check', () => {
  const matrix = {
    browsers: { chrome: 110, firefox: 110 },
    unsupported: ['ie'],
    node: 20,
  };
  it('classifies', () => {
    expect(
      checkGridEnvironment(matrix, { browser: 'chrome', version: 120 }).status,
    ).toBe('supported');
    expect(
      checkGridEnvironment(matrix, { browser: 'chrome', version: 90 }).status,
    ).toBe('unsupported');
    expect(
      checkGridEnvironment(matrix, { browser: 'ie', version: 11 }).status,
    ).toBe('unsupported');
    expect(
      checkGridEnvironment(matrix, {
        browser: 'chrome',
        version: 120,
        node: 18,
      }),
    ).toMatchObject({ status: 'partial' });
    expect(
      checkGridEnvironment(matrix, { browser: 'opera', version: 90 }).status,
    ).toBe('unsupported');
  });
});
