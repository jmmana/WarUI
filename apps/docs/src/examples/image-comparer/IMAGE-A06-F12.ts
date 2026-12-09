import { warImageComparerExample } from '../../lib/image-comparer-example.js';
import {
  blocksPicture,
  sampleJpeg,
  tileUrl,
} from '../../lib/image-comparer-samples.js';

export default warImageComparerExample(
  'IMAGE-A06-F12',
  'Server-side comparison and diff reports',
  'A difference image and a score made by a pipeline are shown with the same highlighting; the local comparison stays available.',
  {
    setup: ({ s, button, log }) => {
      const before = blocksPicture();
      const after = blocksPicture({ moveBlock: true, extra: true });
      s.beforeSrc = before;
      s.afterSrc = after;
      const diff = `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="320" height="200"><rect width="320" height="200" fill="#000"/><rect x="180" y="140" width="80" height="60" fill="#f33"/><rect x="200" y="40" width="80" height="60" fill="#f33"/></svg>')}`;
      button('Server diff', () => {
        s.mode = 'difference';
        s.diffSource = { image: diff, score: 96.2 };
        log('server diff image and score 96.2%');
      });
      button('Local diff', async () => {
        s.diffSource = null;
        s.mode = 'difference';
        const result = await s.compare();
        log(
          result
            ? `local score ${result.score}%, ${result.regions.length} regions`
            : 'failed',
        );
      });
    },
    code: "s.diffSource = { image: '/diffs/42.png', score: 96.2 };\nawait s.compare(); // the local diff still works",
  },
);
