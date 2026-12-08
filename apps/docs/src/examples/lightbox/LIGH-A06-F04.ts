import { warLightboxExample } from '../../lib/lightbox-example.js';

export default warLightboxExample(
  'LIGH-A06-F04',
  'Thumbnails from sources',
  'Thumbnails come from the sources, with your own rule and size.',
  {
    attributes: [
      ['mode', 'dock'],
      ['thumbnails', true],
    ],
    setup: ({ s, button, picture }) => {
      button('Open', () => s.open());
      button('Small generated thumbs', () => {
        s.thumbSource = (item) =>
          picture(String(item.title).slice(0, 1), 300, 80);
      });
      button('Bigger', () => {
        s.thumbSize = 96;
      });
    },
    code: "button('Open', () => s.open());\nbutton('Small generated thumbs', () => { s.thumbSource = (item) => picture(String(item.title).slice(0, 1), 300, 80); });\nbutton('Bigger', () => { s.thumbSize = 96; });",
  },
);
