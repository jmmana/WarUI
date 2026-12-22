import type { GeoFit, GeoView } from './view.js';

/** One raster tile and where it is drawn, in base pixels. */
export interface GeoTile {
  url: string;
  x: number;
  y: number;
  size: number;
}

export interface GeoTileRequest {
  /** URL with `{z}`, `{x}` and `{y}`. */
  template: string;
  fit: GeoFit;
  view: GeoView;
  width: number;
  height: number;
  central: number;
  maxLevel: number;
}

/** The XYZ tiles that cover the shown part of a Mercator map. */
export function listTiles(request: GeoTileRequest): GeoTile[] {
  const { fit, view, width, height, central } = request;
  const turn = 2 * Math.PI * fit.scale;
  const level = Math.max(
    0,
    Math.min(
      request.maxLevel,
      Math.ceil(Math.log2((turn * view.k) / 256) - 0.3),
    ),
  );
  const count = 2 ** level;
  const size = turn / count;
  // Base pixel of longitude -180 and of the top of the square world.
  const left = fit.dx - turn / 2 - (central / 360) * turn;
  const top = fit.dy - turn / 2;
  const range = (from: number, to: number, origin: number) => {
    const start = Math.floor((from - origin) / size);
    const end = Math.min(start + 40, Math.floor((to - origin) / size));
    return Array.from({ length: end - start + 1 }, (_, i) => start + i);
  };
  const columns = range(-view.x / view.k, (width - view.x) / view.k, left);
  const rows = range(-view.y / view.k, (height - view.y) / view.k, top);
  return rows
    .filter((y) => y >= 0 && y < count)
    .flatMap((y) =>
      columns.map((x) => ({
        url: request.template
          .replaceAll('{z}', String(level))
          .replaceAll('{x}', String(((x % count) + count) % count))
          .replaceAll('{y}', String(y)),
        x: left + x * size,
        y: top + y * size,
        size,
      })),
    );
}
