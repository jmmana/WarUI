import { describe, expect, it } from 'vitest';
import { createGridLookup } from './lookup-column.js';

describe('lookup column', () => {
  it('batches misses once and falls back to the key', async () => {
    const batches: string[][] = [];
    const l = createGridLookup((keys) => {
      batches.push([...keys]);
      return Promise.resolve({ a: 'Alpha' });
    });
    await l.resolve(['a', 'b', 'a']);
    await l.resolve(['a', 'b']);
    expect(batches).toEqual([['a', 'b']]);
    expect(l.labelFor('a')).toBe('Alpha');
    expect(l.labelFor('b')).toBe('#b');
  });
});
