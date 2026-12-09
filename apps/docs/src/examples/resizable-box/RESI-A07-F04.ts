import { warResizableBoxExample } from '../../lib/resizable-box-example.js';

export default warResizableBoxExample(
  'RESI-A07-F04',
  'Locale-aware dimension formatting (`Intl.NumberFormat`)',
  'Formats numeric dimension readouts or announcements cleanly using `Intl.',
  {
    attributes: [
      ['show-size-badge', 'always'],
      ['width', '1234'],
      ['height', '600'],
      ['min-width', '100'],
    ],
    setup: async (demo) => {
      const { s, log, button } = demo;
      button('en-US', async () => {
        s.locale = 'en-US';
        await s.updateComplete;
        log(s.format(1234));
      });
      button('de-DE', async () => {
        s.locale = 'de-DE';
        await s.updateComplete;
        log(s.format(1234));
      });
      button('Arabic digits', async () => {
        s.locale = 'ar-EG';
        await s.updateComplete;
        log(s.format(1234));
      });
    },
    code: "button('en-US', async () => { s.locale = 'en-US'; await s.updateComplete; log(s.format(1234)); });\nbutton('de-DE', async () => { s.locale = 'de-DE'; await s.updateComplete; log(s.format(1234)); });\nbutton('Arabic digits', async () => { s.locale = 'ar-EG'; await s.updateComplete; log(s.format(1234)); });",
  },
);
