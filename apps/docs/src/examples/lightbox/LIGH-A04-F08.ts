import { warLightboxExample } from '../../lib/lightbox-example.js';

export default warLightboxExample(
  'LIGH-A04-F08',
  'Gesture conflict handling',
  'The log shows whether a drag became a pan, a swipe, a close or nothing.',
  {
    attributes: [
      ['mode', 'dock'],
      ['close-on-swipe', true],
    ],
    setup: ({ s, log, button }) => {
      s.addEventListener('war-gesture', (event) =>
        log((event as CustomEvent).detail),
      );
      button('Only swipe', () => {
        s.gestures = ['swipe'];
      });
      button('All gestures', () => {
        s.gestures = null;
      });
    },
    code: "s.addEventListener('war-gesture', (event) => log((event as CustomEvent).detail));\nbutton('Only swipe', () => { s.gestures = ['swipe']; });\nbutton('All gestures', () => { s.gestures = null; });",
  },
);
