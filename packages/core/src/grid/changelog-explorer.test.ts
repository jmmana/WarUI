import { describe, expect, it } from 'vitest';
import { exploreGridChangelog, nextGridVersion } from './changelog-explorer.js';

describe('changelog explorer', () => {
  it('bumps by the largest change', () => {
    expect(nextGridVersion('1.2.3', [{ type: 'fix' }])).toBe('1.2.4');
    expect(
      nextGridVersion('1.2.3', [{ type: 'fix' }, { type: 'feature' }]),
    ).toBe('1.3.0');
    expect(nextGridVersion('1.2.3', [{ type: 'breaking' }])).toBe('2.0.0');
  });
  it('filters by range and type', () => {
    const e = [
      { version: '1.0.0', type: 'feature' as const, summary: 'a' },
      { version: '1.10.0', type: 'breaking' as const, summary: 'b' },
    ];
    expect(
      exploreGridChangelog(e, { from: '1.2.0' }).map((x) => x.summary),
    ).toEqual(['b']);
    expect(exploreGridChangelog(e, { type: 'feature' })).toHaveLength(1);
  });
});
