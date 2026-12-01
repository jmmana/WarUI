import { describe, expect, it } from 'vitest';
import { DockLayoutError, getPanes, type DockNode, type DockPane } from './document-area.js';
import type { DockLayout } from './layout.js';
import {
  normalizeLayoutStructure,
  type NormalizationChange,
} from './normalize.js';

const tabs = (id: string, ...paneIds: string[]): DockNode => ({
  type: 'tabs',
  id,
  panes: paneIds.map((p) => ({ id: p, kind: 'tool' as const })),
  activePaneId: paneIds[0] ?? null,
});

const split = (
  id: string,
  orientation: string,
  children: DockNode[],
  sizes?: number[],
): DockNode => ({
  type: 'split',
  id,
  orientation,
  children,
  ...(sizes ? { sizes } : {}),
});

const ids = (node: DockNode | undefined) => node?.children?.map((c) => c.id);

describe('F16 remove-empty-container', () => {
  it('removes empty tab groups and rescales the remaining sizes', () => {
    const input: DockLayout = {
      root: split(
        'root',
        'horizontal',
        [tabs('a', 'p1'), tabs('e'), tabs('b', 'p2')],
        [0.5, 0.25, 0.25],
      ),
    };
    const { layout, changes } = normalizeLayoutStructure(input);
    expect(ids(layout.root)).toEqual(['a', 'b']);
    const sizes = layout.root.sizes as number[];
    expect(sizes[0]).toBeCloseTo(2 / 3);
    expect(sizes[1]).toBeCloseTo(1 / 3);
    expect(changes).toEqual([
      expect.objectContaining({ rule: 'remove-empty-container', nodeIds: ['e'] }),
    ]);
  });

  it('removes nested empty containers bottom-up', () => {
    const input: DockLayout = {
      root: split('root', 'horizontal', [
        tabs('a', 'p1'),
        split('w', 'vertical', [tabs('e2')]),
        tabs('b', 'p2'),
      ]),
    };
    const { layout, changes } = normalizeLayoutStructure(input);
    expect(ids(layout.root)).toEqual(['a', 'b']);
    expect(changes.map((c) => c.nodeIds)).toEqual([['e2'], ['w']]);
  });

  it('replaces an empty root by an empty tab group keeping the id', () => {
    const { layout } = normalizeLayoutStructure({
      root: split('root', 'horizontal', [tabs('e')]),
    });
    expect(layout.root).toEqual({
      type: 'tabs',
      id: 'root',
      panes: [],
      activePaneId: null,
    });
  });

  it('keeps an empty document area', () => {
    const input: DockLayout = {
      root: split('root', 'horizontal', [
        { type: 'documentArea', id: 'docs', panes: [], activePaneId: null },
        tabs('a', 'p1'),
      ]),
    };
    const { layout, changes } = normalizeLayoutStructure(input);
    expect(ids(layout.root)).toEqual(['docs', 'a']);
    expect(changes).toEqual([]);
  });
});

describe('F16 collapse-single-child-split', () => {
  it('replaces a single-child split by its child', () => {
    const { layout, changes } = normalizeLayoutStructure({
      root: split('root', 'horizontal', [
        split('wrap', 'vertical', [tabs('main', 'p1')]),
        tabs('side', 'p2'),
      ]),
    });
    expect(ids(layout.root)).toEqual(['main', 'side']);
    expect(changes).toEqual([
      expect.objectContaining({
        rule: 'collapse-single-child-split',
        nodeIds: ['wrap', 'main'],
      }),
    ]);
  });

  it('collapses the root', () => {
    const { layout } = normalizeLayoutStructure({
      root: split('root', 'horizontal', [tabs('main', 'p1')]),
    });
    expect(layout.root.id).toBe('main');
  });

  it('can be disabled', () => {
    const { layout } = normalizeLayoutStructure(
      {
        root: split('root', 'horizontal', [
          split('wrap', 'vertical', [tabs('main', 'p1')]),
          tabs('side', 'p2'),
        ]),
      },
      { rules: { 'collapse-single-child-split': false } },
    );
    expect(ids(layout.root)).toEqual(['wrap', 'side']);
    expect(layout.root.children?.[0]?.sizes).toEqual([1]);
  });
});

