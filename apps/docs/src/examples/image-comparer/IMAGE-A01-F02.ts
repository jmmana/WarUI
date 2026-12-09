import { warImageComparerExample } from '../../lib/image-comparer-example.js';

export default warImageComparerExample(
  'IMAGE-A01-F02',
  'Vertical and horizontal dividers',
  'The divider can be vertical or horizontal.',
  {
    attributes: [['orientation', 'vertical']],
    setup: ({ s, button }) => {
      button('horizontal', () => {
        s.orientation = 'horizontal';
      });
      button('vertical', () => {
        s.orientation = 'vertical';
      });
    },
    code: "button('horizontal', () => { s.orientation = 'horizontal'; });\nbutton('vertical', () => { s.orientation = 'vertical'; });",
  },
);
