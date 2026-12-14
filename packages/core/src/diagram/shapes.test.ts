import { expect, test, vi } from 'vitest';
import type { DiagramNode } from './model.js';
import { flattenDiagramPath, getDiagramPathBounds } from './path.js';
import {
  DiagramShapeRegistry,
  diagramShapes,
  getDiagramNodeGeometry,
  getDiagramShapeAnchors,
  intersectDiagramShapeOutline,
  normalizeDiagramNode,
  resolveDiagramCornerRadius,
  resolveDiagramNodeSize,
} from './shapes.js';

const node = (extra: Partial<DiagramNode> = {}): DiagramNode => ({
  id: 'n',
  type: 'task',
  x: 100,
  y: 50,
  width: 120,
  height: 80,
  ...extra,
});

/** Signed area; distinct shapes of one size have distinct areas. */
function area(path: string): number {
  const [points] = flattenDiagramPath(path, 24);
  return Math.abs(
    points!.reduce((sum, point, index) => {
      const next = points![(index + 1) % points!.length]!;
      return sum + point.x * next.y - next.x * point.y;
    }, 0) / 2,
  );
}

test('DIAG-A02-F01 lists seven basic shapes with distinct, correct geometry', () => {
  const basic = [
    'rectangle',
    'rounded-rectangle',
    'ellipse',
    'circle',
    'triangle',
    'diamond',
    'line-box',
  ];
  expect(diagramShapes.list('basic')).toEqual([...basic, 'path']);
  const geometry = Object.fromEntries(
    basic.map((shape) => [shape, getDiagramNodeGeometry(node({ shape }))]),
  );
  expect(area(geometry.rectangle!.path)).toBeCloseTo(9600);
  expect(area(geometry.ellipse!.path)).toBeCloseTo(Math.PI * 60 * 40, -2);
  // A circle in a 120 by 80 node uses the shorter side and stays centred.
  expect(getDiagramPathBounds(geometry.circle!.path)).toMatchObject({
    x: 20,
    width: 80,
    height: 80,
  });
  expect(area(geometry.triangle!.path)).toBeCloseTo(4800);
  expect(area(geometry.diamond!.path)).toBeCloseTo(4800);
  expect(geometry.triangle!.path).not.toBe(geometry.diamond!.path);
  expect(area(geometry['rounded-rectangle']!.path)).toBeLessThan(9600);
  expect(geometry['line-box']!.decoration).toBe('M0 24L120 24');
  expect(
    new Set(
      basic.map((shape) => geometry[shape]!.path + geometry[shape]!.decoration),
    ).size,
  ).toBe(7);
});

test('DIAG-A02-F01 falls back to a rectangle and warns once per unknown name', () => {
  const registry = new DiagramShapeRegistry();
  const warn = vi.fn();
  registry.onWarning = warn;
  for (const shape of [undefined, null, '', '  ']) {
    const resolved = registry.resolve(shape);
    expect(resolved).toMatchObject({ name: 'rectangle', fallback: false });
  }
  expect(registry.resolve(' Ellipse ').name).toBe('ellipse');
  expect(registry.resolve('blob')).toMatchObject({
    name: 'rectangle',
    fallback: true,
  });
  registry.resolve('blob');
  registry.resolve('BLOB');
  registry.resolve('other');
  expect(warn).toHaveBeenCalledTimes(2);
  expect(warn.mock.calls[0]![0]).toContain('"blob"');
});

test('DIAG-A02-F02 clamps sizes to limits; a minimum above its maximum wins', () => {
  const limits = { minWidth: 60, minHeight: 40, maxWidth: 200, maxHeight: 120 };
  expect(resolveDiagramNodeSize({ width: 120, height: 80, ...limits })).toEqual(
    { width: 120, height: 80, clamped: false, conflict: false },
  );
  expect(resolveDiagramNodeSize(limits, { width: 10, height: 500 })).toEqual({
    width: 60,
    height: 120,
    clamped: true,
    conflict: false,
  });
  expect(
    resolveDiagramNodeSize({ minWidth: 90, maxWidth: 50 }, { width: 10 }),
  ).toMatchObject({ width: 90, conflict: true });
  // No size, zero, negative and non-numeric values.
  expect(resolveDiagramNodeSize({})).toMatchObject({ width: 120, height: 64 });
  expect(resolveDiagramNodeSize({}, { width: -5, height: 0 })).toMatchObject({
    width: 0,
    height: 0,
  });
  expect(
    resolveDiagramNodeSize({ width: 70 }, { width: 'wide', height: '48' }),
  ).toMatchObject({ width: 70, height: 48 });
});

test('DIAG-A02-F02 completes declared nodes with a type, position and default size', () => {
  expect(normalizeDiagramNode({ id: 'a' })).toEqual({
    id: 'a',
    type: 'node',
    x: 0,
    y: 0,
    width: 120,
    height: 64,
  });
  expect(
    normalizeDiagramNode({
      id: 'b',
      shape: 'ellipse',
      x: 5,
      width: 20,
      minWidth: 60,
      maxHeight: 40,
    }),
  ).toEqual({
    id: 'b',
    shape: 'ellipse',
    type: 'node',
    x: 5,
    y: 0,
    width: 60,
    height: 40,
    minWidth: 60,
    maxHeight: 40,
  });
  expect(
    normalizeDiagramNode({ id: 'c' }, { width: 80, height: 80 }),
  ).toMatchObject({ width: 80, height: 80 });
});

