import { expect, test } from 'vitest';
import {
  getDiagramChildren,
  getDiagramParent,
  layoutDiagramGroups,
  validateDiagramParent,
  type DiagramNode,
} from './index.js';

const n = (id: string, x: number, extra: Partial<DiagramNode> = {}): DiagramNode => ({
  id, type: 'task', x, y: 100, width: 50, height: 30, ...extra,
});
const nodes = [
  n('g', 0, { isGroup: true }),
  n('a', 100, { parentId: 'g' }),
  n('b', 200, { parentId: 'g' }),
  n('free', 400),
];

test('DIAG-A09-F01 getChildren returns exactly the nodes whose parentId equals the group', () => {
  expect(getDiagramChildren(nodes, 'g').map((c) => c.id)).toEqual(['a', 'b']);
  expect(getDiagramParent(nodes, 'a')?.id).toBe('g');
  expect(getDiagramParent(nodes, 'free')).toBeUndefined();
});

test('DIAG-A09-F01 the frame wraps the children with the padding and sits behind them', () => {
  const layout = layoutDiagramGroups(nodes, { padding: 10 });
  const g = layout.nodes.find((x) => x.id === 'g')!;
  expect(g.x).toBe(90);
  expect(g.width).toBe(170);
  expect(layout.nodes[0]!.id).toBe('g');
  expect(layoutDiagramGroups(nodes, { padding: 30 }).nodes[0]!.width).toBe(210);
});

test('DIAG-A09-F01 a missing parent makes the node top-level and a non-group parent is rejected', () => {
  const layout = layoutDiagramGroups([n('x', 0, { parentId: 'nope' }), n('y', 0)]);
  expect(layout.issues[0]).toMatchObject({ nodeId: 'x', kind: 'missing-parent' });
  expect(layout.hidden.size).toBe(0);
  expect(validateDiagramParent(nodes, 'a', 'free')).toMatch(/not a group/);
  expect(validateDiagramParent(nodes, 'g', 'a')).toMatch(/not a group/);
  expect(validateDiagramParent(nodes, 'a', null)).toBeNull();
});

test('DIAG-A09-F01 an empty group keeps its declared size', () => {
  const layout = layoutDiagramGroups([n('g', 5, { isGroup: true, width: 90 })]);
  expect(layout.nodes[0]).toMatchObject({ x: 5, width: 90 });
});

test('DIAG-A09-F04 a collapsed group hides every descendant and shrinks without moving children', () => {
  const nested = [
    ...nodes,
    n('inner', 300, { isGroup: true, parentId: 'g' }),
    n('deep', 310, { parentId: 'inner' }),
  ];
  const layout = layoutDiagramGroups(
    nested.map((x) => (x.id === 'g' ? { ...x, collapsed: true } : x)),
    { collapsedSize: { width: 120, height: 36 } },
  );
  expect([...layout.hidden].sort()).toEqual(['a', 'b', 'deep', 'inner']);
  expect(layout.descendantCount.get('g')).toBe(4);
  expect(layout.nodes.find((x) => x.id === 'g')).toMatchObject({ width: 120, height: 36 });
  const expanded = layoutDiagramGroups(nested);
  expect(expanded.hidden.size).toBe(0);
  expect(expanded.nodes.find((x) => x.id === 'a')).toMatchObject({ x: 100, y: 100 });
});

test('DIAG-A09-F01 a parent cycle is cut', () => {
  const layout = layoutDiagramGroups([
    n('p', 0, { isGroup: true, parentId: 'q' }),
    n('q', 0, { isGroup: true, parentId: 'p' }),
  ]);
  expect(layout.issues.length).toBeGreaterThan(0);
});
