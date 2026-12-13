import { warImageComparerExample } from '../../lib/image-comparer-example.js';
import {
  blocksPicture,
  sampleJpeg,
  tileUrl,
} from '../../lib/image-comparer-samples.js';

export default warImageComparerExample(
  'IMAGE-A02-F09',
  'Large and tiled images',
  'Both sides are 16384 by 8192 tiled pictures: the divider and the zoom are shared, only the tiles in view load, and the tile list is capped.',
  {
    setup: ({ s, button, log }) => {
      const source = (hue: number) => ({
        width: 16384,
        height: 8192,
        tileSize: 256,
        url: (level: number, x: number, y: number) =>
          tileUrl(level, x + hue, y),
      });
      s.beforeSrc = 'tiles-before';
      s.afterSrc = 'tiles-after';
      s.beforeTiles = source(0);
      s.afterTiles = source(5);
      s.maxZoom = 64;
      const report = () =>
        setTimeout(() => {
          const count = (side: string) =>
            s.shadowRoot!.querySelectorAll(`[part="tiles-${side}"] img`).length;
          log(`before ${count('before')} tiles, after ${count('after')} tiles`);
        }, 200);
      for (const z of [1, 8, 32])
        button(`Zoom ${z}x`, () => {
          s.setView({ zoom: z, x: 0, y: 0 });
          report();
        });
    },
    code: 's.beforeTiles = { width: 16384, height: 8192, tileSize: 256, url: (level, x, y) => `/before/${level}/${x}/${y}.jpg` };\ns.afterTiles = { ...s.beforeTiles, url: (level, x, y) => `/after/${level}/${x}/${y}.jpg` };',
  },
);
