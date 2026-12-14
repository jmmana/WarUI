import { warImageComparerExample } from '../../lib/image-comparer-example.js';
import {
  blocksPicture,
  sampleJpeg,
  tileUrl,
} from '../../lib/image-comparer-samples.js';

export default warImageComparerExample(
  'IMAGE-A06-F11',
  'Integration with galleries and lightboxes',
  'Thumbnails of a product gallery open the comparer in a lightbox; Escape closes it and focus returns to the thumbnail.',
  {
    setup: ({ s, stage, doc, log }) => {
      s.lightbox = true;
      const grid = doc.createElement('div');
      grid.style.cssText = 'display:flex;gap:.5rem';
      const pairs = [
        {
          name: 'Chair',
          before: blocksPicture(),
          after: blocksPicture({ tone: 15 }),
        },
        {
          name: 'Table',
          before: blocksPicture({ extra: true }),
          after: blocksPicture({ drop: true }),
        },
        {
          name: 'Lamp',
          before: blocksPicture({ moveBlock: true }),
          after: blocksPicture(),
        },
      ];
      for (const pair of pairs) {
        const b = doc.createElement('button');
        b.type = 'button';
        b.textContent = `Compare ${pair.name}`;
        b.addEventListener('click', () => {
          s.beforeSrc = pair.before;
          s.afterSrc = pair.after;
          s.label = pair.name;
          s.openLightbox();
        });
        grid.append(b);
      }
      stage.prepend(grid);
      s.addEventListener('war-open', () => log('opened'));
      s.addEventListener('war-close', () =>
        log(`closed, focus on "${doc.activeElement?.textContent}"`),
      );
    },
    code: 's.lightbox = true; s.openLightbox(); // Escape or s.closeLightbox() returns focus',
  },
);
