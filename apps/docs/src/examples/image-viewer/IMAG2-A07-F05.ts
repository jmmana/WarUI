import { warImageViewerExample } from '../../lib/image-viewer-example.js';

export default warImageViewerExample(
  'IMAG2-A07-F05',
  'Data as text alternative',
  'The content of the viewer is also available as a list of text.',
  {
    attributes: [['text-alternative', 'visible']],
    setup: async ({ s, log, button }) => {
      button('Next image', () => {
        s.loop = true;
        s.next();
      });
      button('Describe', async () => {
        await s.updateComplete;
        log(s.describe());
      });
    },
    code: "button('Next image', () => { s.loop = true; s.next(); });\nbutton('Describe', async () => { await s.updateComplete; log(s.describe()); });",
  },
);
