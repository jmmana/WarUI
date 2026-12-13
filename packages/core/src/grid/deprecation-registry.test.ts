import { describe, expect, it } from 'vitest';
import { createGridDeprecationRegistry } from './deprecation-registry.js';

describe('deprecation registry', () => {
  it('notifies once per symbol', () => {
    const seen: string[] = [];
    const r = createGridDeprecationRegistry(
      [
        {
          code: 'WG-DEP-1',
          symbol: 'old',
          since: '1.1',
          removeIn: '2.0',
          replacement: 'next',
        },
      ],
      (d) => seen.push(d.code),
    );
    expect(r.use('old')).toBe(true);
    r.use('old');
    expect(r.use('fine')).toBe(false);
    expect(seen).toEqual(['WG-DEP-1']);
  });
});
