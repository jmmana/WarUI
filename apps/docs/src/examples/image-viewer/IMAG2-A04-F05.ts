import { warImageViewerExample } from '../../lib/image-viewer-example.js';

export default warImageViewerExample(
  'IMAG2-A04-F05',
  'Print support',
  'Print opens a page with the image and its caption.',
  {
    attributes: [['tools', 'previous next print']],
    setup: ({ s, button }) => {
      button('Print this image', () => s.print());
    },
    code: "button('Print this image', () => s.print());",
  },
);
