import { describe, expect, it } from 'vitest';
import { GridPinnedPanes } from './pinned-columns-panes.js';

const cols = () => [
  { id: 'a', width: 100, pinned: 'left' as const },
  { id: 'b', width: 200 },
  { id: 'c', width: 500, pinned: 'right' as const },
];
describe('pinned panes', () => {
  it('splits panes and caps widths', () => {
    const p = new GridPinnedPanes(cols(), 0.3);
    expect(p.panes().center.map((c) => c.id)).toEqual(['b']);
    const w = p.paneWidths(1000);
    expect(w).toMatchObject({
      left: 100,
      right: 300,
      center: 600,
      rightOverflow: true,
      leftOverflow: false,
    });
  });
  it('pins at runtime and notifies', () => {
    const seen: string[] = [];
    const p = new GridPinnedPanes(cols(), 0.5, (id, s) =>
      seen.push(`${id}:${s}`),
    );
    p.pinColumn('b', 'left');
    p.pinColumn('a', null);
    expect(seen).toEqual(['b:left', 'a:null']);
    expect(p.panes().left.map((c) => c.id)).toEqual(['b']);
  });
  it('shares row range', () => {
    expect(new GridPinnedPanes([]).sharedRowRange(95, 30, 300)).toEqual({
      first: 3,
      last: 13,
      offset: 90,
    });
  });
});
