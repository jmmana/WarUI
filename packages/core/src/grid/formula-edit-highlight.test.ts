import { describe, expect, it } from 'vitest';
import {
  highlightFormulaReferences,
  insertPointReference,
} from './formula-edit-highlight.js';

describe('formula edit highlighting', () => {
  it('assigns one colour per distinct reference', () => {
    const h = highlightFormulaReferences('=A1+B2*A1');
    expect(h.map((x) => x.colorIndex)).toEqual([0, 1, 0]);
    expect(h[0]).toMatchObject({ ref: 'A1', start: 1, end: 3 });
  });
  it('handles ranges and absolute markers', () => {
    expect(highlightFormulaReferences('=SUM($A$1:B3)')[0]?.ref).toBe('A1:B3');
  });
  it('inserts points only where a reference is expected', () => {
    expect(insertPointReference('=A1+', 4, 'C3')).toEqual({
      text: '=A1+C3',
      caret: 6,
    });
    expect(insertPointReference('=A1', 3, 'C3')).toEqual({
      text: '=A1',
      caret: 3,
    });
  });
});
