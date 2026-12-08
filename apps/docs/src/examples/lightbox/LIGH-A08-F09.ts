import { warLightboxExample } from '../../lib/lightbox-example.js';

export default warLightboxExample(
  'LIGH-A08-F09',
  'Typography and number styling',
  'Font scale and family change the text.',
  {
    setup: ({ s, button }) => {
      button('Larger', () => {
        s.fontScale = 1.4;
        s.open();
      });
      button('Serif', () => {
        s.style.setProperty('--war-font-family', 'Georgia, serif');
        s.open();
      });
    },
    code: "button('Larger', () => { s.fontScale = 1.4; s.open(); });\nbutton('Serif', () => { s.style.setProperty('--war-font-family', 'Georgia, serif'); s.open(); });",
  },
);
