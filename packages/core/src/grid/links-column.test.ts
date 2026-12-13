import { describe, expect, it } from 'vitest';
import { getGridLinkItems } from './links-column.js';

describe('links column', () => {
  it('parses strings, objects and drops unsafe schemes', () => {
    expect(getGridLinkItems('https://a.test, javascript:x')).toEqual([
      { label: 'a.test', href: 'https://a.test' },
    ]);
    expect(
      getGridLinkItems([{ label: 'Docs', href: 'https://d.test' }]),
    ).toEqual([{ label: 'Docs', href: 'https://d.test' }]);
    expect(getGridLinkItems(5)).toEqual([]);
  });
});
