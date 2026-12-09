import { warComboBoxExample, countries } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A09-F01',
  'Override built-in UI strings',
  'Individual built-in strings are overridden through messages.',
  [
    ['clearable', true],
    ['default-value', 'Japan'],
  ],
  {
    setup: (box) => {
      box.messages = {
        clear: 'Forget this country',
        toggle: 'Show countries',
        noResults: 'No such country',
      };
    },
  },
);
