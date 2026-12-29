import { describe, expect, it } from 'vitest';
// @ts-expect-error: a build script without types
import { planCopies } from '../../scripts/write-redirects.mjs';

describe('write-redirects', () => {
  it('copies each old address to its numbered one and refuses a repeated target', () => {
    const line =
      '/docs/components/a/A-1/ /docs/components/a/WarA-001-0001/ 301';
    expect(planCopies(`${line}\n`, '/docs/')).toEqual([
      {
        from: 'components/a/A-1/index.html',
        to: 'components/a/WarA-001-0001/index.html',
      },
    ]);
    expect(() => planCopies(`${line}\n${line}`, '/docs')).toThrow(
      'same address',
    );
  });
});
