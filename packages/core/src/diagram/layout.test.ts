import { expect, test } from 'vitest';
import { layoutDiagram } from './layout.js';
import type { DiagramConnector, DiagramNode } from './model.js';

const node = (id: string): DiagramNode => ({ id, type: 'process', x: 0, y: 0, width: 100, height: 40 });
const edge = (a: string, b: string): DiagramConnector => ({ id: `${a}-${b}`, source: { nodeId: a }, target: { nodeId: b } });
const ids = ['a', 'b', 'c', 'd', 'e'];
const nodes = ids.map(node);
const edges = [edge('a', 'b'), edge('a', 'c'), edge('b', 'd'), edge('c', 'd'), edge('d', 'e'), edge('e', 'a')];

const overlaps = (p: Map<string, { x: number; y: number }>) =>
  nodes.some((n, i) => nodes.slice(i + 1).some((m) => {
    const a = p.get(n.id)!;
    const b = p.get(m.id)!;
    return a.x < b.x + 100 && b.x < a.x + 100 && a.y < b.y + 40 && b.y < a.y + 40;
  }));

test('every layout type is overlap free and deterministic', () => {
  for (const type of ['hierarchical', 'tree', 'radial', 'force', 'circular', 'grid'] as const) {
    const a = layoutDiagram(nodes, edges, { type });
    expect(a.size, type).toBe(5);
    expect(overlaps(a), type).toBe(false);
    expect([...layoutDiagram(nodes, edges, { type })]).toEqual([...a]);
  }
});

test('hierarchical orientation points edges forward, cycles tolerated', () => {
  const tb = layoutDiagram(nodes, edges, { orientation: 'TB' });
  expect(tb.get('a')!.y).toBeLessThan(tb.get('b')!.y);
  expect(tb.get('b')!.y).toBeLessThan(tb.get('d')!.y);
  const lr = layoutDiagram(nodes, edges, { orientation: 'LR' });
  expect(lr.get('a')!.x).toBeLessThan(lr.get('d')!.x);
  const rl = layoutDiagram(nodes, edges, { orientation: 'RL' });
  expect(rl.get('a')!.x).toBeGreaterThan(rl.get('d')!.x);
  const bt = layoutDiagram(nodes, edges, { orientation: 'BT' });
  expect(bt.get('a')!.y).toBeGreaterThan(bt.get('d')!.y);
});

test('200 nodes lay out quickly', () => {
  const many = Array.from({ length: 200 }, (_, i) => node(`n${i}`));
  const links = many.slice(1).map((n, i) => edge(`n${Math.floor(i / 2)}`, n.id));
  const t = performance.now();
  expect(layoutDiagram(many, links).size).toBe(200);
  expect(performance.now() - t).toBeLessThan(1500);
});
