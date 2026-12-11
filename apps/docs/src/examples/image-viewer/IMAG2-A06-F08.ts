import { warImageViewerExample } from '../../lib/image-viewer-example.js';
import { picture } from '../../lib/sample-pictures.js';
import { sampleJpeg, gigapixelSource } from '../../lib/image-viewer-samples.js';

export default warImageViewerExample(
  'IMAG2-A06-F08',
  'Tiled and gigapixel images',
  'A 16384 by 8192 picture made of tiles: only the tiles in view are loaded, sharper levels appear as you zoom, and the tile list is capped.',
  {
    setup: ({ s, button, log }) => {
      s.tiles = gigapixelSource;
      s.maxZoom = 64;
      s.items = [{ src: 'tiles', alt: 'Gigapixel painting' }];
      const report = () =>
        setTimeout(() => {
          const imgs = [
            ...s.shadowRoot!.querySelectorAll<HTMLImageElement>('.tiles img'),
          ];
          log(
            `${imgs.length} tiles, levels ${[...new Set(imgs.map((i) => i.dataset['level']))].join(', ')}`,
          );
        }, 150);
      for (const z of [1, 8, 32])
        button(`Zoom ${z}x`, () => {
          s.setView({ zoom: z, x: 0, y: 0 });
          report();
        });
    },
    code: 's.tiles = { width: 16384, height: 8192, tileSize: 256, url: (level, x, y) => `/tiles/${level}/${x}/${y}.jpg` };',
  },
);
