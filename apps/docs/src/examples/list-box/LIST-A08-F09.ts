import { warListBoxExample } from '../../lib/list-box-example.js';

export default warListBoxExample(
  'LIST-A08-F09',
  'Typography and number styling',
  'Font scale and family change the text; digits stay aligned.',
  {
    setup: ({ s, button }) => {
      button('Larger', () => {
        s.fontScale = 1.4;
      });
      button('Serif', () =>
        s.style.setProperty('--war-font-family', 'Georgia, serif'),
      );
    },
    code: "button('Larger', () => { s.fontScale = 1.4; });\nbutton('Serif', () => s.style.setProperty('--war-font-family', 'Georgia, serif'));",
  },
);
