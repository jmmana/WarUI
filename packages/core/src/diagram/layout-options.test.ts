import { expect, test } from 'vitest';
import { getDiagramLayoutNames, layoutDiagram, registerDiagramLayout } from './layout.js';
import type { DiagramConnector, DiagramNode } from './model.js';

const node = (id: string, w = 100, h = 40, extra: Partial<DiagramNode> = {}): DiagramNode => ({ id, type: 'process', x: 5, y: 7, width: w, height: h, ...extra });
const edge = (a: string, b: string, text?: string): DiagramConnector => ({ id: `${a}-${b}`, source: { nodeId: a }, target: { nodeId: b }, ...(text ? { labels: [{ text }] } : {}) });
const tree = ['r', 'a', 'b', 'c', 'd'].map((id) => node(id));
const treeEdges = [edge('r', 'a'), edge('r', 'b'), edge('a', 'c'), edge('a', 'd')];

test('spacing, nodeSpacing and layerSpacing set the gaps (F03)', () => {
  const p = layoutDiagram(tree, treeEdges, { type: 'hierarchical', spacing: 10 });
  expect(p.get('a')!.y - p.get('r')!.y).toBe(50);
  const q = layoutDiagram(tree, treeEdges, { type: 'hierarchical', spacing: 10, layerSpacing: 100 });
  expect(q.get('a')!.y - q.get('r')!.y).toBe(140);
  const r = layoutDiagram(tree, treeEdges, { type: 'hierarchical', orientation: 'LR', spacing: 10, layerSpacing: 100 });
  expect(r.get('a')!.x - r.get('r')!.x).toBe(200);
});

test('tree centres the parent over its children (F04)', () => {
  const p = layoutDiagram(tree, treeEdges, { type: 'tree' });
  const centre = (id: string) => p.get(id)!.x + 50;
  expect(centre('a')).toBe((centre('c') + centre('d')) / 2);
  expect(centre('r')).toBe((centre('a') + centre('b')) / 2);
  expect(p.get('c')!.y).toBe(p.get('d')!.y);
});

test('org chart stacks leaves under their parent when compact (F05)', () => {
  const p = layoutDiagram(tree, treeEdges, { type: 'orgchart' });
  expect(p.get('c')!.x).toBe(p.get('d')!.x);
  expect(p.get('d')!.y).toBeGreaterThan(p.get('c')!.y);
  const wide = layoutDiagram(tree, treeEdges, { type: 'orgchart', compactLeaves: false });
  expect(wide.get('c')!.y).toBe(wide.get('d')!.y);
});

test('radial honours radialStep and startAngle (F06)', () => {
  const p = layoutDiagram(tree, treeEdges, { type: 'radial', radialStep: 200, startAngle: 90 });
  const q = layoutDiagram(tree, treeEdges, { type: 'radial', radialStep: 200 });
  expect([...p]).not.toEqual([...q]);
});

test('circular radius, start and direction (F07)', () => {
  const four = ['a', 'b', 'c', 'd'].map((id) => node(id, 10, 10));
  const cw = layoutDiagram(four, [], { type: 'circular', radius: 100, startAngle: 0 });
  const ccw = layoutDiagram(four, [], { type: 'circular', radius: 100, startAngle: 0, clockwise: false });
  expect(cw.get('b')!.y).toBeGreaterThan(cw.get('a')!.y);
  expect(ccw.get('b')!.y).toBeLessThan(ccw.get('a')!.y);
});

test('grid columns (F08)', () => {
  const six = ['a', 'b', 'c', 'd', 'e', 'f'].map((id) => node(id));
  const p = layoutDiagram(six, [], { type: 'grid', columns: 2 });
  expect(p.get('b')!.x).toBeGreaterThan(p.get('a')!.x);
  expect(p.get('c')!.x).toBe(p.get('a')!.x);
  expect(p.get('e')!.y).toBe(2 * p.get('c')!.y);
});

test('force layout is deterministic per seed and differs between seeds (F09)', () => {
  const a = layoutDiagram(tree, treeEdges, { type: 'force', seed: 3 });
  expect([...layoutDiagram(tree, treeEdges, { type: 'force', seed: 3 })]).toEqual([...a]);
  expect([...layoutDiagram(tree, treeEdges, { type: 'force', seed: 4 })]).not.toEqual([...a]);
});

