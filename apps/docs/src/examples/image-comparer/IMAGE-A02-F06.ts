import { warImageComparerExample } from '../../lib/image-comparer-example.js';
import {
  blocksPicture,
  sampleJpeg,
  tileUrl,
} from '../../lib/image-comparer-samples.js';

export default warImageComparerExample(
  'IMAGE-A02-F06',
  'Placeholders and progressive loading',
  'A colour placeholder holds each side while its image loads, then fades out; the stage never changes size.',
  {
    setup: ({ s, button, log }) => {
      s.placeholder = '#9aa5b1';
      s.addEventListener('war-load', (e) =>
        log(`loaded ${(e as CustomEvent<{ side: string }>).detail.side}`),
      );
      const reload = (delay: number) => {
        s.beforeSrc = '';
        s.afterSrc = '';
        log(`loading… (simulated ${delay} ms network)`);
        setTimeout(
          () =>
            (s.beforeSrc = blocksPicture({
              tone: Math.floor(Math.random() * 5),
            })),
          delay,
        );
        setTimeout(
          () =>
            (s.afterSrc = blocksPicture({
              moveBlock: true,
              tone: Math.floor(Math.random() * 5),
            })),
          delay * 1.6,
        );
      };
      button('Load fast', () => reload(300));
      button('Load slow', () => reload(2000));
      button('Loading state', () => log(s.loadState));
      reload(1500);
    },
    code: "s.placeholder = '#9aa5b1';\ns.addEventListener('war-load', (e) => console.log(e.detail.side, s.loadState));",
  },
);
