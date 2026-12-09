import { warImageViewerExample } from '../../lib/image-viewer-example.js';
import { patternPicture } from '../../lib/image-viewer-samples.js';

export default warImageViewerExample(
  'IMAG2-A05-F10',
  'Duplicate and similar image detection',
  'Finds exact and near duplicates in the browser and groups them; the threshold is adjustable.',
  {
    setup: ({ s, button, log }) => {
      s.items = [
        { src: patternPicture('stripes'), alt: 'Stripes' },
        { src: patternPicture('stripes'), alt: 'Stripes copy' },
        { src: patternPicture('stripes', 6), alt: 'Stripes brighter' },
        { src: patternPicture('checker'), alt: 'Checker' },
        { src: patternPicture('diagonal'), alt: 'Diagonal' },
      ];
      s.addEventListener('war-progress', (e) => {
        const d = (e as CustomEvent<{ done: number; total: number }>).detail;
        log(`progress ${d.done}/${d.total}`);
      });
      for (const t of [1, 0.9, 0.7])
        button(`Find duplicates (${t * 100}% alike)`, async () => {
          const groups = await s.findDuplicates({ threshold: t, step: 2 });
          log(
            `${groups.length} group(s): ${groups.map((g) => g.length).join(', ')}`,
          );
        });
    },
    code: 'const groups = await s.findDuplicates({ threshold: 0.9, step: 2 });',
  },
);