test('mind map puts children on both sides of the root (F10)', () => {
  const p = layoutDiagram(tree, treeEdges, { type: 'mindmap' });
  expect(p.get('a')!.x).toBeGreaterThan(p.get('r')!.x);
  expect(p.get('b')!.x).toBeLessThan(p.get('r')!.x);
  expect(p.get('c')!.x).toBeGreaterThan(p.get('a')!.x);
});

test('flowchart puts yes before no (F11)', () => {
  const nodes = ['q', 'n', 'y'].map((id) => node(id));
  const p = layoutDiagram(nodes, [edge('q', 'n', 'No'), edge('q', 'y', 'Yes')], { type: 'flowchart' });
  expect(p.get('y')!.x).toBeLessThan(p.get('n')!.x);
});

test('label-aware sizing keeps wide labels apart (F13)', () => {
  const nodes = [node('a', 40, 40, { data: { label: 'A very long label indeed' } }), node('b', 40, 40)];
  const p = layoutDiagram(nodes, [], { type: 'grid', columns: 2, labelPadding: 8 });
  expect(p.get('b')!.x - p.get('a')!.x).toBeGreaterThan(160);
  const q = layoutDiagram(nodes, [], { type: 'grid', columns: 2, nodeSize: () => ({ width: 300, height: 40 }) });
  expect(q.get('b')!.x).toBeGreaterThan(300);
});

test('packing places components in rows without overlap (F14)', () => {
  const nodes = ['a', 'b', 'c', 'd', 'e', 'f'].map((id) => node(id));
  const p = layoutDiagram(nodes, [edge('a', 'b'), edge('c', 'd'), edge('e', 'f')], { packComponents: true });
  expect(p.size).toBe(6);
  const boxes = nodes.map((n) => ({ ...p.get(n.id)!, w: 100, h: 40 }));
  for (let i = 0; i < boxes.length; i += 1)
    for (let j = i + 1; j < boxes.length; j += 1) {
      const a = boxes[i]!;
      const b = boxes[j]!;
      expect(a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h).toBe(false);
    }
});

test('stability keeps nodes near where they were (F16)', () => {
  const free = layoutDiagram(tree, treeEdges, { type: 'tree' });
  const half = layoutDiagram(tree, treeEdges, { type: 'tree', stability: 0.5 });
  const full = layoutDiagram(tree, treeEdges, { type: 'tree', stability: 1 });
  expect(full.get('c')).toEqual({ x: 5, y: 7 });
  expect(half.get('d')!.y).toBe(Math.round(7 + (free.get('d')!.y - 7) / 2));
});

test('pinned nodes keep their position (F17)', () => {
  const nodes = [...tree.slice(0, 4), node('d', 100, 40, { x: 900, y: 900, data: { pinned: true } })];
  const p = layoutDiagram(nodes, treeEdges, { type: 'tree', pinned: ['r'] });
  expect(p.get('r')).toEqual({ x: 5, y: 7 });
  expect(p.get('d')).toEqual({ x: 900, y: 900 });
});

test('partial layout moves only the chosen nodes (F18)', () => {
  const p = layoutDiagram(tree, treeEdges, { type: 'grid', only: ['a', 'b'] });
  expect([...p.keys()].sort()).toEqual(['a', 'b']);
  expect(Math.min(p.get('a')!.x, p.get('b')!.x)).toBe(5);
});

test('constraints align nodes and share a rank (F21)', () => {
  const p = layoutDiagram(tree, treeEdges, { type: 'tree', constraints: { sameRank: [['b', 'c']], align: [{ ids: ['r', 'd'], axis: 'x' }] } });
  expect(p.get('b')!.y).toBe(p.get('c')!.y);
  expect(p.get('r')!.x).toBe(p.get('d')!.x);
});

test('layout plugins are registered by name (F26)', () => {
  const off = registerDiagramLayout('diagonal', (nodes) => new Map(nodes.map((n, i) => [n.id, { x: i * 10, y: i * 10 }])));
  expect(getDiagramLayoutNames()).toContain('diagonal');
  expect(layoutDiagram(tree, treeEdges, { type: 'diagonal' }).get('b')).toEqual({ x: 20, y: 20 });
  off();
  expect(getDiagramLayoutNames()).not.toContain('diagonal');
  expect(() => registerDiagramLayout(' ', () => new Map())).toThrow();
});
