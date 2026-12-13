import { expect, test } from 'vitest';
import {
  DiagramPortIndex,
  diagramAttachmentPoint,
  diagramDynamicPort,
  diagramPlanReconnect,
  diagramPortLOD,
  diagramPruneDynamicPorts,
} from './attachment.js';
import type { DiagramConnector, DiagramNode } from './model.js';

const node = (id: string, x: number, y: number, ports: DiagramNode['ports'] = []): DiagramNode => ({ id, type: 'node', x, y, width: 100, height: 50, ports });
const link = (id: string, a: string, b: string, ap?: string, bp?: string): DiagramConnector => ({ id, source: { nodeId: a, portId: ap }, target: { nodeId: b, portId: bp } });

test('floating attachment slides to the boundary facing the other end', () => {
  const n = node('a', 0, 0, [{ id: 'p', x: 100, y: 25, side: 'right' }]);
  expect(diagramAttachmentPoint(n, 'floating', { x: 50, y: 500 })).toEqual({ x: 50, y: 50 });
  expect(diagramAttachmentPoint(n, 'fixed', { x: 50, y: 500 }, n.ports![0])).toEqual({ x: 100, y: 25 });
});

test('dynamic ports land on the nearest side and are pruned when unused', () => {
  const n = node('a', 0, 0);
  const p = diagramDynamicPort(n, { x: 40, y: -10 }, 'd1');
  expect(p.side).toBe('top');
  expect(p.offset).toBeCloseTo(0.4);
  const withPorts = { ...n, ports: [p, { id: 'keep', x: 0, y: 0, side: 'left' as const }] };
  expect(diagramPruneDynamicPorts(withPorts, []).map((x) => x.id)).toEqual(['keep']);
  expect(diagramPruneDynamicPorts(withPorts, [link('c', 'a', 'b', 'd1')]).map((x) => x.id)).toEqual(['d1', 'keep']);
});

test('reconnect plan validates, can detach and respects locks', () => {
  const list = [link('c', 'a', 'b', 'out', 'inA'), link('d', 'x', 'b', 'out', 'inB')];
  expect(diagramPlanReconnect(list, 'c', 'target', { nodeId: 'b', portId: 'inB' }, { rules: { allowDuplicates: false } }).ok).toBe(true);
  expect(diagramPlanReconnect(list, 'c', 'target', { nodeId: 'a', portId: 'out' }, { rules: { allowSelfReference: false } }).reason).toBe('self');
  expect(diagramPlanReconnect(list, 'c', 'target', null).reason).toBe('detach');
  const plan = diagramPlanReconnect(list, 'c', 'target', null, { allowDetachToFloating: true });
  expect(plan.connector?.target).toEqual({ nodeId: 'b' });
  expect(diagramPlanReconnect(list, 'c', 'source', { nodeId: 'z' }, { reconnectable: false }).reason).toBe('locked');
  expect(diagramPlanReconnect(list, 'nope', 'source', { nodeId: 'z' }).ok).toBe(false);
});

test('port index finds nearest port and lod steps with zoom', () => {
  const nodes = Array.from({ length: 400 }, (_, i) => node(`n${i}`, (i % 20) * 200, Math.floor(i / 20) * 200, [{ id: 'o', x: 0, y: 0, side: 'right' }]));
  const index = new DiagramPortIndex(nodes);
  expect(index.size).toBe(400);
  expect(index.nearest({ x: 305, y: 27 }, 10)).toMatchObject({ nodeId: 'n1', portId: 'o' });
  expect(index.nearest({ x: 150, y: 120 }, 10)).toBeUndefined();
  expect([0.1, 0.4, 1].map((z) => diagramPortLOD(z))).toEqual(['hidden', 'simple', 'full']);
});
