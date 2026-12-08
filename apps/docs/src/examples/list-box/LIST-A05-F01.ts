import { warListBoxExample } from '../../lib/list-box-example.js';

export default warListBoxExample(
  'LIST-A05-F01',
  'Height and scrolling',
  'Set a height or a number of rows; the list scrolls to the selection.',
  {
    attributes: [
      ['label', 'Height'],
      ['visible-rows', '3'],
      ['scroll-to-selected', true],
      ['value', 'pear'],
    ],
    setup: ({ s, button }) => {
      button('5 rows', () => {
        s.visibleRows = 5;
      });
      button('height 8rem', () => {
        s.visibleRows = null;
        s.height = '8rem';
      });
    },
    code: "button('5 rows', () => { s.visibleRows = 5; });\nbutton('height 8rem', () => { s.visibleRows = null; s.height = '8rem'; });",
  },
);
