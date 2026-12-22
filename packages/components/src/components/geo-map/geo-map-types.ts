import type { GeoInput } from '@warlockcode/warui-core/geo/geometry';
import type { WarTopology } from '@warlockcode/warui-core/geo/topology';

export type { WarGeoProjection } from '@warlockcode/warui-core/geo/geo-types';
export type {
  WarGeoScale,
  WarGeoClassMethod,
} from '@warlockcode/warui-core/geo/classify';

/** A place drawn as a bubble; its area follows `value`. */
export interface WarGeoMapPoint {
  readonly id?: string;
  readonly lon: number;
  readonly lat: number;
  readonly label?: string;
  readonly value?: number;
  readonly color?: string;
}

/** A line between two places: a point id, a region key or `[lon, lat]`. */
export interface WarGeoMapFlow {
  readonly from: string | readonly [number, number];
  readonly to: string | readonly [number, number];
  readonly value?: number;
  readonly label?: string;
}

/** Regions as GeoJSON or TopoJSON. */
export type WarGeoMapSource = GeoInput | WarTopology;

/** Loads the regions of a drill path (`[]` is the top level). */
export type WarGeoMapProvider = (context: {
  path: string[];
  signal: AbortSignal;
}) => Promise<WarGeoMapSource>;

/** What events and `getRegions()` say about one region. */
export interface WarGeoMapRegion {
  readonly key: string;
  readonly name: string;
  readonly value: number | string | undefined;
  /** The record of `data` with this key. */
  readonly data: unknown;
  readonly properties: Readonly<Record<string, unknown>>;
}

/** Zoom (1 shows everything) and the offset of the map in drawing pixels. */
export interface WarGeoMapView {
  readonly zoom: number;
  readonly x: number;
  readonly y: number;
}

export type WarGeoMapExportKind = 'svg' | 'png' | 'csv';
export type WarGeoMapTable = 'toggle' | 'visible' | 'hidden' | 'none';
