import { describe, expect, it } from 'vitest';
import { computeGridTextSpill } from './text-spill.js';

describe('text spill', () => {
  it('spills across empty cells and stops at content', () => {
    expect(
      computeGridTextSpill(['a long piece of text', '', '', 'x'], 0, 8),
    ).toEqual({ spill: 2, clipped: false });
    expect(
      computeGridTextSpill(['a long piece of text', '', 'x'], 0, 8),
    ).toEqual({ spill: 1, clipped: true });
  });
  it('supports rtl and the grid edge', () => {
    expect(
      computeGridTextSpill(['', 'a long piece of text'], 1, 8, 'rtl'),
    ).toEqual({ spill: 1, clipped: true });
    expect(computeGridTextSpill(['short'], 0, 8)).toEqual({
      spill: 0,
      clipped: false,
    });
  });
});
