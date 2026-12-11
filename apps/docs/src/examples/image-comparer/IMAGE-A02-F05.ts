import { warImageComparerExample } from '../../lib/image-comparer-example.js';
import {
  blocksPicture,
  sampleJpeg,
  tileUrl,
} from '../../lib/image-comparer-samples.js';

export default warImageComparerExample(
  'IMAGE-A02-F05',
  'Automatic alignment',
  'Two shots of the same scene, one shifted and enlarged: auto-align finds the offset and scale, reports a confidence, and can be undone.',
  {
    setup: ({ s, button, log }) => {
      s.beforeSrc = blocksPicture();
      s.afterSrc = blocksPicture({ shiftX: 6, scale: 1.08 });
      s.mode = 'difference';
      button('Auto align', async () => {
        const found = await s.autoAlign();
        log(
          found
            ? `shift ${found.dx}, ${found.dy}, scale ${found.scale}, confidence ${Math.round(found.confidence * 100)}%`
            : 'could not align',
        );
      });
      button('Undo', () => s.undoAlign());
    },
    code: 'const found = await s.autoAlign(); // { dx, dy, scale, confidence }\ns.undoAlign();',
  },
);
