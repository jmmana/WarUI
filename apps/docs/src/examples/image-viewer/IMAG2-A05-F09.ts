import { warImageViewerExample } from '../../lib/image-viewer-example.js';

export default warImageViewerExample(
  'IMAG2-A05-F09',
  'Cover image and thumbnails',
  'Each image may bring a small thumbnail; the first is the cover.',
  {
    attributes: [['thumbnails', true]],
    setup: ({ s, log, button }) => {
      s.items = s.items.map((item) => ({ ...item, thumb: item.src }));
      button('Make current the cover', () => {
        s.move(s.index, 0);
        s.go(0);
        log(`cover: ${s.items[0]!.alt}`);
      });
    },
    code: "s.items = s.items.map((item) => ({ ...item, thumb: item.src }));\nbutton('Make current the cover', () => { s.move(s.index, 0); s.go(0); log(`cover: ${s.items[0]!.alt}`); });",
  },
);
