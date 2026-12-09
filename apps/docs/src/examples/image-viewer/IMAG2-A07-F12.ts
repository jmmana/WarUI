import { warImageViewerExample } from '../../lib/image-viewer-example.js';

export default warImageViewerExample(
  'IMAG2-A07-F12',
  'Descriptions of change over time',
  'describeChanges() says what changed since the previous step.',
  {
    setup: async ({ s, log, button }) => {
      button('Next image', async () => {
        s.loop = true;
        s.next();
        await s.updateComplete;
        log(s.describeChanges());
      });
    },
    code: "button('Next image', async () => { s.loop = true; s.next(); await s.updateComplete; log(s.describeChanges()); });",
  },
);
