import { describe, expect, test } from 'vitest';
import { getBreaks, getClass } from './classify.js';
import { placePolygon } from './clip.js';
import { clusterPoints } from './cluster.js';
import { findCentralMeridian, readShapes } from './geometry.js';
import { createProjection, wrapLongitude } from './projection.js';
import { rankVertices, writeRingPath } from './simplify.js';
import { listTiles } from './tiles.js';
import { convertTopology } from './topology.js';
import {
  clampView,
  findNeighbour,
  fitBounds,
  viewBounds,
  zoomAt,
} from './view.js';

const square = (west: number, east: number) => [
  [west, 0],
  [east, 0],
  [east, 10],
  [west, 10],
  [west, 0],
];
const collection = (coordinates: unknown, type = 'Polygon') => ({
  type: 'FeatureCollection' as const,
  features: [
    {
      type: 'Feature' as const,
      id: 'a',
      properties: { name: 'A' },
      geometry: { type, coordinates },
    },
  ],
});

describe('projections', () => {
  test('put the centre at the origin with north up', () => {
    for (const name of [
      'mercator',
      'equal-area',
      'equirectangular',
    ] as const) {
      const project = createProjection(name, 20);
      for (const value of project(20, 0)) expect(value).toBeCloseTo(0);
      expect(project(30, 10)[0]).toBeGreaterThan(0);
      expect(project(30, 10)[1]).toBeLessThan(0);
    }
  });

  test('mercator squares the world and limits the poles', () => {
    const project = createProjection('mercator');
    expect(project(180, 90)[1]).toBeCloseTo(-Math.PI, 5);
  });

  test('equal-area keeps the ratio of areas', () => {
    const project = createProjection('equal-area');
    const area = (south: number) => {
      // Trapezoid of a 1x1 degree cell.
      const width = (lat: number) => project(1, lat)[0] - project(0, lat)[0];
      const height = project(0, south)[1] - project(0, south + 1)[1];
      return ((width(south) + width(south + 1)) / 2) * height;
    };
    const sphere = (south: number) =>
      Math.sin(((south + 1) * Math.PI) / 180) -
      Math.sin((south * Math.PI) / 180);
    expect(area(60) / area(0)).toBeCloseTo(sphere(60) / sphere(0), 3);
  });

  test('wraps longitudes around a centre', () => {
    expect(wrapLongitude(190)).toBe(-170);
    expect(wrapLongitude(-170, 180)).toBe(190);
  });
});

describe('geometry', () => {
  test('reads polygons, holes and multipolygons', () => {
    const [shape] = readShapes(
      collection(
        [[square(0, 10), square(2, 4)], [square(20, 30)]],
        'MultiPolygon',
      ),
    );
    expect(shape!.id).toBe('a');
    expect(shape!.polygons).toHaveLength(2);
    expect(shape!.polygons[0]).toHaveLength(2);
  });

  test('uses a property as the id and skips lines', () => {
    expect(readShapes(collection([square(0, 1)]), 'name')[0]!.id).toBe('A');
    expect(readShapes(collection([[0, 0]], 'LineString'))).toEqual([]);
  });

  test('unwraps a shape on the antimeridian and centres on it', () => {
    const shapes = readShapes(collection([square(170, -170)]));
    const ring = shapes[0]!.polygons[0]![0]!;
    expect([ring[0], ring[2]]).toEqual([170, 190]);
    expect(Math.abs(findCentralMeridian(shapes))).toBeGreaterThanOrEqual(179);
    expect(placePolygon(shapes[0]!.polygons[0]!, 180)).toHaveLength(1);
  });

  test('cuts it in two on a map centred on Greenwich', () => {
    const [shape] = readShapes(collection([square(170, -170)]));
    const parts = placePolygon(shape!.polygons[0]!, 0);
    expect(parts).toHaveLength(2);
    for (const [ring] of parts)
      for (let i = 0; i < ring!.length; i += 2)
        expect(Math.abs(ring![i]!)).toBeLessThanOrEqual(180);
  });

  test('closes a ring around a pole', () => {
    const [shape] = readShapes(
      collection([
        [
          [-180, -70],
          [-60, -70],
          [60, -70],
          [180, -70],
        ],
      ]),
    );
    expect(Math.min(...shape!.polygons[0]![0]!)).toBe(-180);
    expect(shape!.polygons[0]![0]).toContain(-90);
  });

  test('centres regional data on itself', () => {
    const shapes = readShapes(collection([square(40, 60)]));
    expect(Math.abs(findCentralMeridian(shapes) - 50)).toBeLessThanOrEqual(1);
  });
});

