import type {
  WarGeoFeature,
  WarGeoFeatureCollection,
  WarGeoPosition,
} from './geo-types.js';

/** The parts of TopoJSON the converter reads. */
export interface WarTopology {
  readonly type: 'Topology';
  readonly arcs: readonly (readonly WarGeoPosition[])[];
  readonly objects: Readonly<Record<string, TopologyObject>>;
  readonly transform?: {
    readonly scale: readonly number[];
    readonly translate: readonly number[];
  };
}

export interface TopologyObject {
  readonly type: string;
  readonly id?: string | number;
  readonly properties?: Readonly<Record<string, unknown>>;
  readonly arcs?: unknown;
  readonly geometries?: readonly TopologyObject[];
}

/** The arcs in degrees; quantized arcs are stored as differences. */
function decodeArcs(topology: WarTopology): WarGeoPosition[][] {
  const { transform } = topology;
  if (!transform) return topology.arcs.map((arc) => [...arc]);
  const [sx, sy] = transform.scale as [number, number];
  const [tx, ty] = transform.translate as [number, number];
  return topology.arcs.map((arc) => {
    let x = 0;
    let y = 0;
    return arc.map((delta) => {
      x += delta[0]!;
      y += delta[1]!;
      return [x * sx + tx, y * sy + ty];
    });
  });
}

/** One ring joined from arc indexes; a negative index means the arc backwards. */
function joinArcs(
  indexes: readonly number[],
  arcs: WarGeoPosition[][],
): WarGeoPosition[] {
  return indexes.flatMap((index, i) => {
    const arc = index < 0 ? [...arcs[~index]!].reverse() : arcs[index]!;
    return i ? arc.slice(1) : arc;
  });
}

/** The GeoJSON feature of one TopoJSON polygon or multipolygon. */
function toFeature(
  object: TopologyObject,
  arcs: WarGeoPosition[][],
): WarGeoFeature {
  const rings = (list: number[][]) => list.map((r) => joinArcs(r, arcs));
  const coordinates =
    object.type === 'Polygon'
      ? rings(object.arcs as number[][])
      : object.type === 'MultiPolygon'
        ? (object.arcs as number[][][]).map(rings)
        : undefined;
  return {
    type: 'Feature',
    id: object.id,
    properties: object.properties,
    geometry: coordinates ? { type: object.type, coordinates } : null,
  };
}

/** The features of one object of a TopoJSON topology (by default the first). */
export function convertTopology(
  topology: WarTopology,
  objectName?: string,
): WarGeoFeatureCollection {
  const object =
    topology.objects[objectName || Object.keys(topology.objects)[0]!];
  if (!object) throw new Error(`The topology has no object ${objectName}`);
  const arcs = decodeArcs(topology);
  const list =
    object.type === 'GeometryCollection'
      ? (object.geometries ?? [])
      : [object];
  return {
    type: 'FeatureCollection',
    features: list.map((item) => toFeature(item, arcs)),
  };
}
