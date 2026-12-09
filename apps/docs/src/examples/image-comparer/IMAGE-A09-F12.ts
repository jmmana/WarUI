import { warImageComparerExample } from '../../lib/image-comparer-example.js';

export default warImageComparerExample(
  'IMAGE-A09-F12',
  'Vertical and complex scripts',
  'The label can be set vertically, with a taller line height for complex scripts.',
  {
    attributes: [['label', 'हस्ताक्षर ภาษาไทย']],
    setup: ({ s, button }) => {
      button('Vertical', () => {
        s.writingMode = 'vertical-rl';
      });
      button('Horizontal', () => {
        s.writingMode = 'horizontal-tb';
      });
      button('Tall lines', () => {
        s.lineHeight = 2.2;
      });
    },
    code: "button('Vertical', () => { s.writingMode = 'vertical-rl'; });\nbutton('Horizontal', () => { s.writingMode = 'horizontal-tb'; });\nbutton('Tall lines', () => { s.lineHeight = 2.2; });",
  },
);
