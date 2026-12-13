import { expect, test } from 'vitest';
import {
  DiagramLazyGroup,
  DiagramTransaction,
  diagramCollapsedEdges,
  diagramCompoundLayout,
  diagramGroupBorderPort,
  diagramGroupClampResize,
  diagramGroupDepths,
  diagramGroupDetach,
  diagramGroupDropTarget,
  diagramGroupFit,
  diagramGroupHeaderArea,
  diagramGroupMembershipCheck,
  diagramGroupMove,
  diagramGroupNavigate,
  diagramGroupOutline,
  diagramGroupReflow,
  diagramGroupSelect,
  diagramGroupSubtreeState,
  diagramHierarchyFlatten,
  diagramHierarchyNest,
  diagramLaneEdit,
  diagramLanePhaseCell,
  diagramPoolLanes,
  diagramTransposeBox,
} from './group-tools.js';

const nodes = [
  { id: 'g', x: 0, y: 0, width: 300, height: 300 },
  { id: 'h', x: 10, y: 10, width: 200, height: 200, parentId: 'g' },
  { id: 'a', x: 20, y: 20, width: 50, height: 30, parentId: 'h' },
];
test('depth, cycles, header', () => {
  expect(diagramGroupDepths(nodes).depths).toEqual({ g: 0, h: 1, a: 2 });
  expect(
    diagramGroupDepths([
      { id: 'x', parentId: 'y', x: 0, y: 0, width: 1, height: 1 },
      { id: 'y', parentId: 'x', x: 0, y: 0, width: 1, height: 1 },
    ]).cycles,
  ).toEqual(['x', 'y']);
  expect(diagramGroupHeaderArea(nodes[0]!, 28, 'left').x).toBe(28);
});
test('collapsed edges merge', () => {
  const r = diagramCollapsedEdges(
    [
      { id: 'e1', from: 'a', to: 'z' },
      { id: 'e2', from: 'b', to: 'z' },
      { id: 'e3', from: 'a', to: 'b' },
    ],
    ['g'],
    (id) => (id === 'a' || id === 'b' ? 'g' : null),
  );
  expect(r).toEqual([{ id: 'g>z', from: 'g', to: 'z', count: 2 }]);
});
test('fit, clamp, drop, detach, membership', () => {
  const ch = [{ x: 100, y: 100, width: 50, height: 50 }];
  expect(diagramGroupFit({ x: 0, y: 0, width: 999, height: 999 }, ch)).toEqual({
    x: 84,
    y: 56,
    width: 82,
    height: 110,
  });
  expect(
    diagramGroupFit(
      { x: 0, y: 0, width: 999, height: 999 },
      ch,
      16,
      28,
      'never',
    ).width,
  ).toBe(999);
  expect(
    diagramGroupClampResize({ x: 100, y: 100, width: 10, height: 10 }, ch)
      .width,
  ).toBeGreaterThanOrEqual(50);
  expect(diagramGroupDropTarget(nodes, { x: 30, y: 30 })).toBe('a');
  expect(diagramGroupDropTarget(nodes, { x: 30, y: 30 }, ['a'])).toBe('h');
  expect(
    diagramGroupDetach({ x: 400, y: 0, width: 10, height: 10 }, nodes[0]!, {
      requireModifier: true,
    }),
  ).toBe(false);
  expect(
    diagramGroupDetach({ x: 400, y: 0, width: 10, height: 10 }, nodes[0]!, {
      requireModifier: true,
      modifier: true,
    }),
  ).toBe(true);
  expect(
    diagramGroupMembershipCheck(
      { id: 'n', type: 'task' },
      { id: 'g', type: 'lane' },
      'enter',
      () => 'only people',
    ).reason,
  ).toBe('only people');
  expect(
    diagramGroupMembershipCheck(
      { id: 'n', type: 'task' },
      { id: 'g', type: 'lane' },
      'enter',
    ).ok,
  ).toBe(true);
});
test('move, subtree, reflow', () => {
  const m = diagramGroupMove(nodes, 'h', 5, 5);
  expect(m.map((n) => n.x)).toEqual([0, 15, 25]);
  expect(diagramGroupSubtreeState(nodes, 'g', 1, [])).toEqual(['h']);
  expect(diagramGroupSubtreeState(nodes, 'g', 5, ['h'])).toEqual([]);
  expect(
    diagramGroupReflow(
      [{ id: 'r', x: 400, y: 0, width: 10, height: 10 }],
      nodes[0]!,
      { dw: -100, dh: 0 },
    )[0]!.x,
  ).toBe(300);
});
test('pools, lanes, phases', () => {
  const l = diagramPoolLanes({ x: 0, y: 0, width: 400, height: 200 }, [
    {
      id: 'a',
      size: 1,
      children: [
        { id: 'a1', size: 1 },
        { id: 'a2', size: 1 },
      ],
    },
    { id: 'b', size: 1 },
  ]);
  expect(l.map((x) => [x.id, x.level, x.box.height])).toEqual([
    ['a', 0, 100],
    ['a1', 1, 50],
    ['a2', 1, 50],
    ['b', 0, 100],
  ]);
  expect(
    diagramLaneEdit.resize([{ id: 'a', size: 100 }], 'a', 5)[0]!.size,
  ).toBe(40);
  expect(
    diagramLaneEdit.move(
      [
        { id: 'a', size: 1 },
        { id: 'b', size: 1 },
      ],
      0,
      1,
    )[0]!.id,
  ).toBe('b');
  expect(
    diagramLanePhaseCell(
      { x: 150, y: 120 },
      l.filter((x) => x.level === 0),
      [
        { id: 'p1', from: 0, to: 100 },
        { id: 'p2', from: 100, to: 200 },
      ],
    ),
  ).toEqual({ lane: 'b', phase: 'p2' });
  expect(
    diagramTransposeBox(
      { x: 10, y: 20, width: 30, height: 40 },
      { x: 0, y: 0, width: 1, height: 1 },
    ),
  ).toEqual({ x: 20, y: 10, width: 40, height: 30 });
});
test('compound layout, ports, selection, navigation', () => {
  const r = diagramCompoundLayout([
    { id: 'g', x: 0, y: 0, width: 1, height: 1 },
    { id: 'c', parentId: 'g', x: 0, y: 0, width: 50, height: 20 },
    { id: 'd', parentId: 'g', x: 0, y: 0, width: 50, height: 20 },
  ]);
  expect(r.get('g')!.height).toBe(120);
  expect(
    diagramGroupBorderPort(
      { x: 0, y: 0, width: 100, height: 100 },
      { x: 500, y: 50 },
    ),
  ).toEqual({ x: 100, y: 50 });
  expect(diagramGroupSelect(nodes, 'a', 'group')).toEqual(['g']);
  expect(diagramGroupSelect(nodes, 'a', 'subtree').sort()).toEqual([
    'a',
    'g',
    'h',
  ]);
  expect(diagramGroupSelect(nodes, 'h', 'drill', ['g'])).toEqual(['h']);
  expect(diagramGroupNavigate(nodes, 'g', 'ArrowRight')).toBe('h');
  expect(diagramGroupNavigate(nodes, 'a', 'ArrowLeft')).toBe('h');
  expect(diagramGroupOutline(nodes)).toEqual([
    { id: 'g', level: 1 },
    { id: 'h', level: 2 },
    { id: 'a', level: 3 },
  ]);
});
test('transaction, json, lazy', async () => {
  const t = new DiagramTransaction(0);
  t.begin();
  t.apply((s) => s + 1);
  t.apply((s) => s + 1);
  t.commit();
  expect(t.state).toBe(2);
  expect(t.undo()).toBe(0);
  const tree = diagramHierarchyNest([
    { id: 'g' },
    { id: 'h', parentId: 'g', collapsed: true },
  ]);
  expect(tree).toEqual([{ id: 'g', children: [{ id: 'h', collapsed: true }] }]);
  expect(diagramHierarchyFlatten(tree)).toEqual([
    { id: 'g', parentId: null },
    { id: 'h', parentId: 'g', collapsed: true },
  ]);
  let fail = true;
  const lz = new DiagramLazyGroup(() =>
    fail ? Promise.reject(new Error('x')) : Promise.resolve([1]),
  );
  expect(await lz.expand()).toBe('error');
  fail = false;
  expect(await lz.retry()).toBe('loaded');
  expect(lz.children).toEqual([1]);
});
