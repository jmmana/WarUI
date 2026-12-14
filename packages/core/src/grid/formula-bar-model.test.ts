import { describe, expect, it } from 'vitest';
import { createFormulaBar } from './formula-bar-model.js';

describe('formula bar', () => {
  const make = () => {
    const cells: Record<string, string> = { A1: '=1+1', B2: 'hi' };
    return {
      cells,
      bar: createFormulaBar(
        (a) => cells[a] ?? '',
        (a, t) => {
          cells[a] = t;
        },
      ),
    };
  };
  it('shows the active cell raw content', () => {
    const { bar } = make();
    expect(bar.state).toMatchObject({ address: 'A1', draft: '=1+1' });
  });
  it('moves via the name box', () => {
    const { bar } = make();
    expect(bar.goTo('b2')).toBe(true);
    expect(bar.state.draft).toBe('hi');
    expect(bar.goTo('nope')).toBe(false);
  });
  it('escape restores and commit writes', () => {
    const { bar, cells } = make();
    bar.type('=2');
    bar.escape();
    expect(bar.state.draft).toBe('=1+1');
    bar.type('=3');
    bar.commit();
    expect(cells.A1).toBe('=3');
  });
});