describe('F16 merge-nested-split', () => {
  it('preserves effective rendered sizes within 0.5px', () => {
    const input: DockLayout = {
      root: split(
        'root',
        'horizontal',
        [
          split('inner', 'horizontal', [tabs('a', 'p1'), tabs('b', 'p2')], [0.4, 0.6]),
          tabs('c', 'p3'),
        ],
        [0.3, 0.7],
      ),
    };
    const { layout, changes } = normalizeLayoutStructure(input);
    expect(ids(layout.root)).toEqual(['a', 'b', 'c']);
    const px = (layout.root.sizes as number[]).map((s) => s * 1000);
    [120, 180, 700].forEach((expected, i) =>
      expect(Math.abs((px[i] ?? 0) - expected)).toBeLessThan(0.5),
    );
    expect(changes).toEqual([
      expect.objectContaining({ rule: 'merge-nested-split', nodeIds: ['inner', 'root'] }),
    ]);
  });

  it('does not merge splits of different orientation', () => {
    const input: DockLayout = {
      root: split('root', 'horizontal', [
        split('inner', 'vertical', [tabs('a', 'p1'), tabs('b', 'p2')]),
        tabs('c', 'p3'),
      ]),
    };
    expect(normalizeLayoutStructure(input).changes).toEqual([]);
  });

  it('can be disabled', () => {
    const { layout } = normalizeLayoutStructure(
      {
        root: split('root', 'horizontal', [
          split('inner', 'horizontal', [tabs('a', 'p1'), tabs('b', 'p2')]),
          tabs('c', 'p3'),
        ]),
      },
      { rules: { 'merge-nested-split': false } },
    );
    expect(ids(layout.root)).toEqual(['inner', 'c']);
  });
});

describe('F16 fix-sizes', () => {
  const three = () => [tabs('a', 'p1'), tabs('b', 'p2'), tabs('c', 'p3')];

  it('rescales sizes that do not sum to 1', () => {
    const { layout, changes } = normalizeLayoutStructure({
      root: split('root', 'horizontal', three(), [3, 1, 1]),
    });
    const sizes = layout.root.sizes as number[];
    expect(sizes[0]).toBeCloseTo(0.6);
    expect(sizes[1]).toBeCloseTo(0.2);
    expect(changes.map((c) => c.rule)).toEqual(['fix-sizes']);
    expect(changes[0]?.nodeIds).toEqual(['root']);
  });

  it('uses equal shares for missing, mismatching or non-positive sizes', () => {
    for (const sizes of [undefined, [1, 1], [1, 0, 1]]) {
      const { layout, changes } = normalizeLayoutStructure({
        root: split('root', 'horizontal', three(), sizes),
      });
      expect(layout.root.sizes).toEqual([1 / 3, 1 / 3, 1 / 3]);
      expect(changes).toHaveLength(1);
    }
  });

  it('leaves valid sizes untouched and can be disabled', () => {
    const valid = normalizeLayoutStructure({
      root: split('root', 'horizontal', three(), [0.5, 0.25, 0.25]),
    });
    expect(valid.changes).toEqual([]);
    const off = normalizeLayoutStructure(
      { root: split('root', 'horizontal', three(), [3, 1, 1]) },
      { rules: { 'fix-sizes': false } },
    );
    expect(off.layout.root.sizes).toEqual([3, 1, 1]);
  });
});

