import { warSpeedDialExample } from '../../lib/speed-dial-example.js';

export default warSpeedDialExample(
  'SPEE-A07-F06',
  'Locale-aware badge numbers (Intl.NumberFormat) on action badges',
  'Badge counts are formatted for the locale.',
  {
    setup: ({ d, button }) => {
      d.actions = [{ id: 'a', label: 'Inbox', icon: '✉', badge: 1234 }];
      d.badgeMax = 999;
      d.openDial();
      d.closeOnOutsideClick = false;
      for (const lang of ['en', 'de', 'ar-EG'])
        button(lang, () => {
          d.lang = lang;
        });
    },
    code: "d.actions = [{ id: 'a', label: 'Inbox', icon: '✉', badge: 1234 }];\nd.badgeMax = 999;\nd.openDial();\nd.closeOnOutsideClick = false;\nfor (const lang of ['en', 'de', 'ar-EG'])\n  button(lang, () => { d.lang = lang; });",
  },
);
