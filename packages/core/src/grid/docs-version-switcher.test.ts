import { describe, expect, it } from 'vitest';
import { createGridDocsVersions } from './docs-version-switcher.js';

describe('docs versions', () => {
  const d = createGridDocsVersions([
    { version: '1.0.0', examples: ['a'] },
    { version: '1.2.0', examples: ['a', 'b'] },
  ]);
  it('lists newest first', () => {
    expect(d.latest).toBe('1.2.0');
    expect(d.list).toEqual(['1.2.0', '1.0.0']);
  });
  it('pins missing examples to an older version', () => {
    expect(d.resolveExample('b', '1.2.0')).toEqual({
      version: '1.2.0',
      pinned: false,
    });
    expect(d.resolveExample('a', '1.1.0')).toEqual({
      version: '1.0.0',
      pinned: true,
    });
    expect(d.resolveExample('b', '1.0.0')).toBeUndefined();
  });
});
