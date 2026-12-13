import { describe, expect, it } from 'vitest';
import { GridPaneSplits } from './pane-splits.js';

const rows = () => [
  { id: 'a', n: 1 },
  { id: 'b', n: 2 },
];
describe('pane splits', () => {
  it('four panes share one model', () => {
    const s = new GridPaneSplits(rows());
    s.setSplit('both');
    expect(s.paneIds).toHaveLength(4);
    expect(s.view('p1')).toBe(s.view('p4'));
  });
  it('an edit updates all panes in one transaction', () => {
    const s = new GridPaneSplits(rows());
    s.setSplit('horizontal');
    s.edit('a', 'n', 9);
    expect(s.view('p1')[0]?.n).toBe(9);
    expect(s.view('p2')[0]?.n).toBe(9);
    expect(s.transactions).toBe(1);
  });
  it('collapsing the focused pane transfers focus', () => {
    const s = new GridPaneSplits(rows());
    s.setSplit('vertical');
    s.focused = 'p1';
    expect(s.collapse('p1', { row: 'b', col: 'n' })).toEqual({
      pane: 'p2',
      row: 'b',
      col: 'n',
    });
    expect(s.focused).toBe('p2');
  });
  it('notifies split changes', () => {
    const seen: string[] = [];
    const s = new GridPaneSplits(rows(), (m, p) => seen.push(`${m}@${p}`));
    s.setSplit('vertical', 0.3);
    expect(seen).toEqual(['vertical@0.3']);
  });
});
