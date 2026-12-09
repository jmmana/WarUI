import { warImageViewerExample } from '../../lib/image-viewer-example.js';

export default warImageViewerExample(
  'IMAG2-A03-F03',
  'Grid and contact sheet',
  'A contact sheet shows the whole set; choosing one opens it.',
  {
    attributes: [['grid', true]],
    setup: ({ s, button }) => {
      button('Toggle grid', () => {
        s.grid = !s.grid;
      });
    },
    code: "button('Toggle grid', () => { s.grid = !s.grid; });",
  },
);
