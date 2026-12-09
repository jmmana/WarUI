import { describe, expect, it } from 'vitest';
import { dockAt } from './docking.js';
import type { DockLayout } from './layout.js';

const base = (): DockLayout => ({
  root: {
    type: 'split',
    id: 'root',
    orientation: 'horizontal',
    sizes: [0.5, 0.5],
    children: [
      {
        type: 'tabs',
        id: 'a',
        activePaneId: 'p1',
        panes: [{ id: 'p1', kind: 'tool' }],
      },
      {
        type: 'tabs',
        id: 'b',
        activePaneId: 'p2',
        panes: [
          { id: 'p2', kind: 'tool' },
          { id: 'p3', kind: 'tool' },
        ],
      },
    ],
  },
});

describe('dockAt', () => {
  it('moves into the centre and removes the emptied group', () => {
    const out = dockAt(base(), 'p1', 'b', 'center', 0);
    expect(out.root.type).toBe('tabs');
    expect(out.root.panes?.map((p) => p.id)).toEqual(['p1', 'p2', 'p3']);
    expect(out.root.activePaneId).toBe('p1');
  });
  it('splits beside the target in the same orientation', () => {
    const out = dockAt(base(), 'p3', 'a', 'right');
    expect(out.root.children?.map((c) => c.id)).toEqual(['a', 'group-p3', 'b']);
    const sizes = out.root['sizes'] as number[];
    expect(sizes.reduce((x, y) => x + y, 0)).toBeCloseTo(1);
  });
  it('wraps in a new split for the other orientation', () => {
    const out = dockAt(base(), 'p3', 'a', 'top');
    expect(out.root.children?.[0]?.type).toBe('split');
    expect(out.root.children?.[0]?.['orientation']).toBe('vertical');
  });
  it('throws on unknown ids', () => {
    expect(() => dockAt(base(), 'zz', 'a', 'left')).toThrow();
    expect(() => dockAt(base(), 'p1', 'zz', 'left')).toThrow();
  });
});
