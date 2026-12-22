/** The tiles that cover the view; only the tiles feature needs them. */
import { type WarTileSource, tileLevels, levelFor, type WarTile, visibleTiles } from './image-tools.js';

/** Tiles and level that cover the stage at a zoom and pan. The same call serves both sides, so zoom stays linked. */
export function getCoverTiles(
  source: WarTileSource,
  stage: { width: number; height: number },
  zoom: number,
  pan: { x: number; y: number },
  limit = 96,
): { level: number; tiles: WarTile[] } {
  const aspect = source.width / source.height;
  const shownW = Math.min(stage.width, stage.height * aspect);
  const shownH = shownW / aspect;
  const win = {
    x0: Math.max(0, 0.5 + (-stage.width / 2 - pan.x) / (zoom * shownW)),
    x1: Math.min(1, 0.5 + (stage.width / 2 - pan.x) / (zoom * shownW)),
    y0: Math.max(0, 0.5 + (-stage.height / 2 - pan.y) / (zoom * shownH)),
    y1: Math.min(1, 0.5 + (stage.height / 2 - pan.y) / (zoom * shownH)),
  };
  const level = levelFor(source, shownW, zoom);
  const last = tileLevels(source) - 1;
  const tiles = [
    ...visibleTiles(source, last, { x0: 0, y0: 0, x1: 1, y1: 1 }),
    ...(level < last ? visibleTiles(source, level, win) : []),
  ].slice(0, limit);
  return { level, tiles };
}
