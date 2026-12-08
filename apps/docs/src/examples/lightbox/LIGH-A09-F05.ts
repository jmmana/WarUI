import { warLightboxExample } from '../../lib/lightbox-example.js';

export default warLightboxExample(
  'LIGH-A09-F05',
  'Bidirectional text',
  'Mixed-direction captions keep a stable order.',
  {
    attributes: [
      ['mode', 'dock'],
      ['bidi', 'isolate'],
    ],
    setup: ({ s, button }) => {
      s.items = [
        {
          ...s.items[0],
          title: 'صورة IMG_2041 (3)',
          caption: 'דוח 2026 — final.jpg',
        },
      ];
      button('Toggle direction', () => {
        s.dir = s.dir === 'rtl' ? 'ltr' : 'rtl';
        s.requestUpdate();
        s.open();
      });
    },
    code: "s.items = [{ ...s.items[0], title: 'صورة IMG_2041 (3)', caption: 'דוח 2026 — final.jpg' }];\nbutton('Toggle direction', () => { s.dir = s.dir === 'rtl' ? 'ltr' : 'rtl'; s.requestUpdate(); s.open(); });",
  },
);
