import { warImageViewerExample } from '../../lib/image-viewer-example.js';

export default warImageViewerExample(
  'IMAG2-A03-F02',
  'Thumbnail strip',
  'A thumbnail strip marks the current image.',
  {
    attributes: [['thumbnails', true]],
    setup: ({ s, button }) => {
      button('Toggle strip', () => {
        s.thumbnails = !s.thumbnails;
      });
    },
    code: "button('Toggle strip', () => { s.thumbnails = !s.thumbnails; });",
  },
);
