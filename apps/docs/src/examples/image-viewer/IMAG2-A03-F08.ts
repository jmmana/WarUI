import { warImageViewerExample } from '../../lib/image-viewer-example.js';

export default warImageViewerExample(
  'IMAG2-A03-F08',
  'Groups and albums',
  'album shows one group of the set.',
  {
    setup: async ({ s, log, button }) => {
      button('Coast', () => {
        s.album = 'Coast';
      });
      button('Inland', () => {
        s.album = 'Inland';
      });
      button('none', () => {
        s.album = '';
      });
      button('Count', async () => {
        await s.updateComplete;
        log(`${s.shown.length} images`);
      });
    },
    code: "button('Coast', () => { s.album = 'Coast'; });\nbutton('Inland', () => { s.album = 'Inland'; });\nbutton('none', () => { s.album = ''; });\nbutton('Count', async () => { await s.updateComplete; log(`${s.shown.length} images`); });",
  },
);
