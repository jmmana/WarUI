import { describe, expect, it } from 'vitest';
import { DockLayoutError, type DockNode } from './document-area.js';
import { createDockModel, MIN_SIZE, type DockLayout } from './layout.js';
import {
  computePaneSizes,
  computeRects,
  dragDivider,
  setSplitOrientation,
  splitterAttributes,
  type Rect,
} from './split.js';

const tabs = (id: string): DockNode => ({
  type: 'tabs',
  id,
  panes: [{ id: `${id}-pane`, kind: 'tool' }],
  activePaneId: `${id}-pane`,
});

function ide(): DockLayout {
  return {
    root: {
      type: 'split',
      id: 'root',
      orientation: 'horizontal',
      sizes: [0.2, 0.8],
      children: [
        tabs('sidebar'),
        {
          type: 'split',
          id: 'right',
          orientation: 'vertical',
          sizes: [0.7, 0.3],
          children: [
            tabs('editor'),
            {
              type: 'split',
              id: 'bottom',
              orientation: 'horizontal',
              sizes: [0.5, 0.5],
              children: [tabs('terminal'), tabs('problems')],
            },
          ],
        },
      ],
    },
  };
}

function deep(levels: number): DockNode {
  let node = tabs('leaf');
  for (let i = 1; i <= levels; i++) {
    node = {
      type: 'split',
      id: `s${i}`,
      orientation: i % 2 === 1 ? 'horizontal' : 'vertical',
      sizes: [0.5, 0.5],
      children: [tabs(`l${i}`), node],
    };
  }
  return node;
}

function assertFits(
  node: DockNode,
  rects: Map<string, Rect>,
  splitterPx: number,
): void {
  if (node.type !== 'split') return;
  const parent = rects.get(node.id ?? '');
  const children = node.children ?? [];
  const vertical = node.orientation === 'vertical';
  expect(parent).toBeDefined();
  const total = children.reduce((sum, child) => {
    const rect = rects.get(child.id ?? '');
    return sum + (vertical ? (rect?.height ?? 0) : (rect?.width ?? 0));
  }, splitterPx * (children.length - 1));
  const expected = vertical ? (parent?.height ?? 0) : (parent?.width ?? 0);
  expect(Math.abs(total - expected)).toBeLessThan(1);
  children.forEach((child) => assertFits(child, rects, splitterPx));
}

describe('F01 horizontal split with draggable splitter', () => {
  it('moves the first pane by +N px and the second by -N px', () => {
    const sizes = [0.3, 0.7];
    const before = computePaneSizes(sizes, 1001, 1);
    expect(before[0]).toBeCloseTo(300);
    expect(before[1]).toBeCloseTo(700);
    const after = computePaneSizes(dragDivider(sizes, 0, 50, 1001, 1), 1001, 1);
    expect(after[0]).toBeCloseTo(350);
    expect(after[1]).toBeCloseTo(650);
    const back = computePaneSizes(dragDivider(sizes, 0, -50, 1001, 1), 1001, 1);
    expect(back[0]).toBeCloseTo(250);
    expect(back[1]).toBeCloseTo(750);
  });

  it('keeps pane sizes plus splitter thickness equal to the container', () => {
    const sizes = dragDivider([0.3, 0.7], 0, 123, 873, 6);
    const px = computePaneSizes(sizes, 873, 6);
    expect(Math.abs(px[0]! + px[1]! + 6 - 873)).toBeLessThan(1);
  });

  it('clamps at the minimum size', () => {
    const far = dragDivider([0.3, 0.7], 0, 100000, 1000);
    expect(far[0]).toBeCloseTo(1 - MIN_SIZE);
    expect(far[1]).toBeCloseTo(MIN_SIZE);
    const near = dragDivider([0.3, 0.7], 0, -100000, 1000);
    expect(near[0]).toBeCloseTo(MIN_SIZE);
  });

  it('only changes the two panes next to the dragged splitter', () => {
    const out = dragDivider([0.2, 0.3, 0.5], 1, 100, 1000);
    expect(out[0]).toBe(0.2);
    expect(out[1]! + out[2]!).toBeCloseTo(0.8);
  });

  it('ignores a zero-width container, bad deltas and bad indexes', () => {
    expect(dragDivider([0.3, 0.7], 0, 50, 0)).toEqual([0.3, 0.7]);
    expect(dragDivider([0.3, 0.7], 0, 50, 4, 6)).toEqual([0.3, 0.7]);
    expect(dragDivider([0.3, 0.7], 0, Number.NaN, 1000)).toEqual([0.3, 0.7]);
    expect(dragDivider([0.3, 0.7], 1, 50, 1000)).toEqual([0.3, 0.7]);
    expect(computePaneSizes([0.3, 0.7], 0, 6)).toEqual([0, 0]);
  });

  it('commits the drag result with a single resize event', () => {
    const model = createDockModel(ide());
    const events: string[] = [];
    model.on('layoutChange', (e) => events.push(e.reason));
    model.setSizes('root', dragDivider([0.2, 0.8], 0, 100, 1000));
    expect(model.getLayout().root.sizes).toEqual([
      expect.closeTo(0.3),
      expect.closeTo(0.7),
    ]);
    expect(events).toEqual(['resize']);
  });

  it('exposes the horizontal-split splitter attributes', () => {
    expect(splitterAttributes('horizontal')).toEqual({
      axis: 'x',
      cursor: 'col-resize',
      ariaOrientation: 'vertical',
    });
  });
});

