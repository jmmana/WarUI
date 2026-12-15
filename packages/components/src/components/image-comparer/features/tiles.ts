/**
 * ImageComparer dual tiled deep-zoom layers with shared zoom/pan.
 * Roadmap IDs: IMAGE-A02-F09.
 */
import { html, nothing } from 'lit';
import { styleMap } from 'lit/directives/style-map.js';
import {
  TileCache,
  coverTiles,
  type WarTileSource,
} from '../image-tools.js';
import type { WarImageComparer } from '../war-image-comparer.js';
import type { ImageComparerInternals } from './internals.js';

const caches = new WeakMap<WarImageComparer, TileCache<string>>();
const cacheFor = (host: WarImageComparer) => {
  let cache = caches.get(host);
  if (!cache) {
    cache = new TileCache<string>(64);
    caches.set(host, cache);
  }
  return cache;
};

const internal = (host: WarImageComparer) =>
  host as unknown as ImageComparerInternals;

export function render(host: WarImageComparer, slot?: string) {
  const side = slot === 'before' ? 'before' : slot === 'after' ? 'after' : null;
  if (!side) return nothing;
  const source: WarTileSource | null =
    side === 'before' ? host.beforeTiles : host.afterTiles;
  if (!source) return nothing;
  const self = internal(host);
  const stage = host.renderRoot?.querySelector<HTMLElement>('.stage');
  const box = {
    width: stage?.clientWidth || 600,
    height: stage?.clientHeight || 375,
  };
  const v = self.view;
  const w = coverTiles(source, box, v.zoom, { x: v.x, y: v.y });
  const cache = cacheFor(host);
  for (const tile of w.tiles) cache.set(tile.url, tile.url);
  const second = side === 'after';
  return html`<div
    class="tiles"
    part="tiles-${side}"
    role="img"
    aria-label=${self.name(side)}
    style=${styleMap({
      position: 'absolute',
      inset: '0',
      margin: 'auto',
      aspectRatio: `${source.width} / ${source.height}`,
      maxInlineSize: '100%',
      maxBlockSize: '100%',
      transform: `translate(${v.x + (second ? host.offsetX : 0)}px, ${v.y + (second ? host.offsetY : 0)}px) scale(${v.zoom * (second ? host.scale : 1)})`,
    })}
  >
    ${w.tiles.map(
      (t) =>
        html`<img
          class="tile"
          alt=""
          draggable="false"
          data-level=${t.level}
          src=${t.url}
          style=${styleMap({
            left: `${t.left * 100}%`,
            top: `${t.top * 100}%`,
            width: `${t.w * 100}%`,
            height: `${t.h * 100}%`,
          })}
        />`,
    )}
  </div>`;
}
