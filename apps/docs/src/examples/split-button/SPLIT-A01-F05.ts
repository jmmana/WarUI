import { warSplitButtonExample } from '../../lib/split-button-example.js';

export default warSplitButtonExample(
  'SPLIT-A01-F05',
  'Dynamic primary action promotion when selecting a menu item',
  'Choosing an entry makes it the primary action.',
  {
    setup: ({ split, button }) => {
      split.promoteOnSelect = true;
      button('Reset primary', () => (split.selectedItemId = ''));
    },
    code: "split.promoteOnSelect = true;\nbutton('Reset primary', () => (split.selectedItemId = ''));",
  },
);
