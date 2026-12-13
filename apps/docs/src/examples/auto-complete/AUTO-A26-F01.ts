import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A26-F01',
  'Live playground shell with configuration controls',
  'Every property of the field is a control here: placeholder, minChars, autoHighlight and disabled.',
  [
    ['placeholder', 'Type a letter'],
    ['minChars', 0],
    ['autoHighlight', true],
  ],
  {
    setup: (f) => {
      f.options = ['Alpha', 'Beta', 'Gamma'];
    },
  },
);
