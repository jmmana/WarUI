import { warLightboxExample } from '../../lib/lightbox-example.js';

export default warLightboxExample(
  'LIGH-A01-F11',
  'Fullscreen and expanded view',
  'The viewer expands to the window and can ask for full screen.',
  {
    setup: ({ s, button }) => {
      button('enterFullscreen()', () => {
        s.open();
        void s.enterFullscreen();
      });
      button('exitFullscreen()', () => void s.exitFullscreen());
    },
    code: "button('enterFullscreen()', () => { s.open(); void s.enterFullscreen(); });\nbutton('exitFullscreen()', () => void s.exitFullscreen());",
  },
);
