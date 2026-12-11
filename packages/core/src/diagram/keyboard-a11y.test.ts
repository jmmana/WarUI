import { expect, test } from 'vitest';
import {
  DiagramAnnouncer,
  DiagramTypeAhead,
  diagramA11yChecklist,
  diagramAriaTree,
  diagramDataTables,
  diagramDescribe,
  diagramEdgeFocusStep,
  diagramEditKey,
  diagramFocusOrder,
  diagramFocusReveal,
  diagramForcedColors,
  diagramKeyboardMove,
  diagramKeyboardNewNodePosition,
  diagramLevelNavigate,
  diagramMenuAnchor,
  diagramNonColorCue,
  diagramPortStep,
  diagramReducedMotionPlan,
  diagramRestoreFocus,
  diagramSelectionKey,
  diagramShortcutHelp,
  diagramTargetSize,
  diagramZoomKey,
  type DiagramA11yNode,
} from './keyboard-a11y.js';

const nodes: DiagramA11yNode[] = [
  { id: 'b', text: 'Beta', x: 200, y: 0, width: 10, height: 10 },
  { id: 'a', text: 'Alpha', x: 0, y: 5, width: 10, height: 10 },
  {
    id: 'c',
    text: 'Gamma',
    x: 0,
    y: 100,
    width: 10,
    height: 10,
    ports: [
      { id: 'p1', name: 'in', type: 'number', direction: 'in' },
      { id: 'p2', name: 'out', direction: 'out' },
    ],
  },
];
const edges = [
  { id: 'e1', from: 'a', to: 'b', label: 'yes' },
  { id: 'e2', from: 'b', to: 'c' },
  { id: 'e3', from: 'a', to: 'c' },
];
test('order, edges, reveal, add, move', () => {
  expect(diagramFocusOrder(nodes, edges, 'document')).toEqual(['b', 'a', 'c']);
  expect(diagramFocusOrder(nodes, edges, 'spatial')).toEqual(['a', 'b', 'c']);
  expect(diagramFocusOrder(nodes, edges, 'topological')).toEqual([
    'a',
    'b',
    'c',
  ]);
  expect(
    diagramFocusOrder(nodes, edges, (x, y) => y.id.localeCompare(x.id)),
  ).toEqual(['c', 'b', 'a']);
  expect(diagramEdgeFocusStep(edges, 'a', 'out', 1)).toEqual({
    edge: 'e3',
    target: 'c',
  });
  expect(diagramEdgeFocusStep(edges, 'c', 'in')).toEqual({
    edge: 'e2',
    target: 'b',
  });
  expect(diagramEdgeFocusStep(edges, 'zz', 'out')).toBeNull();
  const view = { x: 0, y: 0, width: 100, height: 100 };
  expect(
    diagramFocusReveal(view, { x: 150, y: 40, width: 20, height: 20 }),
  ).toEqual({ dx: 94, dy: 0 });
  expect(
    diagramFocusReveal(view, { x: 30, y: 30, width: 20, height: 20 }),
  ).toEqual({ dx: 0, dy: 0 });
  expect(
    diagramFocusReveal(view, { x: -50, y: 40, width: 20, height: 20 }).dx,
  ).toBe(-74);
  const pos = diagramKeyboardNewNodePosition(
    [{ x: 160, y: 0, width: 120, height: 60 }],
    { x: 0, y: 0, width: 120, height: 60 },
    view,
  );
  expect(pos).toEqual({ x: 160, y: 100 });
  expect(diagramKeyboardNewNodePosition([], null, view)).toEqual({
    x: -10,
    y: 20,
  });
  expect(diagramKeyboardMove('ArrowRight')).toEqual({
    dx: 10,
    dy: 0,
    dw: 0,
    dh: 0,
  });
  expect(diagramKeyboardMove('ArrowDown', { alt: true })).toMatchObject({
    dy: 1,
  });
  expect(
    diagramKeyboardMove('ArrowLeft', { shift: true, grid: 10 }),
  ).toMatchObject({ dx: -50 });
  expect(diagramKeyboardMove('ArrowRight', { resize: true })).toEqual({
    dw: 10,
    dh: 0,
    dx: 0,
    dy: 0,
  });
});
test('selection, edit, announcer, help', () => {
  expect(diagramSelectionKey([], 'a', ' ', ['a', 'b'])).toEqual(['a']);
  expect(diagramSelectionKey(['a'], 'a', ' ', [])).toEqual([]);
  expect(diagramSelectionKey([], 'a', 'a', ['a', 'b'], false, true)).toEqual([
    'a',
    'b',
  ]);
  expect(diagramSelectionKey(['a'], 'a', 'Escape', [])).toEqual([]);
  expect(diagramSelectionKey([], 'b', 'ArrowRight', [], true)).toEqual(['b']);
  expect([
    diagramEditKey('F2'),
    diagramEditKey('Delete'),
    diagramEditKey('x'),
  ]).toEqual(['edit', 'delete', null]);
  let t = 0;
  const a = new DiagramAnnouncer({
    templates: { moved: 'Moved {name}' },
    debounceMs: 100,
    now: () => t,
  });
  expect(a.say('moved', { name: 'A' })).toBe(true);
  expect(a.say('moved', { name: 'B' })).toBe(false);
  t = 200;
  a.say('moved', { name: 'C' }, { assertive: true });
  expect([a.polite, a.assertive]).toEqual([['Moved A'], ['Moved C']]);
  expect(new DiagramAnnouncer({ verbosity: 'off' }).say('x')).toBe(false);
  expect(
    new DiagramAnnouncer({ verbosity: 'low' }).say('x', {}, { level: 'high' }),
  ).toBe(false);
  const b = [
    { command: 'undo', key: 'Mod+z' },
    { command: 'help', key: '?' },
  ];
  expect(diagramShortcutHelp(b, { singleCharacter: 'off' })).toHaveLength(1);
  expect(
    diagramShortcutHelp(b, { singleCharacter: 'focus', hasFocus: true }),
  ).toHaveLength(2);
});
test('tree, tables, summary, levels, ports', () => {
  const tree = diagramAriaTree(
    [
      { id: 'g', text: 'Group', x: 0, y: 0, width: 1, height: 1 },
      { id: 'n', text: 'Node', parentId: 'g', x: 0, y: 0, width: 1, height: 1 },
      { id: 'm', text: 'M', parentId: 'g', x: 0, y: 0, width: 1, height: 1 },
    ],
    [{ id: 'e', from: 'n', to: 'm', label: 'next' }],
  );
  expect(tree[0]!.children[0]!.children[0]!.label).toBe('to M (next)');
  const t = diagramDataTables(nodes, edges);
  expect(t.nodes.rows[1]).toEqual(['Alpha', '0', '2']);
  expect(t.connections.rows[0]).toEqual(['Alpha', 'Beta', 'yes']);
  expect(diagramDescribe(nodes, edges)).toBe(
    '3 nodes and 3 connections. Entry points: Alpha. Exit points: Gamma. Branches at: Alpha.',
  );
  const lv = [
    { id: 'g', x: 0, y: 0, width: 1, height: 1 },
    { id: 'k1', parentId: 'g', x: 0, y: 0, width: 1, height: 1 },
    { id: 'k2', parentId: 'g', x: 0, y: 0, width: 1, height: 1 },
  ];
  expect(diagramLevelNavigate(lv, null, 'g', 'Enter')).toEqual({
    level: 'g',
    focus: 'k1',
  });
  expect(diagramLevelNavigate(lv, 'g', 'k1', 'ArrowRight')).toEqual({
    level: 'g',
    focus: 'k2',
  });
  expect(diagramLevelNavigate(lv, 'g', 'k2', 'Escape')).toEqual({
    level: null,
    focus: 'g',
  });
  expect(diagramPortStep(nodes[2]!, 1)).toEqual({
    port: 'p2',
    announce: 'out, any output',
    index: 1,
  });
  expect(diagramPortStep(nodes[0]!, 0)).toBeNull();
  expect(diagramPortStep(nodes[2]!, 0)!.announce).toBe('in, number input');
});
test('contrast, cues, motion, zoom, menu, type-ahead, focus, checklist', () => {
  expect(diagramForcedColors({ forcedColors: true }).roles!.focus).toBe(
    'system.highlight',
  );
  expect(
    diagramForcedColors({ forcedColors: false, contrast: 'no-preference' })
      .roles,
  ).toBeNull();
  expect(diagramNonColorCue('error')).toMatchObject({ icon: 'cross' });
  expect(diagramReducedMotionPlan(true).durationMs).toBe(0);
  expect(diagramReducedMotionPlan(false).pan).toBe('animate');
  expect(diagramZoomKey({ x: 0, y: 0, zoom: 1 }, '+').zoom).toBeCloseTo(1.2);
  expect(diagramZoomKey({ x: 0, y: 0, zoom: 3 }, '0').zoom).toBe(1);
  expect(diagramZoomKey({ x: 0, y: 0, zoom: 1 }, 'ArrowLeft').x).toBe(40);
  expect(diagramZoomKey({ x: 0, y: 0, zoom: 1 }, 'q')).toEqual({
    x: 0,
    y: 0,
    zoom: 1,
  });
  expect(diagramTargetSize(16)).toBe(24);
  expect(diagramMenuAnchor({ x: 10, y: 10, width: 20, height: 10 })).toEqual({
    x: 20,
    y: 20,
    source: 'keyboard',
  });
  let t = 0;
  const ta = new DiagramTypeAhead(500, () => t);
  const labels = [
    { id: 'a', text: 'Alpha' },
    { id: 'b', text: 'Beta' },
    { id: 'bb', text: 'Bravo' },
  ];
  expect(ta.press('b', labels)).toBe('b');
  t = 100;
  expect(ta.press('r', labels, 'b')).toBe('bb');
  t = 2000;
  expect(ta.press('z', labels)).toBeNull();
  expect(
    diagramRestoreFocus({
      kind: 'delete',
      order: ['a', 'b', 'c'],
      focus: 'b',
      removed: 'c',
    }),
  ).toBe('b');
  expect(
    diagramRestoreFocus({
      kind: 'delete',
      order: ['a', 'b'],
      focus: 'a',
      removed: 'a',
    }),
  ).toBe('b');
  expect(
    diagramRestoreFocus({
      kind: 'undo',
      order: [],
      focus: null,
      restored: ['x'],
    }),
  ).toBe('x');
  expect(
    diagramRestoreFocus({ kind: 'remote', order: ['a'], focus: 'gone' }),
  ).toBe('a');
  expect(diagramRestoreFocus({ kind: 'view', order: [], focus: 'q' })).toBe(
    'q',
  );
  expect(
    diagramA11yChecklist([
      { rule: 'color-contrast', passed: true },
      { rule: 'keyboard', passed: false },
      { rule: 'other', passed: true },
    ]),
  ).toMatchObject({ failed: 1, criteria: ['1.4.3', '2.1.1', 'n/a'] });
});
