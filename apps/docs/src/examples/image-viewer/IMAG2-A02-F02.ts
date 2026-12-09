import { warImageViewerExample } from '../../lib/image-viewer-example.js';

export default warImageViewerExample(
  'IMAG2-A02-F02',
  'Zoom controls and levels',
  'Buttons step through the zoom levels you list.',
  {
    attributes: [
      ['zoom-levels', '1 2 4 8'],
      ['tools', 'zoom-out zoom-in fit actual'],
    ],
    setup: async ({ s, log, button }) => {
      button('Zoom', async () => {
        await s.updateComplete;
        log(`zoom ${s.zoom}`);
      });
    },
    code: "button('Zoom', async () => { await s.updateComplete; log(`zoom ${s.zoom}`); });",
  },
);
