import { warImageViewerExample } from '../../lib/image-viewer-example.js';

export default warImageViewerExample(
  'IMAG2-A01-F06',
  'Frame, border and shadow',
  'framed adds a border and shadow.',
  {
    attributes: [['framed', true]],
    setup: ({ s, button }) => {
      button('Toggle frame', () => {
        s.framed = !s.framed;
      });
    },
    code: "button('Toggle frame', () => { s.framed = !s.framed; });",
  },
);
