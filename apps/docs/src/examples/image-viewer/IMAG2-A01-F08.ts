import { warImageViewerExample } from '../../lib/image-viewer-example.js';

export default warImageViewerExample(
  'IMAG2-A01-F08',
  'Dominant colour and ambient background',
  'ambient fills the letterbox with a blurred copy of the picture.',
  {
    attributes: [['ambient', true]],
    setup: ({ s, button }) => {
      button('Toggle', () => {
        s.ambient = !s.ambient;
      });
      button('Next', () => s.next());
    },
    code: "button('Toggle', () => { s.ambient = !s.ambient; });\nbutton('Next', () => s.next());",
  },
);
