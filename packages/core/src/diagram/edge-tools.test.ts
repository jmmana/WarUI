import { expect, test } from 'vitest';
import {
  diagramAddWaypoint,
  diagramBezierHandles,
  diagramBundleConnectors,
  diagramBundleOffsets,
  diagramFlowDashOffset,
  diagramLineJumps,
  diagramMarkersAlong,
  diagramMoveOrthogonalSegment,
  diagramReconnect,
  diagramRemoveWaypoint,
  diagramRerouteOnMove,
  diagramRestoreRoutes,
  diagramRouteAroundObstacles,
  diagramSerializeRoutes,
  diagramSnapToPort,
  diagramValidateConnection,
} from './edge-tools.js';
import type { DiagramConnector } from './model.js';

const c = (id: string, a: string, b: string, ap?: string, bp?: string): DiagramConnector => ({
  id,
  source: { nodeId: a, portId: ap },
  target: { nodeId: b, portId: bp },
});

test('validation rules', () => {
  const list = [c('1', 'a', 'b', 'out', 'in')];
  expect(diagramValidateConnection(list, { nodeId: 'a', portId: 'out' }, { nodeId: 'b', portId: 'in' }, { allowDuplicates: false }).reason).toBe('duplicate');
  expect(diagramValidateConnection(list, { nodeId: 'b' }, { nodeId: 'a' }, { allowCycles: false }).reason).toBe('cycle');
  expect(diagramValidateConnection(list, { nodeId: 'a', portId: 'out' }, { nodeId: 'z', portId: 'in' }, { maxConnectionsPerPort: 1 }).reason).toBe('max');
  expect(diagramValidateConnection(list, { nodeId: 'a', portId: 'out' }, { nodeId: 'z', portId: 'in' }, { maxConnectionsPerPort: 1 }, '1').ok).toBe(true);
  expect(diagramValidateConnection([], { nodeId: 'a', portId: 'x' }, { nodeId: 'b', portId: 'y' }, { allowedPortPairs: ['out->in'] }).reason).toBe('pair');
  expect(diagramValidateConnection([], { nodeId: 'a' }, { nodeId: 'a' }, { allowSelfReference: false }).reason).toBe('self');
  const custom = diagramValidateConnection([], { nodeId: 'a' }, { nodeId: 'b' }, { validate: () => 'no' });
  expect(custom).toEqual({ ok: false, reason: 'custom', message: 'no' });
});
test('snapping and reconnecting', () => {
  const ports = [
    { nodeId: 'a', portId: 'p', x: 0, y: 0 },
    { nodeId: 'b', portId: 'p', x: 10, y: 0 },
  ];
  expect(diagramSnapToPort(ports, { x: 9, y: 1 }, 5)?.nodeId).toBe('b');
  expect(diagramSnapToPort(ports, { x: 9, y: 1 }, 5, (p) => p.nodeId !== 'b')).toBeNull();
  expect(diagramReconnect(c('1', 'a', 'b'), 'target', { nodeId: 'z' }).target.nodeId).toBe('z');
});
test('segment, waypoint and bezier editing', () => {
  const pts = [{ x: 0, y: 0 }, { x: 50, y: 0 }, { x: 50, y: 40 }, { x: 100, y: 40 }];
  expect(diagramMoveOrthogonalSegment(pts, 1, 10).map((p) => p.x)).toEqual([0, 60, 60, 100]);
  expect(diagramMoveOrthogonalSegment(pts, 0, 5)[1]).toEqual({ x: 50, y: 5 });
  const r = diagramAddWaypoint([{ x: 0, y: 0 }, { x: 100, y: 0 }], { x: 50, y: 20 });
  expect(r.points).toEqual([{ x: 50, y: 20 }]);
  expect(diagramRemoveWaypoint(r.points, 0)).toEqual([]);
  expect(diagramBezierHandles({ x: 0, y: 0 }, { x: 9, y: 9 }, [{ x: 1, y: 1 }, { x: 8, y: 8 }])[1]!.from).toEqual({ x: 9, y: 9 });
});
test('obstacle avoiding route', () => {
  const wall = { x: 40, y: -50, width: 20, height: 100 };
  const route = diagramRouteAroundObstacles({ x: 0, y: 0 }, { x: 100, y: 0 }, [wall], 5);
  expect(route[0]).toEqual({ x: 0, y: 0 });
  expect(route[route.length - 1]).toEqual({ x: 100, y: 0 });
  expect(route.length).toBeGreaterThan(2);
  for (let i = 1; i < route.length; i++) {
    const a = route[i - 1]!;
    const b = route[i]!;
    expect(a.x === b.x || a.y === b.y).toBe(true);
    const mx = (a.x + b.x) / 2;
    const my = (a.y + b.y) / 2;
    expect(mx > 35 && mx < 65 && my > -55 && my < 55).toBe(false);
  }
  expect(diagramRouteAroundObstacles({ x: 0, y: 0 }, { x: 100, y: 0 }, [], 5)).toEqual([{ x: 0, y: 0 }, { x: 100, y: 0 }]);
});
test('reroute policy', () => {
  const pts = [{ x: 10, y: 10 }, { x: 20, y: 20 }];
  expect(diagramRerouteOnMove(pts, false, 'preserve', 'source', { x: 5, y: 0 })).toEqual([]);
  expect(diagramRerouteOnMove(pts, true, 'auto', 'source', { x: 5, y: 0 })).toEqual([]);
  expect(diagramRerouteOnMove(pts, true, 'preserve', 'source', { x: 5, y: 0 })).toEqual(pts);
  expect(diagramRerouteOnMove(pts, true, 'near-endpoint', 'target', { x: 5, y: 1 })[1]).toEqual({ x: 25, y: 21 });
});
test('line jumps, markers and flow', () => {
  const h = [{ x: 0, y: 10 }, { x: 100, y: 10 }];
  const v = [{ x: 50, y: 0 }, { x: 50, y: 20 }];
  const j = diagramLineJumps(h, v, 'arc', 5);
  expect(j.crossings).toEqual([{ x: 50, y: 10 }]);
  expect(j.path).toContain('A 5 5');
  expect(diagramLineJumps(h, [{ x: 50, y: 30 }, { x: 50, y: 40 }]).crossings).toEqual([]);
  expect(diagramMarkersAlong(h, { at: [0.5] })).toEqual([{ x: 50, y: 10, angle: 0 }]);
  expect(diagramMarkersAlong(h, { every: 25 }).map((m) => m.x)).toEqual([12.5, 37.5, 62.5, 87.5]);
  expect(diagramFlowDashOffset(1000, 20, false)).toBe(-20);
  expect(diagramFlowDashOffset(1000, 20, true)).toBe(0);
});
test('bundles, routes round trip and index', () => {
  const list = [c('1', 'a', 'b'), c('2', 'b', 'a'), c('3', 'a', 'z')];
  expect(diagramBundleConnectors(list)).toEqual([{ key: 'a|b', ids: ['1', '2'] }]);
  expect(diagramBundleConnectors(list, false)).toEqual([]);
  expect(diagramBundleOffsets(3, 10)).toEqual([-10, 0, 10]);
  const withPts = { ...list[0]!, points: [{ x: 1, y: 2 }], type: 'orthogonal' };
  expect(diagramRestoreRoutes(diagramSerializeRoutes([withPts]))).toEqual([withPts]);
  expect(() => diagramRestoreRoutes('{"version":9,"connectors":[]}')).toThrow();
});
