import { describe, expect, it } from 'vitest';
import {
  multiSelectCheckEntry,
  multiSelectPasteSummary,
  multiSelectSplitPaste,
} from './ms-create.js';

describe('ms-create', () => {
  it('splits spreadsheet and full-width input', () => {
    expect(multiSelectSplitPaste('a,b\nc\td ; e')).toEqual([
      'a',
      'b',
      'c',
      'd',
      'e',
    ]);
    expect(multiSelectSplitPaste('甲，乙、丙')).toEqual(['甲', '乙', '丙']);
    expect(multiSelectSplitPaste('a|b', '|')).toEqual(['a', 'b']);
  });
  it('normalizes then constrains then validates', () => {
    const rules = {
      normalize: (s: string) => s.toLowerCase(),
      minLength: 2,
      maxLength: 4,
      pattern: '^[a-z]+$',
    };
    expect(multiSelectCheckEntry(' AB ', rules)).toEqual({
      ok: true,
      text: 'ab',
    });
    expect(multiSelectCheckEntry('a', rules)).toMatchObject({
      error: 'too-short',
    });
    expect(multiSelectCheckEntry('abcde', rules)).toMatchObject({
      error: 'too-long',
    });
    expect(multiSelectCheckEntry('a1', rules)).toMatchObject({
      error: 'pattern',
    });
    expect(
      multiSelectCheckEntry('ab', { validate: () => 'taken' }),
    ).toMatchObject({ error: 'taken' });
    expect(
      multiSelectCheckEntry('ab', { validate: () => false }),
    ).toMatchObject({ error: 'invalid' });
  });
  it('summarizes partial failure', () => {
    const s = multiSelectPasteSummary(['a', 'a', 'b', 'x1'], ['b'], {
      pattern: '^[a-z]+$',
    });
    expect(s).toEqual({
      added: ['a'],
      rejected: [{ text: 'x1', error: 'pattern' }],
      duplicates: ['a', 'b'],
    });
  });
});
