import { expect, test } from 'vitest';
import type { DiagramConnector, DiagramNode, DiagramPoint } from './model.js';
import { createDiagramModel } from './model.js';
import { deserializeDiagram, serializeDiagram } from './serialization.js';
import {
  getDiagramDecorator,
  getDiagramPointAlongRoute,
  getDiagramPolylinePath,
  getDiagramSideToward,
  groupDiagramParallelConnectors,
  resolveDiagramDash,
  routeDiagramConnector,
  routeDiagramOrthogonal,
} from './edges.js';

const node = (
  id: string,
  x: number,
  y: number,
  extra: Partial<DiagramNode> = {},
): DiagramNode => ({
  id,
  type: 'task',
  x,
  y,
  width: 100,
  height: 60,
  ...extra,
});
const link = (extra: Partial<DiagramConnector> = {}): DiagramConnector => ({
  id: 'l',
  source: { nodeId: 'a' },
  target: { nodeId: 'b' },
  ...extra,
});
const a = node('a', 0, 0);
const b = node('b', 300, 0);
const below = node('b', 300, 200);

/** Every segment of an orthogonal route is horizontal or vertical. */
const axisAligned = (points: DiagramPoint[]) =>
  points
    .slice(1)
    .every(
      (point, index) =>
        point.x === points[index]!.x || point.y === points[index]!.y,
    );

test('DIAG-A03-F01 straight connectors are clipped to the node outlines', () => {
  const route = routeDiagramConnector(link(), a, b);
  expect(route).toMatchObject({
    type: 'straight',
    points: [
      { x: 100, y: 30 },
      { x: 300, y: 30 },
    ],
    path: 'M100 30L300 30',
  });
  expect(route.target.angle).toBe(0);
  expect(route.source.angle).toBeCloseTo(Math.PI);
  // A diamond is met on its slanted side, not on its bounding box.
  const diagonal = routeDiagramConnector(
    link(),
    node('a', 0, 0, { shape: 'diamond' }),
    below,
  );
  expect(diagonal.points[0]!.x).toBeLessThan(100);
  expect(diagonal.points[0]!.y).toBeGreaterThan(30);
  // Overlapping nodes still give a finite path.
  expect(routeDiagramConnector(link(), a, node('b', 0, 0)).path).not.toContain(
    'NaN',
  );
});

test('DIAG-A03-F02 fixed ports are used exactly and set the side a route leaves from', () => {
  const source = node('a', 0, 0, {
    ports: [
      { id: 'out', x: 100, y: 10 },
      { id: 'down', x: 50, y: 60 },
    ],
  });
  const target = node('b', 300, 200, { ports: [{ id: 'in', x: 0, y: 50 }] });
  const fixed = routeDiagramConnector(
    link({
      source: { nodeId: 'a', portId: 'out' },
      target: { nodeId: 'b', portId: 'in' },
    }),
    source,
    target,
  );
  expect([fixed.points[0], fixed.points.at(-1)]).toEqual([
    { x: 100, y: 10 },
    { x: 300, y: 250 },
  ]);
  const orthogonal = routeDiagramConnector(
    link({
      type: 'orthogonal',
      source: { nodeId: 'a', portId: 'down' },
      target: { nodeId: 'b', portId: 'in' },
    }),
    source,
    target,
  );
  // Leaves the bottom port downwards and enters the left port from the left.
  expect(orthogonal.points).toEqual([
    { x: 50, y: 60 },
    { x: 50, y: 250 },
    { x: 300, y: 250 },
  ]);
  // A floating end picks the side that faces the other node.
  expect(getDiagramSideToward(a, { x: 350, y: 230 })).toBe('right');
  expect(getDiagramSideToward(a, { x: 60, y: 400 })).toBe('bottom');
  expect(getDiagramSideToward(a, { x: -200, y: 20 })).toBe('left');
});

test('DIAG-A03-F03 decorators have a shape, scale with the stroke and trim the line', () => {
  expect(getDiagramDecorator('arrow')).toMatchObject({
    shape: 'arrow',
    size: 10,
    path: 'M0 0L-10 -4L-10 4Z',
    fill: 'stroke',
    inset: 9,
  });
  expect(
    getDiagramDecorator({ shape: 'open-diamond', size: 16 }),
  ).toMatchObject({ size: 16, fill: 'surface', inset: 16 });
  expect(getDiagramDecorator('arrow', 6)!.size).toBe(30);
  expect(getDiagramDecorator('arrow', 6, false)!.size).toBe(10);
  expect(getDiagramDecorator('crows-foot')).toMatchObject({
    fill: 'none',
    inset: 0,
  });
  for (const value of [
    'none',
    'nope',
    undefined,
    null,
    { shape: 'none' as const },
  ])
    expect(getDiagramDecorator(value as never)).toBeUndefined();
  const names = [
    'arrow',
    'open-arrow',
    'triangle',
    'diamond',
    'open-diamond',
    'circle',
    'bar',
    'crows-foot',
  ] as const;
  expect(
    new Set(
      names.map((shape) => {
        const g = getDiagramDecorator(shape)!;
        return g.path + g.fill;
      }),
    ).size,
  ).toBe(8);
  // The line stops short of a filled arrowhead; the reported end stays on the outline.
  const route = routeDiagramConnector(link(), a, b, {
    targetInset: 9,
    sourceInset: 0,
  });
  expect(route.path).toBe('M100 30L291 30');
  expect(route.target).toMatchObject({ x: 300, y: 30 });
});

