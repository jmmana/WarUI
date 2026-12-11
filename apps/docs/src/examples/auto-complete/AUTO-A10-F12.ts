import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A10-F12',
  'Inline completion accepted with ArrowRight/End',
  'Inline completion is accepted by Enter or Tab; ghost mode accepts ArrowRight/End.',
  [['autofill', 'ghost']],
  {
    setup: (f) => {
      f.options = countries;
    },
  },
);
