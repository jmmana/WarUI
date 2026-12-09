import { warImageViewerExample } from '../../lib/image-viewer-example.js';

export default warImageViewerExample(
  'IMAG2-A02-F06',
  'Flip horizontal and vertical',
  'Flip horizontally or vertically.',
  {
    setup: ({ s, button }) => {
      button('Flip horizontal', () => s.flip('x'));
      button('Flip vertical', () => s.flip('y'));
    },
    code: "button('Flip horizontal', () => s.flip('x'));\nbutton('Flip vertical', () => s.flip('y'));",
  },
);
