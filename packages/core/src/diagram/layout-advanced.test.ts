import { expect, test } from 'vitest';
import {
  diagramLayoutAsync,
  diagramLayoutReadingOrder,
  diagramLayoutSummary,
  diagramLayoutWorkerHandler,
  diagramNestedLayout,
  diagramSubtreeLayout,
} from './layout-advanced.js';
import type { DiagramConnector, DiagramNode } from './model.js';

const n = (id: string, extra: Partial<DiagramNode> = {}): DiagramNode => ({ id, type: 'node', x: 0, y: 0, width: 100, height: 40, ...extra });
const link = (a: string, b: string): DiagramConnector => ({ id: `${a}-${b}`, source: { nodeId: a }, target: { nodeId: b } });

test('nested layout fits groups around their grid children', () => {
  const nodes = [n('g1', { type: 'group' }), n('g2', { type: 'group' }), n('a', { parentId: 'g1' }), n('b', { parentId: 'g1' }), n('c', { parentId: 'g2' })];
  const r = diagramNestedLayout(nodes, [link('g1', 'g2')], { type: 'hierarchical', orientation: 'LR' }, { g1: { type: 'grid' } });
  expect(r.sizes.get('g1')!.width).toBeGreaterThan(r.sizes.get('g2')!.width - 1);
  const g1 = r.positions.get('g1')!;
  const a = r.positions.get('a')!;
  expect(a.x).toBeGreaterThan(g1.x);
  expect(a.y).toBeGreaterThan(g1.y);
  expect(r.positions.get('g2')!.x).toBeGreaterThan(g1.x);
});

test('subtree layout places a grid block under its root', () => {
  const nodes = [n('boss'), n('vp'), ...Array.from({ length: 6 }, (_, i) => n(`s${i}`))];
  const links = [link('boss', 'vp'), ...Array.from({ length: 6 }, (_, i) => link('vp', `s${i}`))];
  const pos = diagramSubtreeLayout(nodes, links, { type: 'hierarchical' }, { vp: { type: 'grid' } });
  const ys = new Set([0, 1, 2, 3, 4, 5].map((i) => pos.get(`s${i}`)!.y));
  expect(ys.size).toBeLessThan(6);
  expect(pos.get('s0')!.y).toBeGreaterThan(pos.get('vp')!.y);
  expect(pos.get('vp')!.y).toBeGreaterThan(pos.get('boss')!.y);
});

test('async layout uses a runner and falls back to the main thread', async () => {
  const req = { nodes: [n('a'), n('b')], connectors: [link('a', 'b')] };
  const viaWorker = await diagramLayoutAsync(req, (r) => Promise.resolve(diagramLayoutWorkerHandler(r)));
  expect(viaWorker.mode).toBe('worker');
  const failed = await diagramLayoutAsync(req, () => Promise.reject(new Error('no worker')));
  expect(failed.mode).toBe('main');
  expect([...failed.positions.keys()].sort()).toEqual(['a', 'b']);
  let t = 0;
  const slow = await diagramLayoutAsync(req, undefined, 5, () => (t += 10));
  expect(slow.overBudget).toBe(true);
});

test('reading order follows the layout and mirrors for rtl', () => {
  const nodes = [n('l', { x: 0, y: 100 }), n('r', { x: 300, y: 100 }), n('top', { x: 150, y: 0 })];
  expect(diagramLayoutReadingOrder(nodes)).toEqual(['top', 'l', 'r']);
  expect(diagramLayoutReadingOrder(nodes, 'TB', true)).toEqual(['top', 'r', 'l']);
  expect(diagramLayoutReadingOrder(nodes, 'LR')).toEqual(['l', 'top', 'r']);
  const s = diagramLayoutSummary(nodes, [link('top', 'l')], 'TB', true);
  expect(s).toContain('3 nodes');
  expect(s).toContain('mirrored');
});
