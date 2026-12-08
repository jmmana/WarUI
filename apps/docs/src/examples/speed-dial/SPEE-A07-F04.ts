import { warSpeedDialExample } from '../../lib/speed-dial-example.js';

export default warSpeedDialExample(
  'SPEE-A07-F04',
  'Runtime lang and dir mutation reactivity preserving open state & focus',
  'Changing lang or dir while open updates the dial.',
  {
    setup: ({ d, button }) => {
      d.closeOnOutsideClick = false;
      d.actions = [{ id: 'a', label: 'Items', icon: '≡', badge: 1234 }];
      d.openDial();
      button('Arabic, right to left', () => {
        d.lang = 'ar';
        d.dir = 'rtl';
        d.numberingSystem = 'arab';
      });
      button('English', () => {
        d.lang = 'en';
        d.dir = 'ltr';
        d.numberingSystem = 'latn';
      });
    },
    code: "d.closeOnOutsideClick = false;\nd.actions = [{ id: 'a', label: 'Items', icon: '≡', badge: 1234 }];\nd.openDial();\nbutton('Arabic, right to left', () => { d.lang = 'ar'; d.dir = 'rtl'; d.numberingSystem = 'arab'; });\nbutton('English', () => { d.lang = 'en'; d.dir = 'ltr'; d.numberingSystem = 'latn'; });",
  },
);
