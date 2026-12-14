export interface WarGridTileProvider {
  readonly url: string;
  readonly attribution: string;
  readonly maxZoom: number;
}

/** Tile provider registry for map views: url templates with {z}/{x}/{y} and mandatory attribution. */
export function createGridTileProviders() {
  const providers = new Map<string, WarGridTileProvider>();
  return {
    registerTileProvider(name: string, p: WarGridTileProvider) {
      if (!/\{z\}/.test(p.url) || !/\{x\}/.test(p.url) || !/\{y\}/.test(p.url))
        throw new Error('Tile url needs {z}, {x} and {y}');
      if (!p.attribution.trim()) throw new Error('Attribution is required');
      providers.set(name, p);
    },
    getTileUrl(
      name: string,
      z: number,
      x: number,
      y: number,
    ): string | undefined {
      const p = providers.get(name);
      if (!p || z > p.maxZoom || z < 0) return undefined;
      return p.url
        .replace('{z}', String(z))
        .replace('{x}', String(x))
        .replace('{y}', String(y));
    },
  };
}

/** Converts lat/lon to tile coordinates at a zoom level. */
export function gridLatLonToTile(
  lat: number,
  lon: number,
  zoom: number,
): { x: number; y: number } {
  const n = 2 ** zoom;
  const rad = (lat * Math.PI) / 180;
  return {
    x: Math.floor(((lon + 180) / 360) * n),
    y: Math.floor(
      ((1 - Math.log(Math.tan(rad) + 1 / Math.cos(rad)) / Math.PI) / 2) * n,
    ),
  };
}
