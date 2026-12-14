import { describe, expect, it } from 'vitest';
import {
  decodeGridExampleState,
  encodeGridExampleState,
} from './example-playground-links.js';

describe('example playground links', () => {
  it('round-trips state including unicode', () => {
    const s = { code: 'const a = "ñ";', n: 3 };
    expect(decodeGridExampleState(encodeGridExampleState(s))).toEqual(s);
  });
  it('rejects garbage', () => {
    expect(decodeGridExampleState('%%%')).toBeUndefined();
    expect(
      decodeGridExampleState(encodeGridExampleState({}).slice(0, 0)),
    ).toBeUndefined();
  });
});
