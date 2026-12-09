import { warImageViewerExample } from '../../lib/image-viewer-example.js';

export default warImageViewerExample(
  'IMAG2-A08-F12',
  'Token export and strict style policies',
  'exportTokens() returns the theme as CSS text.',
  {
    setup: ({ s, log, button }) => {
      button('Export', () => log(s.exportTokens('.card').slice(0, 300)));
    },
    code: "button('Export', () => log(s.exportTokens('.card').slice(0, 300)));",
  },
);
