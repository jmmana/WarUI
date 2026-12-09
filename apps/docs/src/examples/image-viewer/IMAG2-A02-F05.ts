import { warImageViewerExample } from '../../lib/image-viewer-example.js';

export default warImageViewerExample(
  'IMAG2-A02-F05',
  'Rotation in steps and free',
  'Rotate in quarter turns or by any angle.',
  {
    setup: ({ s, button }) => {
      button('90 degrees', () => s.rotate());
      button('Free 7 degrees', () => s.rotate(7));
      button('Reset', () => s.reset());
    },
    code: "button('90 degrees', () => s.rotate());\nbutton('Free 7 degrees', () => s.rotate(7));\nbutton('Reset', () => s.reset());",
  },
);
