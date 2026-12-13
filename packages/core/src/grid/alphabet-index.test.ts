import { describe, expect, it } from 'vitest';
import {
  gridBuildAlphabetIndex,
  gridGetIndexKey,
  gridJumpToIndex,
} from './alphabet-index.js';

const names = ['Ada', 'Alan', 'Bob', 'Sam', 'Sara', 'Tim'];
describe('alphabet index', () => {
  it('jumps to the first section row', () => {
    expect(gridJumpToIndex(gridBuildAlphabetIndex(names), 'S')).toBe(3);
  });
  it('unavailable letters are identifiable and do not jump', () => {
    const idx = gridBuildAlphabetIndex(names);
    expect(idx.letters.find((l) => l.letter === 'Z')?.available).toBe(false);
    expect(gridJumpToIndex(idx, 'Z')).toBeUndefined();
  });
  it('filtering recalculates anchors', () => {
    const idx = gridBuildAlphabetIndex(['Bob', 'Tim']);
    expect(gridJumpToIndex(idx, 'A')).toBeUndefined();
    expect(gridJumpToIndex(idx, 'T')).toBe(1);
  });
  it('maps a row to its key', () => {
    expect(gridGetIndexKey(gridBuildAlphabetIndex(names), 4)).toBe('S');
  });
});
