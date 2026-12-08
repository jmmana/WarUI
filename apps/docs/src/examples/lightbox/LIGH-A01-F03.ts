import { warLightboxExample } from '../../lib/lightbox-example.js';

export default warLightboxExample(
  'LIGH-A01-F03',
  'Close controls and gestures',
  'The close button, Escape, a downward swipe and close() each close it.',
  {
    attributes: [
      ['mode', 'overlay'],
      ['close-on-swipe', true],
    ],
    setup: ({ s, button }) => {
      button('Open, then close() after 1 s', () => {
        s.open();
        setTimeout(() => s.close(), 1000);
      });
      button('Disable Escape', () => {
        s.closeOnEscape = false;
        s.open();
      });
    },
    code: "button('Open, then close() after 1 s', () => { s.open(); setTimeout(() => s.close(), 1000); });\nbutton('Disable Escape', () => { s.closeOnEscape = false; s.open(); });",
  },
);