test('DIAG-A03-F04 dash presets and custom dashes scale with the stroke width', () => {
  expect(resolveDiagramDash('dashed')).toBe('6 4');
  expect(resolveDiagramDash('dotted', 4)).toBe('2 8');
  expect(resolveDiagramDash('Dash-Dot', 4, false)).toBe('8 4 1 4');
  expect(resolveDiagramDash([10, 5], 2)).toBe('10 5');
  expect(resolveDiagramDash('solid')).toBeUndefined();
  expect(resolveDiagramDash('wavy')).toBeUndefined();
  expect(resolveDiagramDash(undefined)).toBeUndefined();
});

test('DIAG-A03-F06 orthogonal routes use only horizontal and vertical segments', () => {
  const facing = routeDiagramConnector(link({ type: 'orthogonal' }), a, below);
  expect(facing.points).toEqual([
    { x: 100, y: 30 },
    { x: 200, y: 30 },
    { x: 200, y: 230 },
    { x: 300, y: 230 },
  ]);
  expect(facing.target.angle).toBe(0);
  const stacked = routeDiagramConnector(
    link({ type: 'orthogonal' }),
    a,
    node('b', 0, 300),
  );
  expect(stacked.points).toEqual([
    { x: 50, y: 60 },
    { x: 50, y: 300 },
  ]);
  const sides = ['top', 'right', 'bottom', 'left'] as const;
  for (const from of sides)
    for (const to of sides)
      for (const end of [
        { x: 240, y: 180 },
        { x: -240, y: 180 },
        { x: 240, y: -180 },
        { x: -240, y: -180 },
        { x: 0, y: 200 },
        { x: 10, y: 0 },
      ]) {
        const points = routeDiagramOrthogonal(
          { x: 0, y: 0 },
          from,
          end,
          to,
          16,
        );
        expect(
          axisAligned(points),
          `${from} ${to} ${JSON.stringify(end)}`,
        ).toBe(true);
        expect(points[0]).toEqual({ x: 0, y: 0 });
        expect(points.at(-1)).toEqual(end);
        expect(points.length).toBeLessThanOrEqual(6);
      }
  // The first segment leaves the node on the chosen side.
  expect(
    routeDiagramOrthogonal(
      { x: 0, y: 0 },
      'right',
      { x: -240, y: 180 },
      'left',
      16,
    )[1],
  ).toEqual({ x: 16, y: 0 });
});

test('DIAG-A03-F07 bezier routes derive control points from the sides and the curvature', () => {
  const curve = routeDiagramConnector(link({ type: 'bezier' }), a, below);
  expect(curve.type).toBe('bezier');
  expect(curve.points[0]).toEqual({ x: 100, y: 30 });
  expect(curve.points[1]!.y).toBe(30);
  expect(curve.points[1]!.x).toBeGreaterThan(100);
  expect(curve.points[2]!.x).toBeLessThan(300);
  expect(curve.path.startsWith('M100 30C')).toBe(true);
  const flat = routeDiagramConnector(
    link({ type: 'bezier', curvature: 0 }),
    a,
    below,
  );
  const strong = routeDiagramConnector(
    link({ type: 'bezier', curvature: 5 }),
    a,
    below,
  );
  expect(flat.points[1]!.x - 100).toBe(1);
  expect(strong.points[1]!.x).toBeGreaterThan(curve.points[1]!.x);
  expect(curve.target.angle).toBeCloseTo(0);
});

test('DIAG-A03-F08 and F09 polylines pass through waypoints and round their bends', () => {
  const points = [
    { x: 200, y: 30 },
    { x: 200, y: 150 },
  ];
  const route = routeDiagramConnector(
    link({ type: 'polyline', points }),
    a,
    below,
  );
  expect(route.points.slice(0, 3)).toEqual([{ x: 100, y: 30 }, ...points]);
  // The last segment enters the left side of the target, aimed at its centre.
  expect(route.points[3]!.x).toBe(300);
  expect(route.points[3]!.y).toBeCloseTo(203.333, 2);
  expect(route.path).toBe('M100 30L200 30L200 150L300 203.333');
  // A polyline without waypoints is a straight connector.
  expect(routeDiagramConnector(link({ type: 'polyline' }), a, below).type).toBe(
    'straight',
  );
  expect(
    getDiagramPolylinePath(
      [
        { x: 0, y: 0 },
        { x: 100, y: 0 },
        { x: 100, y: 100 },
      ],
      10,
    ),
  ).toBe('M0 0L90 0Q100 0 100 10L100 100');
  // The radius shrinks to half of the shorter neighbouring segment.
  expect(
    getDiagramPolylinePath(
      [
        { x: 0, y: 0 },
        { x: 100, y: 0 },
        { x: 100, y: 8 },
      ],
      50,
    ),
  ).toBe('M0 0L96 0Q100 0 100 4L100 8');
  expect(
    getDiagramPolylinePath(
      [
        { x: 0, y: 0 },
        { x: 100, y: 0 },
      ],
      10,
    ),
  ).toBe('M0 0L100 0');
  const rounded = routeDiagramConnector(
    link({ type: 'orthogonal', cornerRadius: 12 }),
    a,
    below,
  );
  expect(rounded.path).toBe(
    'M100 30L188 30Q200 30 200 42L200 218Q200 230 212 230L300 230',
  );
});

