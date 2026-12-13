import { describe, expect, it } from 'vitest';
import { layoutGridChips, toggleGridChip } from './chips-column.js';

describe('chips column', () => {
  it('shows up to max with overflow', () => {
    expect(layoutGridChips(['a', 'b', 'c', 'd'], 2)).toEqual({
      visible: ['a', 'b'],
      overflow: 2,
      title: 'a, b, c, d',
    });
  });
  it('toggles within options', () => {
    expect(toggleGridChip(['a'], 'b', ['a', 'b'])).toEqual(['a', 'b']);
    expect(toggleGridChip(['a', 'b'], 'a')).toEqual(['b']);
    expect(toggleGridChip(['a'], 'z', ['a', 'b'])).toEqual(['a']);
  });
});
