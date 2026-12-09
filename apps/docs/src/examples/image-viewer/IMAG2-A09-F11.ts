import { warImageViewerExample } from '../../lib/image-viewer-example.js';

export default warImageViewerExample(
  'IMAG2-A09-F11',
  'Pseudo-locale and layout testing',
  'pseudo-locale lengthens and accents built-in text.',
  {
    attributes: [['pseudo-locale', true]],
    setup: async ({ s, log, button }) => {
      button('Read', async () => {
        await s.updateComplete;
        log(s.text('viewerNext'));
      });
      button('Off', () => {
        s.pseudoLocale = false;
      });
    },
    code: "button('Read', async () => { await s.updateComplete; log(s.text('viewerNext')); });\nbutton('Off', () => { s.pseudoLocale = false; });",
  },
);
