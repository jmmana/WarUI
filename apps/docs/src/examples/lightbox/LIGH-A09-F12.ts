import { warLightboxExample } from '../../lib/lightbox-example.js';

export default warLightboxExample(
  'LIGH-A09-F12',
  'Vertical and complex scripts',
  'Vertical writing and taller lines keep captions unclipped.',
  {
    setup: ({ s, button }) => {
      s.items = [{ ...s.items[0], caption: '日本語の説明文' }];
      button('Vertical', () => {
        s.writingMode = 'vertical-rl';
        s.open();
      });
      button('Line height 2', () => {
        s.lineHeight = 2;
        s.open();
      });
    },
    code: "s.items = [{ ...s.items[0], caption: '日本語の説明文' }];\nbutton('Vertical', () => { s.writingMode = 'vertical-rl'; s.open(); });\nbutton('Line height 2', () => { s.lineHeight = 2; s.open(); });",
  },
);
