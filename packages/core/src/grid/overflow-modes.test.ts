import { describe, expect, it } from 'vitest';
import { applyGridOverflow } from './overflow-modes.js';

describe('overflow modes', () => {
  it('ellipsis truncates with a hint', () => {
    expect(applyGridOverflow('abcdefghij', 'ellipsis', 5)).toEqual({
      text: 'abcd…',
      truncated: true,
      hint: 'abcdefghij',
    });
  });
  it('clip and wrap', () => {
    expect(applyGridOverflow('abcdefghij', 'clip', 5).text).toBe('abcde');
    expect(applyGridOverflow('abcdefghij', 'wrap', 5).truncated).toBe(false);
    expect(applyGridOverflow('abc', 'ellipsis', 5).truncated).toBe(false);
  });
});
