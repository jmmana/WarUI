import { warImageComparerExample } from '../../lib/image-comparer-example.js';
import {
  blocksPicture,
  sampleJpeg,
  tileUrl,
} from '../../lib/image-comparer-samples.js';

export default warImageComparerExample(
  'IMAGE-A10-F07',
  'Server-side rendering and hydration',
  'Server markup with two plain img elements works without scripts; after hydration the comparer shows the same two pictures.',
  {
    setup: ({ s, doc, log, button }) => {
      const host = doc.createElement('div');
      host.innerHTML = `<war-image-comparer label="Rendered on the server"><img src="${blocksPicture()}" alt="Before"><img src="${blocksPicture({ moveBlock: true })}" alt="After"></war-image-comparer>`;
      s.replaceWith(host);
      const comparer = host.firstElementChild as typeof s;
      void comparer.updateComplete.then(() =>
        log(
          `hydrated: before "${comparer.beforeLabel}", after "${comparer.afterLabel}"`,
        ),
      );
      button('Check hydration', () =>
        log(
          `shadow root: ${comparer.shadowRoot !== null}, position ${comparer.position}`,
        ),
      );
    },
    code: '<war-image-comparer><img src="before.jpg" alt="Before"><img src="after.jpg" alt="After"></war-image-comparer>',
  },
);
