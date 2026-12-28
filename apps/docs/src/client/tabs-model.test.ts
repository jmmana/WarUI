import { describe, expect, it } from 'vitest';
import {
  decodeHash,
  findNextIndex,
  pickInitialView,
  readHashView,
} from './tabs-model.js';

describe('docs tabs rules', () => {
  it('maps the hashes and the old anchors', () => {
    expect(readHashView('#example')).toBe('example');
    expect(readHashView('#source')).toBe('example');
    expect(readHashView('#demo')).toBe('demo');
    expect(readHashView('#preview')).toBe('demo');
    expect(readHashView('#api')).toBeUndefined();
    expect(readHashView('#toString')).toBeUndefined();
    expect(readHashView('')).toBeUndefined();
  });

  it('puts the hash over the stored choice over Demo', () => {
    expect(pickInitialView('#demo', 'example')).toBe('demo');
    expect(pickInitialView('#source', 'demo')).toBe('example');
    expect(pickInitialView('#api', 'example')).toBe('example');
    expect(pickInitialView('', null)).toBe('demo');
    expect(pickInitialView('', 'old value')).toBe('demo');
  });

  it('moves with the arrows, mirrored right to left', () => {
    expect(findNextIndex('ArrowRight', 0, 2, false)).toBe(1);
    expect(findNextIndex('ArrowRight', 1, 2, false)).toBe(0);
    expect(findNextIndex('ArrowLeft', 0, 3, true)).toBe(1);
    expect(findNextIndex('ArrowRight', 0, 3, true)).toBe(2);
    expect(findNextIndex('Home', 2, 3, false)).toBe(0);
    expect(findNextIndex('End', 0, 3, false)).toBe(2);
    expect(findNextIndex('a', 0, 2, false)).toBeUndefined();
  });
});

describe('decodeHash', () => {
  it('keeps a malformed escape as written', () => {
    expect(decodeHash('#a%20b')).toBe('a b');
    expect(decodeHash('#%E0%A4%A')).toBe('%E0%A4%A');
  });
});
