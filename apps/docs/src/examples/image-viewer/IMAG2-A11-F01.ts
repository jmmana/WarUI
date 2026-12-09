import { warImageViewerExample } from '../../lib/image-viewer-example.js';

export default warImageViewerExample(
  'IMAG2-A11-F01',
  'Rendering cost and frame budget',
  'getDiagnostics() reports the time of the last render against a budget.',
  {
    setup: async ({ s, log, button }) => {
      button('Next image', async () => {
        s.loop = true;
        s.next();
        await s.updateComplete;
        log(JSON.stringify(s.getDiagnostics()));
      });
    },
    code: "button('Next image', async () => { s.loop = true; s.next(); await s.updateComplete; log(JSON.stringify(s.getDiagnostics())); });",
  },
);
