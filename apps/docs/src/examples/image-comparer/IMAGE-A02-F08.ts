import { warImageComparerExample } from '../../lib/image-comparer-example.js';
import {
  blocksPicture,
  sampleJpeg,
  tileUrl,
} from '../../lib/image-comparer-samples.js';

export default warImageComparerExample(
  'IMAGE-A02-F08',
  'Image orientation and metadata',
  'Phone photos stored sideways appear upright; metadata of each side is read from the file and can be shown or hidden.',
  {
    setup: async ({ s, doc, button, log }) => {
      s.beforeSrc = await sampleJpeg(doc, 'before', '#2a9d8f', {
        orientation: 6,
        make: 'Acme',
        model: 'X1',
      });
      s.afterSrc = await sampleJpeg(doc, 'after', '#e76f51', {
        orientation: 3,
        make: 'Acme',
        model: 'X2',
      });
      s.showMetadata = true;
      button('Respect orientation: on', () => {
        s.respectOrientation = !s.respectOrientation;
        log(`respectOrientation = ${s.respectOrientation}`);
      });
      button('Show metadata: on', () => (s.showMetadata = !s.showMetadata));
    },
    code: 's.respectOrientation = true; s.showMetadata = true;',
  },
);
