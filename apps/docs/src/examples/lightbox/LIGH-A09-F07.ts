import { warLightboxExample } from '../../lib/lightbox-example.js';

export default warLightboxExample(
  'LIGH-A09-F07',
  'Plural-aware messages',
  'Messages change form with the count.',
  {
    attributes: [
      ['mode', 'dock'],
      ['change-summary', true],
    ],
    setup: ({ s, log, button }) => {
      button('View one more', () => {
        if (!s.opened) s.open(0);
        s.next();
        log(s.describeChanges());
      });
      button('Spanish', () => {
        s.locale = 'es';
      });
    },
    code: "button('View one more', () => { if (!s.opened) s.open(0); s.next(); log(s.describeChanges()); });\nbutton('Spanish', () => { s.locale = 'es'; });",
  },
);