test('DIAG-A02-F03 resolves uniform, per-corner and percentage radii and caps them', () => {
  expect(resolveDiagramCornerRadius(8, 120, 80)).toEqual([8, 8, 8, 8]);
  expect(resolveDiagramCornerRadius([12, 12, 0, 0], 120, 80)).toEqual([
    12, 12, 0, 0,
  ]);
  expect(resolveDiagramCornerRadius('25%', 120, 80)).toEqual([20, 20, 20, 20]);
  // A radius beyond half the shorter side makes a pill.
  expect(resolveDiagramCornerRadius(500, 120, 80)).toEqual([40, 40, 40, 40]);
  // Unequal radii shrink by one factor so no side overlaps.
  expect(resolveDiagramCornerRadius([100, 20, 0, 0], 120, 80)).toEqual([
    80, 16, 0, 0,
  ]);
  expect(resolveDiagramCornerRadius(-4, 120, 80)).toEqual([0, 0, 0, 0]);
  expect(resolveDiagramCornerRadius([10, 4], 120, 80)).toEqual([10, 4, 10, 4]);
  expect(resolveDiagramCornerRadius(10, 120, 0)).toEqual([0, 0, 0, 0]);
  expect(resolveDiagramCornerRadius(undefined, 120, 80)).toEqual([0, 0, 0, 0]);
  const tab = getDiagramNodeGeometry(
    node({ style: { cornerRadius: [12, 12, 0, 0] } }),
  );
  expect(tab.path).toBe(
    'M12 0L108 0A12 12 0 0 1 120 12L120 80L0 80L0 12A12 12 0 0 1 12 0Z',
  );
  // The radius does not apply to shapes without corners.
  const plain = getDiagramNodeGeometry(node({ shape: 'diamond' }));
  expect(
    getDiagramNodeGeometry(
      node({ shape: 'diamond', style: { cornerRadius: 20 } }),
    ).path,
  ).toBe(plain.path);
});

test('DIAG-A02-F08 loads sixteen flowchart symbols on demand', async () => {
  const registry = new DiagramShapeRegistry();
  const warn = vi.fn();
  registry.onWarning = warn;
  expect(registry.resolve('flow.decision')).toMatchObject({
    name: 'rectangle',
    pending: 'flowchart',
    fallback: false,
  });
  await registry.load('flowchart');
  expect(warn).not.toHaveBeenCalled();
  const names = registry.list('flowchart');
  expect(names).toHaveLength(16);
  expect(names.every((name) => name.startsWith('flow.'))).toBe(true);
  const drawn = names.map((shape) =>
    getDiagramNodeGeometry(node({ shape }), registry),
  );
  expect(
    new Set(drawn.map((geometry) => geometry.path + geometry.decoration)).size,
  ).toBe(16);
  for (const geometry of drawn) {
    const bounds = getDiagramPathBounds(geometry.path);
    expect(bounds.x).toBeGreaterThanOrEqual(-0.01);
    expect(bounds.y).toBeGreaterThanOrEqual(-0.01);
    expect(bounds.x + bounds.width).toBeLessThanOrEqual(120.01);
    expect(bounds.y + bounds.height).toBeLessThanOrEqual(80.5);
    expect(geometry.textRegion.width).toBeGreaterThan(0);
    expect(registry.get(geometry.shape)?.meta?.description).toBeTruthy();
  }
  expect(registry.resolve('flow.nope').fallback).toBe(true);
  expect(warn).toHaveBeenCalledTimes(1);
});

test('DIAG-A02-F09 draws parametric shapes from clamped named parameters', async () => {
  await diagramShapes.load('geometric');
  expect(diagramShapes.list('geometric')).toEqual([
    'geo.polygon',
    'geo.star',
    'geo.arrow',
    'geo.chevron',
    'geo.parallelogram',
    'geo.trapezoid',
    'geo.cross',
    'geo.ring',
    'geo.callout',
  ]);
  const corners = (shape: string, shapeParams?: Record<string, number>) =>
    flattenDiagramPath(
      getDiagramNodeGeometry(node({ shape, shapeParams })).path,
    )[0]!.length - 1;
  expect(corners('geo.polygon')).toBe(6);
  expect(corners('geo.polygon', { sides: 8 })).toBe(8);
  expect(corners('geo.polygon', { sides: 1 })).toBe(3);
  expect(corners('geo.polygon', { sides: Number.NaN })).toBe(6);
  expect(corners('geo.star', { points: 7 })).toBe(14);
  expect(diagramShapes.get('geo.star')?.params?.innerRatio).toMatchObject({
    default: 0.45,
    min: 0.1,
    max: 0.95,
  });
  // The ring is one outline with a hole, not a filled disc.
  expect(
    flattenDiagramPath(
      getDiagramNodeGeometry(node({ shape: 'geo.ring' })).path,
    ),
  ).toHaveLength(2);
  expect(
    getDiagramNodeGeometry(
      node({ shape: 'geo.parallelogram', shapeParams: { skew: -0.2 } }),
    ).path,
  ).not.toBe(getDiagramNodeGeometry(node({ shape: 'geo.parallelogram' })).path);
});

