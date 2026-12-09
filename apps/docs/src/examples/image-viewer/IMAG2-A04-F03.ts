import { warImageViewerExample } from '../../lib/image-viewer-example.js';

export default warImageViewerExample(
  'IMAG2-A04-F03',
  'Fullscreen mode',
  'Full screen uses the browser feature.',
  {
    attributes: [['tools', 'previous next fullscreen']],
    setup: async ({ s, doc, log, button }) => {
      button('Full screen', async () => {
        await s.toggleFullscreen();
        log(doc.fullscreenElement ? 'full screen' : 'not available here');
      });
    },
    code: "button('Full screen', async () => { await s.toggleFullscreen(); log(doc.fullscreenElement ? 'full screen' : 'not available here'); });",
  },
);
