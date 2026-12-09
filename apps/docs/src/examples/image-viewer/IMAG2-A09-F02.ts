import { warImageViewerExample } from '../../lib/image-viewer-example.js';

export default warImageViewerExample(
  'IMAG2-A09-F02',
  'Translatable strings',
  'Every built-in text can be replaced; Spanish ships built in.',
  {
    setup: async ({ s, log, button }) => {
      button('Spanish', () => {
        s.locale = 'es';
      });
      button('Own wording', () => {
        s.messages = { viewerNext: 'My own words' };
      });
      button('Read a message', async () => {
        await s.updateComplete;
        log(s.text('viewerNext'));
      });
    },
    code: "button('Spanish', () => { s.locale = 'es'; });\nbutton('Own wording', () => { s.messages = { viewerNext: 'My own words' }; });\nbutton('Read a message', async () => { await s.updateComplete; log(s.text('viewerNext')); });",
  },
);
