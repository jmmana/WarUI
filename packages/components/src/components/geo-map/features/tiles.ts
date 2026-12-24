/* Raster tiles from the URL template of the application. */
import { svg, type SVGTemplateResult } from 'lit';
import { listTiles } from '@warlockcode/warui-core/geo/tiles';
import type { GeoMapHost } from '../geo-map-host.js';

/** The tiles under the shown area, in base pixels. */
export function render(host: GeoMapHost): SVGTemplateResult[] {
  const fit = host.getFit();
  const { width, height } = host.getSize();
  const tiles = listTiles({
    template: host.tileUrl,
    // The model works in world units; tiles need projected units to pixels.
    fit: { scale: host.model.unit * fit.scale, dx: fit.dx, dy: fit.dy },
    view: host.view,
    width,
    height,
    central: host.model.central,
    maxLevel: 19,
  });
  // data-annotation: left out of exports, which carry no remote content.
  return tiles.map(
    (tile) => svg`<image class="tile" part="tile" data-annotation
      href=${tile.url} x=${tile.x} y=${tile.y}
      width=${tile.size} height=${tile.size} preserveAspectRatio="none"
      referrerpolicy="strict-origin-when-cross-origin"></image>`,
  );
}
