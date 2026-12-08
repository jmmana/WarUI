import { warLightboxExample } from '../../lib/lightbox-example.js';

export default warLightboxExample(
  'LIGH-A03-F07',
  'Slideshow autoplay',
  'The slideshow advances at the interval until paused.',
  {
    attributes: [
      ['mode', 'dock'],
      ['interval', '1200'],
      ['loop', true],
    ],
    setup: ({ s, button }) => {
      s.toolbarItems = ['play'];
      button('play()', () => {
        s.open();
        s.play();
      });
      button('pause()', () => s.pause());
    },
    code: "s.toolbarItems = ['play'];\nbutton('play()', () => { s.open(); s.play(); });\nbutton('pause()', () => s.pause());",
  },
);