test('DIAG-A02-F15 scales custom path data and rejects invalid data', () => {
  const room = { d: 'M0 0H20V10H10V20H0Z' };
  expect(getDiagramNodeGeometry(node({ shape: 'path', path: room })).path).toBe(
    'M0 0L120 0L120 40L60 40L60 80L0 80Z',
  );
  const locked = getDiagramNodeGeometry(
    node({ shape: 'path', path: { ...room, preserveAspectRatio: true } }),
  );
  expect(getDiagramPathBounds(locked.path)).toEqual({
    x: 20,
    y: 0,
    width: 80,
    height: 80,
  });
  const rectangle = getDiagramNodeGeometry(node()).path;
  expect(
    getDiagramNodeGeometry(node({ shape: 'path', path: { d: 'nonsense' } }))
      .path,
  ).toBe(rectangle);
  expect(getDiagramNodeGeometry(node({ shape: 'path' })).path).toBe(rectangle);
});

test('DIAG-A02-F16 registers, replaces and removes custom shapes', () => {
  const registry = new DiagramShapeRegistry();
  const tank = {
    geometry: ({ width, height }: { width: number; height: number }) =>
      `M0 0L${width} 0L${width / 2} ${height}Z`,
    params: { level: { default: 0.5, min: 0, max: 1 } },
    meta: { category: 'plant' },
  };
  registry.register('Cylinder-Tank', tank);
  expect(registry.has('cylinder-tank')).toBe(true);
  expect(registry.list('plant')).toEqual(['cylinder-tank']);
  expect(registry.get('cylinder-tank')).toMatchObject({
    name: 'cylinder-tank',
  });
  expect(() => registry.register('cylinder-tank', tank)).toThrow(
    'already registered',
  );
  expect(() => registry.register('', tank)).toThrow('needs a name');
  expect(() => registry.register('broken', {} as never)).toThrow('geometry');
  registry.register(
    'cylinder-tank',
    { ...tank, geometry: () => 'M0 0L1 0L1 1Z' },
    { replace: true },
  );
  const geometry = getDiagramNodeGeometry(
    node({ shape: 'cylinder-tank', shapeParams: { level: 4 } }),
    registry,
  );
  expect(geometry).toMatchObject({
    shape: 'cylinder-tank',
    path: 'M0 0L1 0L1 1Z',
  });
  expect(geometry.context.params).toEqual({ level: 1 });
  expect(geometry.anchors.map((anchor) => anchor.id)).toEqual([
    'top',
    'right',
    'bottom',
    'left',
  ]);
  expect(registry.unregister('cylinder-tank')).toBe(true);
  expect(registry.unregister('cylinder-tank')).toBe(false);
  registry.onWarning = () => undefined;
  expect(
    getDiagramNodeGeometry(node({ shape: 'cylinder-tank' }), registry).fallback,
  ).toBe(true);
});

test('DIAG-A02-F23 ends edges on the visible outline of each shape', () => {
  const far = { x: 1000, y: 90 };
  expect(intersectDiagramShapeOutline(node(), far)).toEqual({ x: 220, y: 90 });
  // Towards the top-right, a diamond is met on its slanted edge, inside the box.
  const diamond = intersectDiagramShapeOutline(node({ shape: 'diamond' }), {
    x: 220,
    y: 50,
  });
  expect(diamond).toEqual({ x: 190, y: 70 });
  const ellipse = intersectDiagramShapeOutline(node({ shape: 'ellipse' }), {
    x: 220,
    y: 50,
  });
  expect(
    ((ellipse.x - 160) / 60) ** 2 + ((ellipse.y - 90) / 40) ** 2,
  ).toBeCloseTo(1, 1);
  // A target at the centre has no direction; the centre is returned.
  expect(intersectDiagramShapeOutline(node(), { x: 160, y: 90 })).toEqual({
    x: 160,
    y: 90,
  });
  expect(getDiagramShapeAnchors(node({ shape: 'triangle' }))).toEqual([
    { id: 'top', x: 160, y: 50 },
    { id: 'right', x: 190, y: 90 },
    { id: 'bottom', x: 160, y: 130 },
    { id: 'left', x: 130, y: 90 },
  ]);
  const registry = new DiagramShapeRegistry();
  registry.register('pin', {
    geometry: () => 'M0 0L120 0L120 80L0 80Z',
    anchors: () => [{ id: 'tip', x: 60, y: 80 }],
    intersect: () => ({ x: 60, y: 80 }),
  });
  expect(getDiagramShapeAnchors(node({ shape: 'pin' }), registry)).toEqual([
    { id: 'tip', x: 160, y: 130 },
  ]);
  expect(
    intersectDiagramShapeOutline(node({ shape: 'pin' }), far, registry),
  ).toEqual({ x: 160, y: 130 });
});
