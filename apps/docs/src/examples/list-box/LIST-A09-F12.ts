import { warListBoxExample } from '../../lib/list-box-example.js';

export default warListBoxExample(
  'LIST-A09-F12',
  'Vertical and complex scripts',
  'Vertical writing and taller lines keep complex scripts unclipped.',
  {
    attributes: [['label', 'Scripts']],
    setup: ({ s, button }) => {
      s.items = ['日本語の項目', 'हिन्दी विकल्प', 'ภาษาไทย'];
      button('Vertical', () => {
        s.writingMode = 'vertical-rl';
      });
      button('Line height 2', () => {
        s.lineHeight = 2;
      });
    },
    code: "s.items = ['日本語の項目', 'हिन्दी विकल्प', 'ภาษาไทย'];\nbutton('Vertical', () => { s.writingMode = 'vertical-rl'; });\nbutton('Line height 2', () => { s.lineHeight = 2; });",
  },
);
