import { warImageViewerExample } from '../../lib/image-viewer-example.js';

export default warImageViewerExample(
  'IMAG2-A05-F04',
  'Reordering images',
  'Move images to a new order and hear about it.',
  {
    attributes: [['thumbnails', true]],
    setup: ({ s, log, button }) => {
      button('Move current to the end', () => {
        s.move(s.index, s.items.length - 1);
        log(s.items.map((i) => i.alt).join());
      });
    },
    code: "button('Move current to the end', () => { s.move(s.index, s.items.length - 1); log(s.items.map((i) => i.alt).join()); });",
  },
);
