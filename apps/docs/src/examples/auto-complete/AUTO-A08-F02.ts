import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A08-F02',
  'Configurable commit triggers for free text',
  'commitOn lists enter and blur; leaving the field commits the text.',
  [
    ['multiple', true],
    ['free-solo', true],
  ],
  {
    setup: (f) => {
      f.options = countries;
      f.commitOn = ['enter', 'blur'];
    },
  },
);