test('DIAG-A03-F10 points along a route give label positions and directions', () => {
  const route = routeDiagramConnector(link({ type: 'orthogonal' }), a, below);
  expect(getDiagramPointAlongRoute(route, 0)).toMatchObject({ x: 100, y: 30 });
  expect(getDiagramPointAlongRoute(route, 1)).toMatchObject({ x: 300, y: 230 });
  expect(getDiagramPointAlongRoute(route, 0.5)).toEqual({
    x: 200,
    y: 130,
    angle: Math.PI / 2,
  });
  expect(getDiagramPointAlongRoute(route, 9)).toMatchObject({ x: 300, y: 230 });
  expect(getDiagramPointAlongRoute(route, Number.NaN)).toMatchObject({
    x: 200,
    y: 130,
  });
  expect(getDiagramPointAlongRoute({ path: '' }, 0.5)).toEqual({
    x: 0,
    y: 0,
    angle: 0,
  });
});

test('DIAG-A03-F21 parallel connectors fan out and self-loops leave and return to one node', () => {
  const links = [
    link({ id: 'one' }),
    link({ id: 'two' }),
    link({ id: 'back', source: { nodeId: 'b' }, target: { nodeId: 'a' } }),
    link({ id: 'self', target: { nodeId: 'a' } }),
  ];
  const groups = groupDiagramParallelConnectors(links);
  expect(groups.get('one')).toEqual({ index: 0, count: 3 });
  expect(groups.get('back')).toEqual({ index: 2, count: 3 });
  expect(groups.get('self')).toEqual({ index: 0, count: 1 });
  const routes = links
    .slice(0, 3)
    .map((item, index) =>
      routeDiagramConnector(
        item,
        item.source.nodeId === 'a' ? a : b,
        item.target.nodeId === 'a' ? a : b,
        { parallelIndex: index, parallelCount: 3 },
      ),
    );
  expect(routes.map((route) => route.type)).toEqual(['arc', 'straight', 'arc']);
  const middles = routes.map(
    (route) => getDiagramPointAlongRoute(route, 0.5).y,
  );
  // Spaced 24 apart, on both sides of the straight one, whatever their direction.
  expect(middles[0]).toBeCloseTo(6, 0);
  expect(middles[1]).toBeCloseTo(30, 0);
  expect(middles[2]).toBeCloseTo(54, 0);
  const loop = routeDiagramConnector(links[3]!, a, a);
  expect(loop.type).toBe('loop');
  expect(loop.points[0]!.y).toBe(0);
  expect(loop.points[3]!.y).toBe(0);
  expect(loop.points[0]!.x).toBeLessThan(loop.points[3]!.x);
  expect(loop.points[1]!.y).toBeLessThan(-30);
  const right = routeDiagramConnector(
    { ...links[3]!, loopSide: 'right' },
    a,
    a,
    { parallelIndex: 1 },
  );
  expect(right.points[0]!.x).toBe(100);
  expect(right.points[1]!.x).toBeGreaterThan(
    routeDiagramConnector({ ...links[3]!, loopSide: 'right' }, a, a).points[1]!
      .x,
  );
});

test('DIAG-A03-F25 connector routes, decorators, labels and styles survive a JSON round trip', () => {
  const connector: DiagramConnector = {
    id: 'l',
    source: { nodeId: 'a', portId: 'p' },
    target: { nodeId: 'b' },
    type: 'orthogonal',
    points: [{ x: 150, y: 20 }],
    cornerRadius: 8,
    curvature: 0.3,
    loopSide: 'left',
    sourceDecorator: 'circle',
    targetDecorator: { shape: 'arrow', size: 14 },
    style: {
      stroke: 'var(--war-color-primary)',
      strokeWidth: 3,
      opacity: 0.8,
      dash: 'dashed',
      lineCap: 'round',
    },
    labels: [
      {
        text: 'yes',
        position: 0.25,
        offset: -8,
        rotate: true,
        background: false,
      },
    ],
  };
  const model = createDiagramModel({
    nodes: [node('a', 0, 0, { ports: [{ id: 'p', x: 100, y: 30 }] }), b],
    connectors: [connector],
  });
  expect(deserializeDiagram(serializeDiagram(model)).model.connectors).toEqual([
    connector,
  ]);
});
