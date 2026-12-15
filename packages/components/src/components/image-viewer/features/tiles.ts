/**
 * ImageViewer tiled deep-zoom rendering and viewport tile cache.
 * Roadmap IDs: IMAG2-A06-F08.
 */
import { html, nothing } from 'lit';
import { styleMap } from 'lit/directives/style-map.js';
import {
  TileCache,
  levelFor,
  tileLevels,
  visibleTiles,
  type WarTile,
  type WarTileSource,
} from '../image-tools.js';
import type { WarImageViewer } from '../war-image-viewer.js';
import type { ImageViewerInternals } from './internals.js';

const caches = new WeakMap<WarImageViewer, TileCache<string>>();
const windows = new WeakMap<
  WarImageViewer,
  { level: number; tiles: WarTile[] }
>();

const cacheFor = (host: WarImageViewer) => {
  let cache = caches.get(host);
  if (!cache) {
    cache = new TileCache<string>(96);
    caches.set(host, cache);
  }
  return cache;
};

const internal = (host: WarImageViewer) =>
  host as unknown as ImageViewerInternals;

function computeTiles(
  host: WarImageViewer,
  source: WarTileSource,
): { level: number; tiles: WarTile[] } {
  const stage = host.renderRoot?.querySelector<HTMLElement>('.stage');
  const self = internal(host);
  const w = stage?.clientWidth || self.hostWidth || 600;
  const h = stage?.clientHeight || 288;
  const aspect = source.width / source.height;
  const shownW = Math.min(w, h * aspect);
  const shownH = shownW / aspect;
  const z = host.zoom;
  const win = {
    x0: Math.max(0, 0.5 + (-w / 2 - self.view.x) / (z * shownW)),
    x1: Math.min(1, 0.5 + (w / 2 - self.view.x) / (z * shownW)),
    y0: Math.max(0, 0.5 + (-h / 2 - self.view.y) / (z * shownH)),
    y1: Math.min(1, 0.5 + (h / 2 - self.view.y) / (z * shownH)),
  };
  const level = levelFor(source, shownW, z);
  const last = tileLevels(source) - 1;
  const wanted = [
    ...visibleTiles(source, last, { x0: 0, y0: 0, x1: 1, y1: 1 }),
    ...(level < last ? visibleTiles(source, level, win) : []),
  ];
  const cache = cacheFor(host);
  for (const tile of wanted) cache.set(tile.url, tile.url);
  const next = { level, tiles: wanted.slice(0, 96) };
  const prev = windows.get(host);
  if (prev?.level !== level) {
    windows.set(host, next);
    self.speak(
      self.text('viewerTileLevel', {
        zoom: z.toFixed(1),
        level: last - level + 1,
      }),
      'minimal',
    );
  } else {
    windows.set(host, next);
  }
  return next;
}

export function render(host: WarImageViewer) {
  const source: WarTileSource | null = host.tiles;
  if (!source) return nothing;
  const self = internal(host);
  const w = computeTiles(host, source);
  return html`<div
    class="tiles"
    part="tiles"
    role="img"
    aria-label=${self.current?.alt ?? host.label ?? ''}
    style=${styleMap({
      aspectRatio: `${source.width} / ${source.height}`,
      position: 'relative',
      inlineSize: '100%',
      maxBlockSize: '100%',
      margin: 'auto',
    })}
  >
    ${w.tiles.map(
      (tile) =>
        html`<img
          data-level=${tile.level}
          alt=""
          draggable="false"
          src=${tile.url}
          style=${styleMap({
            position: 'absolute',
            left: `${tile.left * 100}%`,
            top: `${tile.top * 100}%`,
            width: `${tile.w * 100}%`,
            height: `${tile.h * 100}%`,
            imageRendering: host.rendering,
          })}
        />`,
    )}
  </div>`;
}
