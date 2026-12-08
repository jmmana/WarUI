import { warListBoxExample } from '../../lib/list-box-example.js';

export default warListBoxExample(
  'LIST-A04-F05',
  'Move to top and bottom',
  'moveToTop and moveToBottom jump the selected options.',
  {
    attributes: [
      ['label', 'Jump'],
      ['value', 'cherry'],
    ],
    setup: ({ s, button }) => {
      button('moveToTop()', () => s.moveToTop());
      button('moveToBottom()', () => s.moveToBottom());
    },
    code: "button('moveToTop()', () => s.moveToTop());\nbutton('moveToBottom()', () => s.moveToBottom());",
  },
);
