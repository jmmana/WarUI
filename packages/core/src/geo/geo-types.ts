/** The parts of GeoJSON the map reads; extra members are ignored. */
export type WarGeoPosition = readonly number[];

export interface WarGeoGeometry {
  readonly type: string;
  readonly coordinates?: unknown;
  readonly geometries?: readonly WarGeoGeometry[];
}

export interface WarGeoFeature {
  readonly type: 'Feature';
  readonly id?: string | number;
  readonly properties?: Readonly<Record<string, unknown>> | null;
  readonly geometry: WarGeoGeometry | null;
}

export interface WarGeoFeatureCollection {
  readonly type: 'FeatureCollection';
  readonly features: readonly WarGeoFeature[];
}

/** One ring of longitude and latitude pairs, flat: `[lon, lat, lon, lat, …]`. */
export type GeoRing = number[];

/** A region: its polygons, each with the outer ring first and then the holes. */
export interface GeoShape {
  readonly id: string;
  readonly properties: Readonly<Record<string, unknown>>;
  readonly polygons: GeoRing[][];
}

export type WarGeoProjection = 'mercator' | 'equal-area' | 'equirectangular';

/** `[minX, minY, maxX, maxY]`. */
export type GeoBounds = [number, number, number, number];
