import { warLightboxExample } from '../../lib/lightbox-example.js';

export default warLightboxExample(
  'LIGH-A05-F11',
  'Branding and watermark',
  'A watermark sits over the view.',
  {
    attributes: [
      ['mode', 'dock'],
      ['watermark', '© WarUI sample'],
    ],
    setup: ({ s, button }) => {
      button('Fainter', () => {
        s.watermarkOpacity = 0.2;
        s.open();
      });
      button('Stronger', () => {
        s.watermarkOpacity = 0.9;
        s.open();
      });
    },
    code: "button('Fainter', () => { s.watermarkOpacity = 0.2; s.open(); });\nbutton('Stronger', () => { s.watermarkOpacity = 0.9; s.open(); });",
  },
);
