/* Projects the regions once and writes their paths for any level of detail. */
import { placePolygon } from '@warlockcode/warui-core/geo/clip';
import type {
  GeoBounds,
  GeoShape,
  WarGeoProjection,
} from '@warlockcode/warui-core/geo/geo-types';
import { findCentralMeridian } from '@warlockcode/warui-core/geo/geometry';
import {
  createProjection,
  wrapLongitude,
} from '@warlockcode/warui-core/geo/projection';
import {
  rankVertices,
  writeRingPath,
} from '@warlockcode/warui-core/geo/simplify';
import { createBounds, extendBounds } from '@warlockcode/warui-core/geo/view';

/** Size of the longer side of the data, in world units. */
const WORLD = 4096;

interface ModelRing {
  line: Float64Array;
  rank: Float32Array;
}

export interface ModelRegion {
  id: string;
  properties: Readonly<Record<string, unknown>>;
  rings: ModelRing[];
  bounds: GeoBounds;
  /** Middle of the largest outer ring, in world units. */
  center: [number, number];
}

export interface GeoModel {
  regions: ModelRegion[];
  bounds: GeoBounds;
  central: number;
  /** World units per projected unit. */
  unit: number;
  /** Longitude and latitude to world units. */
  project: (lon: number, lat: number) => [number, number];
}

interface Projected {
  region: ModelRegion;
  isOuter: boolean[];
}

/** Projects the rings of one shape, without ranking them yet. */
function getProjectedShape(
  shape: GeoShape,
  central: number,
  project: (lon: number, lat: number) => [number, number],
): Projected {
  const rings: ModelRing[] = [];
  const isOuter: boolean[] = [];
  const bounds = createBounds();
  for (const polygon of shape.polygons)
    for (const part of placePolygon(polygon, central))
      part.forEach((ring, at) => {
        const line = new Float64Array(ring.length);
        for (let i = 0; i < ring.length; i += 2) {
          const [x, y] = project(ring[i]!, ring[i + 1]!);
          line[i] = x;
          line[i + 1] = y;
          extendBounds(bounds, x, y);
        }
        rings.push({ line, rank: new Float32Array(0) });
        isOuter.push(at === 0);
      });
  const region = {
    id: shape.id,
    properties: shape.properties,
    rings,
    bounds,
    center: [0, 0] as [number, number],
  };
  return { region, isOuter };
}

/** Area centroid and area of a flat ring. */
function getCentroid(line: Float64Array): [number, number, number] {
  let area = 0;
  let x = 0;
  let y = 0;
  for (let i = 0; i + 3 < line.length; i += 2) {
    const cross = line[i]! * line[i + 3]! - line[i + 2]! * line[i + 1]!;
    area += cross;
    x += (line[i]! + line[i + 2]!) * cross;
    y += (line[i + 1]! + line[i + 3]!) * cross;
  }
  return area
    ? [x / (3 * area), y / (3 * area), Math.abs(area)]
    : [line[0]!, line[1]!, 0];
}

/** Moves a region to world units, ranks its vertices and finds its middle. */
function updateRegion(
  { region, isOuter }: Projected,
  scale: number,
): ModelRegion {
  let largest = -1;
  region.rings.forEach((ring, index) => {
    for (let i = 0; i < ring.line.length; i++) ring.line[i]! *= scale;
    ring.rank = rankVertices(ring.line);
    if (!isOuter[index]) return;
    const [x, y, area] = getCentroid(ring.line);
    if (area > largest) {
      largest = area;
      region.center = [x, y];
    }
  });
  region.bounds = region.bounds.map((v) => v * scale) as GeoBounds;
  return region;
}

/** Projects shapes and places so that the data spans `WORLD` units. */
export function createModel(
  shapes: readonly GeoShape[],
  places: readonly (readonly [number, number])[],
  projection: WarGeoProjection,
): GeoModel {
  const central = findCentralMeridian(shapes, places);
  const raw = createProjection(projection, central);
  const projected = shapes.map((shape) =>
    getProjectedShape(shape, central, raw),
  );
  const bounds = createBounds();
  for (const { region } of projected) {
    extendBounds(bounds, region.bounds[0], region.bounds[1]);
    extendBounds(bounds, region.bounds[2], region.bounds[3]);
  }
  for (const [lon, lat] of places)
    extendBounds(bounds, ...raw(wrapLongitude(lon, central), lat));
  const span = Math.max(bounds[2] - bounds[0], bounds[3] - bounds[1]);
  const scale = WORLD / (span > 0 ? span : 1);
  return {
    regions: projected.map((item) => updateRegion(item, scale)),
    bounds: bounds.map((v) => v * scale) as GeoBounds,
    central,
    unit: scale,
    project: (lon, lat) => {
      const [x, y] = raw(wrapLongitude(lon, central), lat);
      return [x * scale, y * scale];
    },
  };
}

/** The path of every region at a tolerance in world units. */
export function formatPaths(
  regions: readonly ModelRegion[],
  tolerance: number,
): string[] {
  return regions.map((region) => {
    let path = '';
    for (const ring of region.rings)
      path += writeRingPath(ring.line, ring.rank, tolerance);
    // A region smaller than the tolerance stays visible with all its corners.
    if (!path)
      for (const ring of region.rings)
        path += writeRingPath(ring.line, ring.rank, 0);
    return path;
  });
}
