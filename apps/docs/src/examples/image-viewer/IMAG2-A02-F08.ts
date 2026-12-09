import { warImageViewerExample } from '../../lib/image-viewer-example.js';

export default warImageViewerExample(
  'IMAG2-A02-F08',
  'Zoom to region and focal points',
  'zoomTo centres a point of the image at a chosen zoom.',
  {
    setup: ({ s, button }) => {
      button('The sun', () => s.zoomTo(0.78, 0.22, 4));
      button('The name', () => s.zoomTo(0.1, 0.1, 5));
      button('Whole image', () => s.reset());
    },
    code: "button('The sun', () => s.zoomTo(0.78, 0.22, 4));\nbutton('The name', () => s.zoomTo(0.1, 0.1, 5));\nbutton('Whole image', () => s.reset());",
  },
);