describe('F16 autoRepair', () => {
  const messy = (): DockLayout => ({
    root: {
      type: 'split',
      id: 'root',
      orientation: 'diagonal',
      children: [
        tabs('a', 'p1'),
        {
          type: 'tabs',
          id: 'c',
          panes: [
            { id: 'p3', kind: 'tool' },
            { id: 'p3', kind: 'tool' },
            { id: 'p4', kind: 'tool' },
          ],
          activePaneId: 'ghost',
        },
      ],
    },
  });

  it('does nothing about recoverable errors by default', () => {
    const { layout, changes } = normalizeLayoutStructure(messy());
    expect(layout.root.orientation).toBe('diagonal');
    expect(changes).toEqual([]);
  });

  it('repairs and reports them when enabled', () => {
    let reported: NormalizationChange[] = [];
    const { layout, changes } = normalizeLayoutStructure(messy(), {
      autoRepair: true,
      onRepairs: (repairs) => {
        reported = repairs;
      },
    });
    expect(layout.root.orientation).toBe('horizontal');
    const group = layout.root.children?.[1];
    expect(group?.panes?.map((p) => p.id)).toEqual(['p3', 'p4']);
    expect(group?.activePaneId).toBe('p3');
    expect(changes.map((c) => c.rule).sort()).toEqual([
      'repair-active-pane',
      'repair-duplicate-pane',
      'repair-orientation',
    ]);
    expect(reported).toEqual(changes);
  });

  it('throws for errors that cannot be repaired', () => {
    expect(() => normalizeLayoutStructure({} as DockLayout)).toThrow(DockLayoutError);
    expect(() =>
      normalizeLayoutStructure({ root: { type: 'tabs', panes: [{} as DockPane] } }, { autoRepair: true }),
    ).toThrow(DockLayoutError);
    expect(() =>
      normalizeLayoutStructure({ root: { children: [] } as unknown as DockNode }),
    ).toThrow(DockLayoutError);
  });
});

describe('F16 last-docked memory', () => {
  it('redirects to the nearest surviving ancestor', () => {
    const memory = (id: string, lastDockedId: string): DockNode => ({
      type: 'tabs',
      id,
      panes: [{ id: `p-${id}`, kind: 'tool', lastDockedId }],
      activePaneId: `p-${id}`,
    });
    const input: DockLayout = {
      root: split(
        'root',
        'horizontal',
        [
          split('wrap', 'vertical', [
            split('inner', 'horizontal', [memory('a', 'wrap'), tabs('b', 'p2')]),
          ]),
          memory('c', 'e'),
          tabs('e'),
        ],
        [0.4, 0.4, 0.2],
      ),
    };
    const { layout, changes } = normalizeLayoutStructure(input);
    expect(ids(layout.root)).toEqual(['a', 'b', 'c']);
    const sizes = layout.root.sizes as number[];
    expect(sizes[0]).toBeCloseTo(0.25);
    expect(sizes[2]).toBeCloseTo(0.5);
    const docked = getPanes(layout.root).map((p) => p.lastDockedId);
    expect(docked).toEqual(['root', undefined, 'root']);
    expect(changes.filter((c) => c.rule === 'redirect-last-docked')).toHaveLength(2);
  });
});

describe('F16 properties', () => {
  function rng(seed: number): () => number {
    let s = seed;
    return () => {
      s = (s * 1664525 + 1013904223) % 4294967296;
      return s / 4294967296;
    };
  }

  function randomTree(rand: () => number, depth: number, counter: { n: number }): DockNode {
    const id = `n${counter.n++}`;
    if (depth === 0 || rand() < 0.35) {
      const count = Math.floor(rand() * 3);
      const panes: DockPane[] = Array.from({ length: count }, () => ({
        id: `p${counter.n++}`,
        kind: 'tool' as const,
      }));
      return {
        type: rand() < 0.15 ? 'documentArea' : 'tabs',
        id,
        panes,
        activePaneId: panes[0]?.id ?? null,
      };
    }
    const children = Array.from({ length: Math.floor(rand() * 4) }, () =>
      randomTree(rand, depth - 1, counter),
    );
    const node: DockNode = {
      type: 'split',
      id,
      orientation: rand() < 0.5 ? 'horizontal' : 'vertical',
      children,
    };
    const kind = rand();
    if (kind < 0.5) node.sizes = children.map(() => 0.1 + rand());
    else if (kind < 0.6) node.sizes = [1];
    return node;
  }

  it('is idempotent and keeps every pane id', () => {
    const rand = rng(42);
    for (let i = 0; i < 300; i++) {
      const input: DockLayout = { root: randomTree(rand, 5, { n: 0 }) };
      const snapshot = JSON.stringify(input);
      for (const autoRepair of [false, true]) {
        const first = normalizeLayoutStructure(input, { autoRepair });
        const second = normalizeLayoutStructure(first.layout, { autoRepair });
        expect(second.layout).toEqual(first.layout);
        expect(second.changes).toEqual([]);
        expect(getPanes(first.layout.root).map((p) => p.id)).toEqual(
          getPanes(input.root).map((p) => p.id),
        );
      }
      expect(JSON.stringify(input)).toBe(snapshot);
    }
  });
});