describe('simplification', () => {
  const line = [0, 0, 5, 0.1, 10, 0, 10, 10, 0, 10, 0, 0];

  test('drops vertices below the tolerance', () => {
    const rank = rankVertices(line);
    expect(writeRingPath(line, rank, 0)).toContain('5,0.1');
    expect(writeRingPath(line, rank, 1)).toBe(
      'M0,0L10,0L10,10L0,10L0,0Z',
    );
  });

  test('returns nothing for a ring smaller than the tolerance', () => {
    expect(writeRingPath(line, rankVertices(line), 100)).toBe('');
  });
});

describe('view', () => {
  test('fits bounds and keeps the map in the box', () => {
    expect(fitBounds([0, 0, 2, 1], 108, 108, 4)).toEqual({
      scale: 50,
      dx: 4,
      dy: 29,
    });
    expect(clampView({ k: 2, x: 50, y: -500 }, 100, 100, 8)).toEqual({
      k: 2,
      x: 0,
      y: -100,
    });
  });

  test('zooms about a point', () => {
    expect(zoomAt({ k: 1, x: 0, y: 0 }, 2, 50, 50)).toEqual({
      k: 2,
      x: -50,
      y: -50,
    });
    expect(viewBounds([0, 0, 10, 10], 100, 100, 8).k).toBe(8);
  });

  test('finds the neighbour in a direction', () => {
    const points = [
      [0, 0],
      [10, 1],
      [30, 0],
      [0, 10],
    ] as const;
    expect(findNeighbour(points, 0, 'ArrowRight')).toBe(1);
    expect(findNeighbour(points, 0, 'ArrowDown')).toBe(3);
    expect(findNeighbour(points, 0, 'ArrowLeft')).toBe(-1);
  });
});

describe('clusters and classes', () => {
  test('groups near points', () => {
    const groups = clusterPoints(
      [
        { x: 1, y: 1, value: 2 },
        { x: 3, y: 3, value: 4 },
        { x: 50, y: 50 },
      ],
      10,
    );
    expect(groups).toHaveLength(2);
    expect(groups[0]).toMatchObject({ x: 2, y: 2, value: 6, members: [0, 1] });
    expect(clusterPoints([{ x: 1, y: 1 }], 0)).toHaveLength(1);
  });

  test('computes limits by interval and quantile', () => {
    expect(getBreaks([0, 1, 2, 100], 4)).toEqual([0, 25, 50, 75, 100]);
    expect(getBreaks([0, 1, 2, 100], 2, 'quantile')).toEqual([0, 1.5, 100]);
    expect(getBreaks([5, 5], 3)).toEqual([5, 5]);
    expect([0, 25, 100].map((v) => getClass(v, [0, 25, 50, 100]))).toEqual([
      0, 1, 2,
    ]);
  });
});

describe('tiles and topology', () => {
  test('lists the tiles of the shown area', () => {
    const fit = { scale: 256 / (2 * Math.PI), dx: 128, dy: 128 };
    const tiles = listTiles({
      template: 't/{z}/{x}/{y}',
      fit,
      view: { k: 2, x: -128, y: -128 },
      width: 256,
      height: 256,
      central: 0,
      maxLevel: 19,
    });
    expect(tiles.map((t) => t.url)).toContain('t/1/0/0');
    expect(tiles[0]!.size).toBe(128);
  });

  test('converts a quantized topology', () => {
    const result = convertTopology({
      type: 'Topology',
      transform: { scale: [1, 1], translate: [10, 0] },
      arcs: [
        [
          [0, 0],
          [2, 0],
          [0, 2],
          [-2, -2],
        ],
      ],
      objects: {
        areas: {
          type: 'GeometryCollection',
          geometries: [{ type: 'Polygon', id: 'x', arcs: [[0]] }],
        },
      },
    });
    expect(readShapes(result)[0]!.polygons[0]![0]).toEqual([
      10, 0, 12, 0, 12, 2, 10, 0,
    ]);
  });
});
