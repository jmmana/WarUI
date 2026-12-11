import { expect, test } from 'vitest';
import {
  DIAGRAM_LIFECYCLE,
  DiagramEventBus,
  DiagramLifecycle,
  DiagramModelApi,
  DiagramRecorder,
  diagramAllPaths,
  diagramAncestors,
  diagramBefore,
  diagramBfs,
  diagramComponents,
  diagramDescendants,
  diagramDfs,
  diagramDragProposal,
  diagramFrameworkEventName,
  diagramLeaves,
  diagramLinkDraw,
  diagramNeighbors,
  diagramPredecessors,
  diagramRoots,
  diagramRunLayout,
  diagramShortestPath,
  diagramSuccessors,
  diagramTopologicalOrder,
} from './api.js';

test('event bus: priority, once, namespaces, wildcard, stop', () => {
  const bus = new DiagramEventBus<
    Record<string, { stopImmediatePropagation?: () => void }>
  >();
  const log: string[] = [];
  bus.on('x', () => log.push('low'), { priority: 0 });
  bus.on(
    'x',
    (a) => {
      log.push('high');
      a.stopImmediatePropagation?.();
    },
    { priority: 10 },
  );
  expect(bus.emit('x', {}).stopped).toBe(true);
  expect(log).toEqual(['high']);
  const b2 = new DiagramEventBus<Record<string, unknown>>();
  const seen: string[] = [];
  b2.once('y', () => seen.push('once'));
  b2.on('y.ns1', () => seen.push('ns1'));
  b2.on('*', () => seen.push('any'));
  b2.emit('y', {});
  b2.emit('y', {});
  expect(seen).toEqual(['once', 'ns1', 'any', 'ns1', 'any']);
  b2.off('y.ns1');
  expect(b2.count).toBe(1);
  b2.off('', undefined);
  expect(b2.count).toBe(0);
});
test('lifecycle and before events', async () => {
  const l = new DiagramLifecycle();
  expect(DIAGRAM_LIFECYCLE).toHaveLength(6);
  expect(l.advance('connected')).toBe(false);
  ['created', 'connected', 'initialized', 'ready'].forEach((s) =>
    l.advance(s as 'created'),
  );
  expect(l.log).toEqual(['created', 'connected', 'initialized', 'ready']);
  expect(l.advance('disconnected') && l.advance('connected')).toBe(true);
  const bus = new DiagramEventBus<Record<string, unknown>>();
  expect(await diagramBefore(bus, 'beforeDelete')).toEqual({
    allowed: true,
    reason: undefined,
  });
  bus.on('beforeDelete', (a) => {
    (a as { cancel(): void }).cancel();
  });
  expect((await diagramBefore(bus, 'beforeDelete')).allowed).toBe(false);
  const b2 = new DiagramEventBus<Record<string, unknown>>();
  b2.on('beforeMove', (a) =>
    (a as { waitUntil(p: Promise<boolean>): void }).waitUntil(
      Promise.resolve(false),
    ),
  );
  expect((await diagramBefore(b2, 'beforeMove')).allowed).toBe(false);
});
test('model api', () => {
  const api = new DiagramModelApi();
  const events: unknown[] = [];
  api.bus.on('dataChanged', (a) => events.push(a));
  const a = api.addNode({ x: 5 });
  expect(a).toMatchObject({ id: 'node-1', width: 120, x: 5 });
  api.addNodes([{ id: 'b' }, { id: 'c', x: 500 }]);
  expect(() => api.addNode({ id: 'b' })).toThrow();
  expect(() => api.addLink({ from: 'zz', to: 'b' })).toThrow();
  const l = api.addLink({ from: 'b', to: 'c' });
  expect(api.removeNode('b', 'refuse')).toBe(false);
  expect(api.updateNode('c', { 'style.fill': 'x', y: 7 }, true)).toBe(true);
  expect(api.getNode('c')).toMatchObject({ y: 7, style: { fill: 'x' } });
  expect(api.updateLink(l.id, { label: 'L' })).toBe(true);
  expect(api.linksOf('b')).toHaveLength(1);
  expect(
    api.nodesIn({ x: 400, y: 0, width: 300, height: 100 }).map((n) => n.id),
  ).toEqual(['c']);
  expect(api.findNodes((n) => n.x === 5)).toHaveLength(1);
  const before = events.length;
  api.transaction(() => {
    api.addNode({ id: 'd' });
    api.addNode({ id: 'e' });
  });
  expect(events.length).toBe(before + 1);
  expect(() =>
    api.transaction(() => {
      api.addNode({ id: 'f' });
      throw new Error('x');
    }),
  ).toThrow();
  expect(api.getNode('f')).toBeNull();
  api.checkpoint('cp');
  api.removeNode('b');
  expect(api.getChangesSince('cp').map((c) => `${c.op}:${c.kind}`)).toEqual([
    'remove:link',
    'remove:node',
  ]);
  expect(api.removeNodes((n) => n.id === 'd' || n.id === 'e')).toBe(2);
  const json = api.toJSON();
  const api2 = new DiagramModelApi();
  api2.load(json);
  expect(api2.toJSON()).toBe(json);
  expect(() => api2.load('{"version":9}')).toThrow();
  expect(api.removeNode('nope')).toBe(false);
  expect(api.removeLink('nope')).toBe(false);
});
test('graph helpers', () => {
  const g = {
    nodes: ['a', 'b', 'c', 'd', 'x'].map((id) => ({ id })),
    edges: [
      { from: 'a', to: 'b', weight: 1 },
      { from: 'b', to: 'd', weight: 10 },
      { from: 'a', to: 'c', weight: 2 },
      { from: 'c', to: 'd', weight: 2 },
    ],
  };
  expect(diagramNeighbors(g, 'b').sort()).toEqual(['a', 'd']);
  expect(diagramSuccessors(g, 'a')).toEqual(['b', 'c']);
  expect(diagramPredecessors(g, 'd').sort()).toEqual(['b', 'c']);
  expect(diagramDescendants(g, 'a').sort()).toEqual(['b', 'c', 'd']);
  expect(diagramAncestors(g, 'd').sort()).toEqual(['a', 'b', 'c']);
  expect([...diagramBfs(g, 'a')]).toEqual(['a', 'b', 'c', 'd']);
  expect([...diagramDfs(g, 'a')]).toEqual(['a', 'b', 'd', 'c']);
  expect(diagramShortestPath(g, 'a', 'd')).toEqual(['a', 'b', 'd']);
  expect(diagramShortestPath(g, 'a', 'd', (e) => e.weight ?? 1)).toEqual([
    'a',
    'c',
    'd',
  ]);
  expect(diagramShortestPath(g, 'a', 'x')).toBeNull();
  expect(diagramAllPaths(g, 'a', 'd')).toEqual([
    ['a', 'b', 'd'],
    ['a', 'c', 'd'],
  ]);
  expect(diagramAllPaths(g, 'a', 'd', 1)).toHaveLength(1);
  expect(diagramTopologicalOrder(g)!.indexOf('a')).toBeLessThan(
    diagramTopologicalOrder(g)!.indexOf('d'),
  );
  expect(
    diagramTopologicalOrder({
      nodes: [{ id: 'a' }, { id: 'b' }],
      edges: [
        { from: 'a', to: 'b' },
        { from: 'b', to: 'a' },
      ],
    }),
  ).toBeNull();
  expect(diagramComponents(g)).toHaveLength(2);
  expect(diagramRoots(g).sort()).toEqual(['a', 'x']);
  expect(diagramLeaves(g).sort()).toEqual(['d', 'x']);
});
test('layout, drag, link draw, names, recorder', async () => {
  const bus = new DiagramEventBus<Record<string, unknown>>();
  const log: string[] = [];
  [
    'layoutStarted',
    'layoutProgress',
    'layoutCompleted',
    'layoutFailed',
    'drag',
    'linkDrawEnd',
  ].forEach((n) =>
    bus.on(n, (a) =>
      log.push(
        `${n}:${JSON.stringify((a as { valid?: boolean }).valid ?? '')}`,
      ),
    ),
  );
  expect(
    await diagramRunLayout(bus, 'tree', (p) => {
      p(0.5);
      return 'done';
    }),
  ).toBe('done');
  await expect(
    diagramRunLayout(bus, 'bad', () => {
      throw new Error('x');
    }),
  ).rejects.toThrow();
  expect(log).toEqual([
    'layoutStarted:""',
    'layoutProgress:""',
    'layoutCompleted:""',
    'layoutStarted:""',
    'layoutFailed:""',
  ]);
  const d = new DiagramEventBus<Record<string, unknown>>();
  d.on('drag', (a) => {
    (a as { position: { x: number } }).position.x = 100;
  });
  expect(diagramDragProposal(d, 'n', { x: 0, y: 0 }, { x: 5, y: 5 })).toEqual({
    x: 100,
    y: 5,
  });
  d.on('drag', (a) => (a as { cancel(): void }).cancel(), { priority: -1 });
  expect(
    diagramDragProposal(d, 'n', { x: 0, y: 0 }, { x: 5, y: 5 }),
  ).toBeNull();
  expect(diagramLinkDraw(bus, 'a', 'b', () => 'no cycles')).toBe(false);
  expect(diagramLinkDraw(bus, 'a', null)).toBe(false);
  expect(diagramLinkDraw(bus, 'a', 'b')).toBe(true);
  expect(
    ['react', 'angular', 'vue', 'web'].map((f) =>
      diagramFrameworkEventName('selectionChanged', f as 'react'),
    ),
  ).toEqual([
    'onSelectionChanged',
    '(selectionChanged)',
    '@selection-changed',
    'selection-changed',
  ]);
  let t = 0;
  const r = new DiagramRecorder(() => t++);
  r.record('x', 1);
  expect(r.trace).toEqual([]);
  r.enabled = true;
  r.record('addNode', { id: 'a' });
  r.record('addNode', { id: 'b' });
  const seen: unknown[] = [];
  expect(
    DiagramRecorder.replay(r.serialize(), { addNode: (a) => seen.push(a) }),
  ).toBe(2);
  expect(seen).toEqual([{ id: 'a' }, { id: 'b' }]);
});
