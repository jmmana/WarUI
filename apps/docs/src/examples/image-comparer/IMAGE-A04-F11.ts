import { warImageComparerExample } from '../../lib/image-comparer-example.js';
import {
  blocksPicture,
  sampleJpeg,
  tileUrl,
} from '../../lib/image-comparer-samples.js';

export default warImageComparerExample(
  'IMAGE-A04-F11',
  'Histogram and colour sampling',
  'Brightness histograms of both images, and the colour of both under the pointer with a copy button.',
  {
    setup: ({ s }) => {
      s.beforeSrc = blocksPicture();
      s.afterSrc = blocksPicture({ tone: 25 });
      s.showHistogram = true;
      s.sampleColor = true;
      s.dragMode = 'click';
    },
    code: "s.showHistogram = true; s.sampleColor = true;\nconst bins = await s.histogramOf('after');\nconst colors = await s.sampleAt(0.5, 0.5);",
  },
);