describe('F02 vertical split orientation', () => {
  it('maps a vertical split to the Y axis, row cursor and horizontal aria', () => {
    expect(splitterAttributes('vertical')).toEqual({
      axis: 'y',
      cursor: 'row-resize',
      ariaOrientation: 'horizontal',
    });
  });

  it('preserves sizes and children when orientation changes', () => {
    const layout = ide();
    const snapshot = JSON.stringify(layout);
    const flipped = setSplitOrientation(layout.root, 'root', 'vertical');
    expect(flipped.orientation).toBe('vertical');
    expect(flipped.sizes).toEqual([0.2, 0.8]);
    expect(flipped.children?.map((c) => c.id)).toEqual(['sidebar', 'right']);
    expect(flipped.children?.[1]).toBe(layout.root.children?.[1]);
    expect(JSON.stringify(layout)).toBe(snapshot);
  });

  it('keeps proportions after switching orientation at runtime', () => {
    const layout = ide();
    const flipped = setSplitOrientation(layout.root, 'root', 'vertical');
    const wide = computeRects(layout.root, 1000, 500);
    const tall = computeRects(flipped, 1000, 500);
    expect(wide.get('sidebar')!.width / 1000).toBeCloseTo(0.2, 3);
    expect(tall.get('sidebar')!.height / 500).toBeCloseTo(0.2, 3);
    expect(tall.get('sidebar')!.width).toBe(1000);
  });

  it('throws for unknown or non-split ids', () => {
    expect(() => setSplitOrientation(ide().root, 'nope', 'vertical')).toThrow(
      DockLayoutError,
    );
    expect(() => setSplitOrientation(ide().root, 'editor', 'vertical')).toThrow(
      DockLayoutError,
    );
  });
});

describe('F03 nested mixed-orientation splits', () => {
  it('does not change panes outside the resized parent split', () => {
    const model = createDockModel(ide());
    const before = computeRects(model.getLayout().root, 1000, 600, 4);
    model.setSizes('bottom', [0.3, 0.7]);
    const after = computeRects(model.getLayout().root, 1000, 600, 4);
    for (const id of ['root', 'sidebar', 'right', 'editor', 'bottom']) {
      expect(after.get(id)).toEqual(before.get(id));
    }
    expect(after.get('terminal')!.width).toBeLessThan(
      before.get('terminal')!.width,
    );
    expect(after.get('problems')!.width).toBeGreaterThan(
      before.get('problems')!.width,
    );
  });

  it('scales the inner subtree proportionally when an outer split resizes', () => {
    const root = ide().root;
    const small = computeRects(root, 1000, 600);
    const large = computeRects(root, 2000, 1200);
    const ratio = (rects: Map<string, Rect>) =>
      rects.get('terminal')!.width / rects.get('bottom')!.width;
    expect(ratio(small)).toBeCloseTo(0.5);
    expect(ratio(large)).toBeCloseTo(ratio(small));
    expect(large.get('editor')!.height / large.get('right')!.height).toBeCloseTo(
      0.7,
    );
  });

  it('resizes an outer split without touching inner ratios', () => {
    const model = createDockModel(ide());
    model.setSizes('root', [0.5, 0.5]);
    const layout = model.getLayout();
    const right = layout.root.children?.[1];
    expect(right?.sizes).toEqual([0.7, 0.3]);
    expect(right?.children?.[1]?.sizes).toEqual([0.5, 0.5]);
  });

  it('renders and resizes 6 levels deep', () => {
    const model = createDockModel({ root: deep(7) });
    model.setSizes('s4', [0.4, 0.6]);
    const root = model.getLayout().root;
    const rects = computeRects(root, 1000, 1000, 4);
    assertFits(root, rects, 4);
    expect(rects.get('leaf')!.width).toBeGreaterThan(0);
    expect(rects.get('leaf')!.height).toBeGreaterThan(0);
  });

  it('getLayout returns a tree matching the nesting', () => {
    const root = createDockModel(ide()).getLayout().root;
    expect(root.children?.map((c) => c.id)).toEqual(['sidebar', 'right']);
    const right = root.children?.[1];
    expect(right?.orientation).toBe('vertical');
    expect(right?.children?.map((c) => c.id)).toEqual(['editor', 'bottom']);
    expect(right?.children?.[1]?.children?.map((c) => c.id)).toEqual([
      'terminal',
      'problems',
    ]);
  });

  it('handles a split with a single child and an empty split', () => {
    const single: DockNode = {
      type: 'split',
      id: 'only',
      sizes: [1],
      children: [tabs('a')],
    };
    expect(computeRects(single, 300, 100, 6).get('a')).toEqual({
      x: 0,
      y: 0,
      width: 300,
      height: 100,
    });
    expect(
      computeRects({ type: 'split', id: 'empty', children: [] }, 10, 10).size,
    ).toBe(1);
  });
});