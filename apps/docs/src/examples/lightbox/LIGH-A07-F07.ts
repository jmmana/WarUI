import { warLightboxExample } from '../../lib/lightbox-example.js';

export default warLightboxExample(
  'LIGH-A07-F07',
  'Pointer-free alternatives',
  'Buttons cover swipe, zoom, rotate and pan.',
  {
    attributes: [
      ['mode', 'dock'],
      ['keyboard-alternatives', true],
    ],
    setup: ({ s }) => {
      s.toolbarItems = ['zoom', 'rotate'];
    },
    code: "s.toolbarItems = ['zoom', 'rotate'];",
  },
);
