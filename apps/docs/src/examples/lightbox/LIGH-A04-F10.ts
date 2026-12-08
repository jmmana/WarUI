import { warLightboxExample } from '../../lib/lightbox-example.js';

export default warLightboxExample(
  'LIGH-A04-F10',
  'Pixel and colour inspection',
  'Hovering reports the pixel coordinates and colour.',
  {
    attributes: [
      ['mode', 'dock'],
      ['inspector', true],
    ],
    setup: ({ s, log, button }) => {
      button('Read pixel 560, 170', () => {
        s.open();
        setTimeout(() => log(s.pixelAt(560, 170)), 300);
      });
    },
    code: "button('Read pixel 560, 170', () => { s.open(); setTimeout(() => log(s.pixelAt(560, 170)), 300); });",
  },
);
