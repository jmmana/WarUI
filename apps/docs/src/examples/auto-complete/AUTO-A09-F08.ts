import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A09-F08',
  'Accept Ghost Text with ArrowRight or End',
  'ArrowRight or End at the end of the text accepts the hint.',
  [['autofill', 'ghost']],
  {
    setup: (f) => {
      f.options = countries;
      f.ghostAcceptKeys = ['ArrowRight', 'End'];
    },
  },
);
