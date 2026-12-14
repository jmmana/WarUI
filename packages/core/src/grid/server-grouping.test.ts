import { describe, expect, it } from 'vitest';
import { createServerGrouping } from './server-grouping.js';

describe('server grouping', () => {
  it('lists groups with the server counts and loads children lazily', () => {
    const g = createServerGrouping<{ name: string }>(['country']);
    g.setGroups(
      [],
      [
        { key: 'ES', count: 2 },
        { key: 'FR', count: 1 },
      ],
    );
    expect(g.visibleRows().map((r) => r.kind)).toEqual(['group', 'group']);
    const req = g.expand(['ES'])!;
    expect(req.groupKeys).toEqual(['ES']);
    expect(req.childrenAreGroups).toBe(false);
    expect(g.visibleRows().map((r) => r.kind)).toEqual([
      'group',
      'placeholder',
      'placeholder',
      'group',
    ]);
    g.setRows(['ES'], 0, [{ name: 'Ada' }, { name: 'Bob' }]);
    expect(g.visibleRows().map((r) => r.kind)).toEqual([
      'group',
      'row',
      'row',
      'group',
    ]);
    expect(g.expand(['ES'])).toBeUndefined();
  });
  it('nests levels and collapses', () => {
    const g = createServerGrouping<string>(['a', 'b']);
    g.setGroups([], [{ key: 'x', count: 1 }]);
    expect(g.expand(['x'])!.childrenAreGroups).toBe(true);
    g.setGroups(['x'], [{ key: 'y', count: 1 }]);
    expect(
      g.visibleRows().map((r) => (r.kind === 'group' ? r.level : -1)),
    ).toEqual([0, 1]);
    g.collapse(['x']);
    expect(g.visibleRows()).toHaveLength(1);
  });
  it('keeps the expanded state when the server refreshes counts', () => {
    const g = createServerGrouping<string>(['a']);
    g.setGroups([], [{ key: 'x', count: 1 }]);
    g.expand(['x']);
    g.setGroups([], [{ key: 'x', count: 3 }]);
    expect(g.visibleRows()).toHaveLength(4);
  });
});
